'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAllSemesters } from '@/lib/curriculum';

export function SemesterDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || '/';
  const semesters = getAllSemesters();

  // Detect active semester from pathname (handles optional /better-ktu-notes basePath)
  const cleanPath = pathname.replace(/^\/better-ktu-notes/, '') || '/';
  const activeMatch = cleanPath.match(/^\/(s[1-8])(?:\/|$)/);
  const activeSem = activeMatch
    ? semesters.find((s) => s.slug === activeMatch[1])
    : undefined;

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={wrapRef} className="sem-switcher">
      <button
        type="button"
        className="sem-switcher-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Switch semester"
      >
        <span>{activeSem ? activeSem.shortLabel : 'Semesters'}</span>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={isOpen ? 'rotated' : ''}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="sem-dropdown" role="menu" aria-label="Select semester">
          {semesters.map((sem) => {
            const isActiveSem = sem.slug === activeSem?.slug;
            const isLive = sem.status === 'active' && sem.subjects.length > 0;
            return (
              <Link
                key={sem.slug}
                href={`/${sem.slug}/`}
                role="menuitem"
                className={`sem-dropdown-item ${isActiveSem ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <span className="sem-dropdown-label">
                  <strong>{sem.shortLabel}</strong>
                  <span>{sem.label}</span>
                </span>
                <span className={`sem-dropdown-status ${isLive ? 'live' : ''}`}>
                  {isLive ? 'Live' : 'Soon'}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
