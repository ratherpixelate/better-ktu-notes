'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export interface RecentModuleItem {
  href: string;
  title: string;
  moduleCode: string;
  lastUpdated: string;
  semLabel: string;
}

interface LastVisitedData {
  href: string;
  title: string;
  moduleCode: string;
  visitedAt: number;
}

interface RecentActivityStripProps {
  recentModules: RecentModuleItem[];
}

export function RecentActivityStrip({ recentModules }: RecentActivityStripProps) {
  const [lastVisited, setLastVisited] = useState<LastVisitedData | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('bkn-last-visited');
      if (raw) {
        const parsed = JSON.parse(raw) as LastVisitedData;
        if (parsed?.href && parsed?.title) {
          setLastVisited(parsed);
        }
      }
    } catch {}
  }, []);

  return (
    <section className="recent-activity-section" aria-label="Continue and Recent Updates">
      {lastVisited && (
        <Link href={lastVisited.href} className="continue-bar">
          <div className="continue-left">
            <span className="continue-label">Continue Studying</span>
            <span className="continue-code">{lastVisited.moduleCode}</span>
            <span className="continue-title">{lastVisited.title}</span>
          </div>
          <span className="continue-cta">Resume →</span>
        </Link>
      )}

      <div className="recent-ledger">
        <div className="sem-directory-header">
          <h2 className="sem-section-heading">Recently Updated Notes</h2>
          <span className="sem-directory-sub">Latest module revisions</span>
        </div>
        <ul className="recent-list">
          {recentModules.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="recent-row">
                <div className="recent-row-main">
                  <span className="recent-sem">{item.semLabel}</span>
                  <span className="recent-code">{item.moduleCode}</span>
                  <span className="recent-title">{item.title}</span>
                </div>
                <span className="recent-date">{item.lastUpdated}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
