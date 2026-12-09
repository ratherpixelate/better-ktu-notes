'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface LegacyRedirectProps {
  targetPath: string;
  label: string;
}

export function LegacyRedirect({ targetPath, label }: LegacyRedirectProps) {
  useEffect(() => {
    const basePath =
      process.env.NODE_ENV === 'production' ? '/better-ktu-notes' : '';
    const hash = window.location.hash || '';
    window.location.replace(`${basePath}${targetPath}${hash}`);
  }, [targetPath]);

  return (
    <main className="main-content legal-page">
      <div className="semester-empty-card">
        <h1>Redirecting…</h1>
        <p>
          This note has moved to <Link href={targetPath}>{label}</Link>.
        </p>
      </div>
    </main>
  );
}
