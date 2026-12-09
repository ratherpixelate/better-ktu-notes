'use client';

import Link from 'next/link';
import { useTheme } from '@/hooks/useTheme';

export function Footer() {
  const { toggleTheme } = useTheme();

  const openSearch = () => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })
    );
  };

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="footer-main">
        {/* Brand & Academic Context Column */}
        <div className="footer-col footer-col-brand">
          <div className="footer-brand-title">
            <span className="footer-brand-mark">B</span>
            <span className="footer-brand-name">BetterKTUNotes</span>
          </div>
          <p className="footer-tagline">
            Syllabus-aligned study notes, derivations, and university PYQ patterns for the KTU 2024 Scheme.
          </p>
          <div className="footer-meta-tags">
            <span className="footer-pill">KTU 2024 Scheme</span>
            <span className="footer-pill">S1–S8 B.Tech</span>
            <span className="footer-pill">Zero Tracking</span>
          </div>
        </div>

        {/* Subjects & Semesters Column */}
        <div className="footer-col">
          <h4 className="footer-heading">Semester 3</h4>
          <ul className="footer-nav-list">
            <li>
              <Link href="/s3/">
                <span className="footer-code">S3</span>All Semester 3 Subjects
              </Link>
            </li>
            <li>
              <Link href="/s3/ethics/">
                <span className="footer-code">UCHUT347</span>Engineering Ethics
              </Link>
            </li>
            <li>
              <Link href="/s3/deld/">
                <span className="footer-code">GAEST305</span>Digital Electronics
              </Link>
            </li>
            <li>
              <Link href="/s3/coa/">
                <span className="footer-code">PCITT302</span>Computer Organisation
              </Link>
            </li>
            <li>
              <Link href="/s3/ds/">
                <span className="footer-code">PCITT303</span>Data Structures
              </Link>
            </li>
            <li>
              <Link href="/s3/dbms/">
                <span className="footer-code">PBITT304</span>Database Management
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources & Utilities Column */}
        <div className="footer-col">
          <h4 className="footer-heading">Resources</h4>
          <ul className="footer-nav-list">
            <li>
              <button className="footer-action-btn" onClick={openSearch} aria-label="Search all notes">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                </svg>
                <span>Search Topics</span>
                <kbd>Ctrl+K</kbd>
              </button>
            </li>
            <li>
              <button className="footer-action-btn" onClick={toggleTheme} aria-label="Toggle light or dark theme">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
                <span>Switch Theme</span>
              </button>
            </li>
            <li>
              <a
                href="https://github.com/ratherpixelate/better-ktu-notes"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Repository
              </a>
            </li>
            <li>
              <a
                href="https://github.com/ratherpixelate/better-ktu-notes/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                Report an Error
              </a>
            </li>
          </ul>
        </div>

        {/* Legal Column */}
        <div className="footer-col">
          <h4 className="footer-heading">Legal</h4>
          <ul className="footer-nav-list">
            <li><Link href="/privacy/">Privacy Policy</Link></li>
            <li><Link href="/terms/">Terms of Use</Link></li>
            <li><Link href="/terms/#copyright">Copyright &amp; License</Link></li>
            <li><Link href="/terms/#disclaimer">Academic Disclaimer</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Colophon / Academic Attribution */}
      <div className="footer-colophon">
        <div className="colophon-inner">
          <p className="colophon-legal">
            Unofficial student-curated study resource. Not affiliated with APJ Abdul Kalam Technological University (KTU).
          </p>
          <p className="colophon-copy">
            © 2026 BetterKTUNotes · All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
