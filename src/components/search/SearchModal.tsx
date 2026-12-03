'use client';

import { useState, useEffect, useRef, useMemo, useCallback, Fragment } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Fuse from 'fuse.js';
import searchData from '@/../content/search-index.json';

interface SearchItem {
  id: string;
  title: string;
  badge: string;
  url: string;
  chips: string[];
  subheadings: string;
  body: string;
}

interface SearchResult {
  item: SearchItem;
  snippet: string | null;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Extract a ~115-char window around the best matching term in subheadings or body. */
function extractSnippet(item: SearchItem, rawQuery: string): string | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const sources = [item.subheadings, item.body].filter(Boolean);

  for (const text of sources) {
    const lower = text.toLowerCase();
    let idx = lower.indexOf(q);
    if (idx === -1) {
      for (const tok of tokens) {
        idx = lower.indexOf(tok);
        if (idx !== -1) break;
      }
    }
    if (idx !== -1) {
      const start = Math.max(0, idx - 38);
      const end = Math.min(text.length, idx + 78);
      const prefix = start > 0 ? '…' : '';
      const suffix = end < text.length ? '…' : '';
      return `${prefix}${text.slice(start, end).trim()}${suffix}`;
    }
  }
  return null;
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map(escapeRegExp);

  if (tokens.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>
      )}
    </>
  );
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = searchData as SearchItem[];

  // Fuse runs only on short, high-signal fields for fast typo tolerance
  const fuse = useMemo(() => {
    return new Fuse<SearchItem>(items, {
      keys: [
        { name: 'title', weight: 0.55 },
        { name: 'subheadings', weight: 0.35 },
        { name: 'chips', weight: 0.1 },
      ],
      threshold: 0.3,
      ignoreLocation: true,
      includeScore: true,
    });
  }, [items]);

  const results = useMemo<SearchResult[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return items.slice(0, 8).map((item) => ({ item, snippet: null }));
    }

    const qLower = trimmed.toLowerCase();
    const tokens = qLower.split(/\s+/).filter(Boolean);
    const scored = new Map<string, { item: SearchItem; rank: number }>();

    // 1. Fuse fuzzy matches on title / subheadings / chips
    for (const res of fuse.search(trimmed)) {
      const key = `${res.item.badge}-${res.item.id}`;
      // Lower rank = better (0..1 from Fuse)
      scored.set(key, { item: res.item, rank: res.score ?? 0.5 });
    }

    // 2. Fast exact multi-token scan across full section body (< 1ms)
    for (const item of items) {
      const titleLower = item.title.toLowerCase();
      const subLower = item.subheadings.toLowerCase();
      const bodyLower = item.body.toLowerCase();
      const combined = `${titleLower} ${subLower} ${bodyLower}`;

      if (!tokens.every((t) => combined.includes(t))) continue;

      let exactRank = 0.65;
      if (titleLower.includes(qLower)) exactRank = 0.01;
      else if (subLower.includes(qLower)) exactRank = 0.15;
      else if (bodyLower.includes(qLower)) exactRank = 0.35;

      const key = `${item.badge}-${item.id}`;
      const existing = scored.get(key);
      if (!existing || exactRank < existing.rank) {
        scored.set(key, { item, rank: exactRank });
      }
    }

    return Array.from(scored.values())
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 12)
      .map(({ item }) => ({
        item,
        snippet: extractSnippet(item, trimmed),
      }));
  }, [query, fuse, items]);

  const handleSelect = useCallback(
    (targetUrl: string) => {
      onClose();

      // Check if target is on the current page (in-page hash jump)
      const [targetPath, hash] = targetUrl.split('#');
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname.replace(/\/$/, '');
        const cleanTargetPath = targetPath.replace(/\/$/, '');

        // If already on the same module page, smooth scroll directly to the section
        if (hash && (currentPath.endsWith(cleanTargetPath) || cleanTargetPath.endsWith(currentPath))) {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            window.history.pushState(null, '', `#${hash}`);
            return;
          }
        }
      }

      // Navigate via Next.js router (which automatically prepends basePath in production)
      router.push(targetUrl);
    },
    [onClose, router]
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1 < results.length ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = results[selectedIndex];
        if (selected) {
          handleSelect(selected.item.url);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, handleSelect, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`search-modal-backdrop ${isOpen ? 'open' : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global Topic Search"
    >
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrap">
          <svg
            className="search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any topic, formula, or PYQ... (e.g. 'Booth', 'IEEE', 'Hazard')"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck="false"
            inputMode="search"
            enterKeyHint="search"
          />
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">
              No topics or notes found matching &quot;<strong>{query}</strong>&quot;.
            </div>
          ) : (
            results.map(({ item, snippet }, idx) => (
              <Link
                key={`${item.badge}-${item.id}`}
                href={item.url}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(item.url);
                }}
                className={`search-result-item ${idx === selectedIndex ? 'selected' : ''}`}
                onMouseEnter={() => setSelectedIndex(idx)}
              >
                <div className="result-main">
                  <span className="result-title">{item.title}</span>
                  {snippet && (
                    <span className="result-snippet">
                      <HighlightedText text={snippet} query={query} />
                    </span>
                  )}
                  {item.chips && item.chips.length > 0 && (
                    <div className="result-chips">
                      {item.chips.map((chip, chipIdx) => (
                        <span key={`${chip}-${chipIdx}`} className="result-chip">
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="result-badge">{item.badge}</span>
              </Link>
            ))
          )}
        </div>

        <div className="search-footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
          <span><kbd>Enter</kbd> to open</span>
          <span><kbd>Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
