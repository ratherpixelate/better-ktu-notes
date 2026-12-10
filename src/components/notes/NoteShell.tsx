'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TableOfContents, TocItem } from './TableOfContents';
import { Breadcrumbs, BreadcrumbItem } from '@/components/layout/Breadcrumbs';
import { useRevisionProgress } from '@/hooks/useRevisionProgress';

interface NoteShellProps {
  moduleCode: string;
  tocItems: TocItem[];
  storageKey: string;
  totalTopics: number;
  breadcrumbs?: BreadcrumbItem[];
  lastUpdated?: string;
  syllabusVersion?: string;
  reportTitle?: string;
  seoTitle?: string;
  children: React.ReactNode;
}

export function NoteShell({
  moduleCode,
  tocItems,
  storageKey,
  totalTopics,
  breadcrumbs,
  lastUpdated,
  syllabusVersion,
  reportTitle,
  seoTitle,
  children,
}: NoteShellProps) {
  const router = useRouter();
  const { revisedTopics, toggleTopic } = useRevisionProgress(storageKey);
  const mainRef = useRef<HTMLDivElement>(null);
  const toggleTopicRef = useRef(toggleTopic);

  useEffect(() => {
    toggleTopicRef.current = toggleTopic;
  }, [toggleTopic]);

  // Record last-visited module for the homepage "Continue Studying" shortcut
  useEffect(() => {
    try {
      const cleanPath =
        window.location.pathname.replace(/^\/better-ktu-notes/, '') || '/';
      localStorage.setItem(
        'bkn-last-visited',
        JSON.stringify({
          href: cleanPath,
          title: seoTitle || moduleCode,
          moduleCode,
          visitedAt: Date.now(),
        })
      );
    } catch {}
  }, [moduleCode, seoTitle]);

  // Fast, minimal DOM sync for checkboxes (only writes if state differs)
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const boxes = main.querySelectorAll<HTMLInputElement>('input.rev');
    boxes.forEach((box) => {
      const secId = box.getAttribute('data-sec') || box.id.replace('r-', 't-');
      if (secId) {
        const shouldBeChecked = !!revisedTopics[secId];
        if (box.checked !== shouldBeChecked) {
          box.checked = shouldBeChecked;
        }
      }
    });
  }, [revisedTopics]);

  // Attach stable event delegation listeners once on mount
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    // Fast delegation for checkbox changes
    const handleChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target && target.matches('input.rev')) {
        const secId = target.getAttribute('data-sec') || target.id.replace('r-', 't-');
        if (secId) {
          toggleTopicRef.current(secId);
        }
      }
    };

    // Delegate internal note link clicks through Next.js router
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;

      // Ignore hash anchors
      if (href.startsWith('#')) return;

      // Ignore external protocols
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) return;

      // Intercept internal routes for client-side navigation
      e.preventDefault();
      // Remove any leading basePath because router.push adds basePath automatically
      const cleanUrl = href.replace(/^\/better-ktu-notes/, '') || '/';
      router.push(cleanUrl);
    };

    // Append subtle source attribution for bulk prose (>120 chars) outside code blocks
    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;

      const selectedText = selection.toString();
      if (selectedText.trim().length <= 120) return;

      const anchorEl =
        selection.anchorNode instanceof Element
          ? selection.anchorNode
          : selection.anchorNode?.parentElement;
      const focusEl =
        selection.focusNode instanceof Element
          ? selection.focusNode
          : selection.focusNode?.parentElement;

      if (anchorEl?.closest('pre, code') || focusEl?.closest('pre, code')) {
        return;
      }

      if (e.clipboardData) {
        e.preventDefault();
        const attribution = `\n\n— Source: BetterKTUNotes (${window.location.href}) · Personal Study Only`;
        e.clipboardData.setData('text/plain', selectedText + attribution);
      }
    };

    main.addEventListener('change', handleChange);
    main.addEventListener('click', handleLinkClick);
    main.addEventListener('copy', handleCopy);

    return () => {
      main.removeEventListener('change', handleChange);
      main.removeEventListener('click', handleLinkClick);
      main.removeEventListener('copy', handleCopy);
    };
  }, [router]);

  const issueHref = `https://github.com/ratherpixelate/better-ktu-notes/issues/new?template=wrong-content.yml&title=${encodeURIComponent(
    reportTitle || `[${moduleCode}] Error / Feedback: `
  )}`;

  return (
    <div className="shell">
      <TableOfContents
        moduleCode={moduleCode}
        items={tocItems}
        revisedTopics={revisedTopics}
        totalTopics={totalTopics}
      />
      <main ref={mainRef} className="notes-main">
        {breadcrumbs ? (
          <Breadcrumbs items={breadcrumbs} />
        ) : (
          <Link href="/" className="nav-back-link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>All Modules</span>
          </Link>
        )}

        {(lastUpdated || syllabusVersion) && (
          <div className="note-meta-bar">
            <span className="note-meta-info">
              {syllabusVersion && <span>KTU {syllabusVersion}</span>}
              {syllabusVersion && lastUpdated && <span aria-hidden="true"> · </span>}
              {lastUpdated && <span>Updated {lastUpdated}</span>}
            </span>
            <div className="note-meta-actions">
              <button
                type="button"
                className="note-meta-btn"
                onClick={() => window.print()}
              >
                Print / PDF
              </button>
              <a
                href={issueHref}
                target="_blank"
                rel="noopener noreferrer"
                className="note-meta-btn"
              >
                Report an Error
              </a>
            </div>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
