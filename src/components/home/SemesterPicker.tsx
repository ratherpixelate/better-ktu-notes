import Link from 'next/link';
import { getAllSemesters } from '@/lib/curriculum';

export function SemesterPicker() {
  const semesters = getAllSemesters();

  return (
    <section className="semester-picker-section" aria-label="Semesters">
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
