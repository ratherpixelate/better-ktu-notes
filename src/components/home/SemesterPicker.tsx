'use client';

import Link from 'next/link';
import { getAllSemesters } from '@/lib/curriculum';
import { useCourseStats } from '@/hooks/useRevisionProgress';

function ActiveSemesterCard({ semSlug }: { semSlug: string }) {
  const semesters = getAllSemesters();
  const semester = semesters.find((s) => s.slug === semSlug);
  const { totalModulesCompleted, totalModules, mounted } = useCourseStats(semSlug);

  if (!semester) return null;

  const pct =
    totalModules > 0 ? Math.round((totalModulesCompleted / totalModules) * 100) : 0;

  return (
    <div className="sem-featured-card">
      <div className="sem-featured-top">
        <div>
          <div className="sem-featured-meta">
            <span className="subject-code">{semester.shortLabel}</span>
            <span className="sem-status-live">Live · {semester.subjects.length} Subjects</span>
            <span className="sem-meta-count">
              {mounted ? totalModulesCompleted : 0} / {totalModules} Modules ({mounted ? pct : 0}%)
            </span>
          </div>
          <h2 className="sem-featured-title">{semester.label}</h2>
        </div>
        <Link href={`/${semester.slug}/`} className="btn-primary-link">
          Open {semester.shortLabel} Hub →
        </Link>
      </div>

      <div
        className="progress-meter"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div
          className="progress-fill"
          style={{ width: `${mounted ? pct : 0}%` }}
        />
      </div>

      <div className="sem-subject-chips" aria-label={`${semester.label} subjects`}>
        {semester.subjects.map((sub) => (
          <Link
            key={sub.code}
            href={`/${semester.slug}/${sub.slug}/`}
            className="sem-subject-link"
          >
            <span className="sem-subject-code">{sub.code}</span>
            <span className="sem-subject-name">{sub.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SemesterPicker() {
  const semesters = getAllSemesters();
  const activeSemesters = semesters.filter(
    (s) => s.status === 'active' && s.subjects.length > 0
  );

  return (
    <section className="semester-picker-section" aria-label="Semesters">
      {activeSemesters.map((sem) => (
        <ActiveSemesterCard key={sem.slug} semSlug={sem.slug} />
      ))}

      <div className="sem-directory-wrap">
        <div className="sem-directory-header">
          <h2 className="sem-section-heading">All Semesters (2024 Scheme)</h2>
          <span className="sem-directory-sub">S1–S8 Directory</span>
        </div>
        <div className="sem-directory-grid">
          {semesters.map((sem) => {
            const isActive = sem.status === 'active' && sem.subjects.length > 0;
            const modCount = sem.subjects.reduce(
              (acc, sub) => acc + sub.modules.length,
              0
            );

            return (
              <Link
                key={sem.slug}
                href={`/${sem.slug}/`}
                className={`sem-dir-item ${isActive ? 'is-live' : 'is-planned'}`}
              >
                <div className="sem-dir-top">
                  <span className="sem-dir-code">{sem.shortLabel}</span>
                  <span className={`sem-dir-badge ${isActive ? 'live' : ''}`}>
                    {isActive ? 'Live' : 'Coming Soon'}
                  </span>
                </div>
                <span className="sem-dir-label">{sem.label}</span>
                <span className="sem-dir-meta">
                  {isActive
                    ? `${sem.subjects.length} Subjects · ${modCount} Modules`
                    : 'Syllabus planned'}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
