import { getRecentModules } from '@/lib/curriculum';
import { SemesterPicker } from '@/components/home/SemesterPicker';
import { RecentActivityStrip } from '@/components/home/RecentActivityStrip';

export default function HomePage() {
  const recentModules = getRecentModules(4).map(({ semester, module: mod }) => ({
    href: mod.href || `/${semester.slug}/`,
    title: mod.seoTitle,
    moduleCode: mod.moduleCode,
    lastUpdated: mod.lastUpdated,
    semLabel: semester.shortLabel,
  }));

  return (
    <main className="main-content">
      {/* Hero Header */}
      <section className="hero-section">
        <h1 className="hero-title">
          BetterKTUNotes
          <span className="hero-keyword">KTU 2024 Scheme Notes</span>
        </h1>
        <p className="hero-lead">
          B.Tech Computer Science, Information Technology &amp; Common Engineering Courses · 2024 Scheme. Syllabus-aligned notes, worked derivations, and exam-focused guides.
        </p>
      </section>

      {/* Semester Picker (Active S3 Spotlight + S1–S8 Directory) */}
      <SemesterPicker />

      {/* Continue Studying & Recently Updated Ledger */}
      <RecentActivityStrip recentModules={recentModules} />
    </main>
  );
}
