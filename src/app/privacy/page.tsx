import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for BetterKTUNotes: zero tracking cookies, local-first browser storage, and cookie-free Cloudflare Web Analytics.',
  alternates: {
    canonical: 'https://ratherpixelate.github.io/better-ktu-notes/privacy/',
  },
};

export default function PrivacyPage() {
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
        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-lead">
          BetterKTUNotes is a static, account-free study resource. We do not collect personal
          information, set tracking cookies, or sell user data.
        </p>
      </header>

      <section className="legal-section">
        <h2>1. Information We Do Not Collect</h2>
        <p>
          You can read all study notes, diagrams, and worked solutions without creating an account
          or signing in. We do not collect names, email addresses, phone numbers, academic records,
          or advertising identifiers, and we do not run third-party ad networks.
        </p>
      </section>

      <section className="legal-section">
        <h2>2. Local Browser Storage (localStorage)</h2>
        <p>
          To keep your study preferences across visits without a backend database, the site stores
          two types of data strictly inside your own browser&apos;s <code>localStorage</code>:
        </p>
        <ul>
          <li>
            <strong>Theme Preference (<code>bkn-theme</code>):</strong> Remembers whether you
            selected light or dark mode.
          </li>
          <li>
            <strong>Revision Progress (<code>*-revised</code>):</strong> Stores which syllabus
            topics you have checked off per module (for example, <code>coa-m1-revised</code>).
          </li>
          <li>
            <strong>Offline Revision Cache (Service Worker):</strong> Previously visited study
            pages and static stylesheets/scripts are cached strictly on your own device so opened
            notes remain readable offline. Zero data is transmitted to external servers.
          </li>
        </ul>
        <p>
          This data never leaves your device and is never transmitted to our servers. You can clear
          it at any time by clearing site data in your browser settings.
        </p>
      </section>

      <section className="legal-section">
        <h2>3. Cookie-Free Analytics</h2>
        <p>
          We use{' '}
          <a
            href="https://www.cloudflare.com/web-analytics/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Cloudflare Web Analytics
          </a>{' '}
          to understand aggregate page visits and site performance. It operates without cookies,
          local storage, or cross-site user fingerprinting, and reports only aggregated,
          non-identifying metrics.
        </p>
      </section>

      <section className="legal-section">
        <h2>4. Hosting Infrastructure</h2>
        <p>
          This website is hosted as static files on{' '}
          <a
            href="https://docs.github.com/en/pages"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Pages
          </a>
          . When you request a page, GitHub&apos;s servers may log standard network request
          metadata (such as IP address and browser user-agent) for security and reliability in
          accordance with the{' '}
          <a
            href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub General Privacy Statement
          </a>
          .
        </p>
      </section>

      <section className="legal-section">
        <h2>5. Questions &amp; Updates</h2>
        <p>
          If this policy changes in the future, updates will be published on this page with a revised
          date. For privacy questions, please open an issue on the{' '}
          <a
            href="https://github.com/ratherpixelate/better-ktu-notes/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub repository
          </a>
          .
        </p>
      </section>
    </main>
  );
}
