import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Use & Academic Disclaimer',
  description:
    'Terms of Use, All Rights Reserved copyright notice, and academic disclaimer for BetterKTUNotes.',
  alternates: {
    canonical: 'https://ratherpixelate.github.io/better-ktu-notes/terms/',
  },
};

export default function TermsPage() {
  return (
    <main className="main-content legal-page">
      <Link href="/" className="nav-back-link">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        <span>All Modules</span>
      </Link>

      <header className="legal-header">
        <span className="legal-eyebrow">LEGAL · UPDATED DECEMBER 2026</span>
        <h1 className="legal-title">Terms of Use &amp; Disclaimer</h1>
        <p className="legal-lead">
          By accessing BetterKTUNotes, you agree to use these materials strictly for personal,
          non-commercial academic study under the terms below.
        </p>
      </header>

      <section className="legal-section">
        <h2>1. Permitted Personal Use</h2>
        <p>
          You are welcome to read, search, bookmark, and print the study notes and diagrams on
          BetterKTUNotes for your own individual coursework and exam preparation.
        </p>
      </section>

      <section className="legal-section" id="copyright">
        <h2>2. Copyright &amp; All Rights Reserved</h2>
        <p>
          All original study notes, worked derivations, SVG diagrams, and website source code are{' '}
          <strong>© 2026 BetterKTUNotes (ratherpixelate). All Rights Reserved.</strong>
        </p>
        <p>
          Except for personal, non-commercial study as permitted above and viewing the public
          repository under GitHub&apos;s Terms of Service, you may not:
        </p>
        <ul>
          <li>
            Scrape, mirror, clone, or re-host the notes or website on another domain, app, or
            platform.
          </li>
          <li>
            Redistribute, sell, monetize with advertisements, or package these materials as your own
            work without prior written permission.
          </li>
        </ul>
        <p>
          Full licensing terms are published in the repository{' '}
          <a
            href="https://github.com/ratherpixelate/better-ktu-notes/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
          >
            LICENSE
          </a>{' '}
          file.
        </p>
      </section>

      <section className="legal-section" id="disclaimer">
        <h2>3. Academic Disclaimer</h2>
        <p>
          BetterKTUNotes is an <strong>unofficial, student-curated study aid</strong> referencing the
          KTU 2024 Scheme Semester 3 syllabus and past university question papers. It is not
          affiliated with, endorsed by, or officially connected to APJ Abdul Kalam Technological
          University (KTU).
        </p>
        <p>
          All materials are provided &ldquo;as is&rdquo; without warranties of completeness or
          accuracy. Students should always cross-check critical definitions, formulas, and exam
          updates against official university circulars and recommended textbooks.
        </p>
      </section>

      <section className="legal-section">
        <h2>4. Error Reports &amp; Takedown Inquiries</h2>
        <p>
          If you spot a formula typo, broken diagram, or syllabus discrepancy—or have a copyright
          inquiry—please open an issue on the{' '}
          <a
            href="https://github.com/ratherpixelate/better-ktu-notes/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Issues tracker
          </a>
          .
        </p>
      </section>
    </main>
  );
}
