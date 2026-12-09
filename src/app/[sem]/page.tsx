import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllSemesterParams, getSemester } from '@/lib/curriculum';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ProgressOverview } from '@/components/home/ProgressOverview';
import { SubjectSection } from '@/components/home/SubjectSection';

interface SemesterPageProps {
  params: Promise<{
    sem: string;
  }>;
}

export async function generateStaticParams() {
  return getAllSemesterParams();
}

export async function generateMetadata({
  params,
}: SemesterPageProps): Promise<Metadata> {
  const { sem } = await params;
  const semester = getSemester(sem);
  if (!semester) return {};

  return {
    title: `${semester.label} (${semester.shortLabel}) · KTU 2024 Scheme`,
    description: `Syllabus-aligned lecture & revision notes for KTU 2024 Scheme ${semester.label} (${semester.shortLabel}).`,
    alternates: {
      canonical: `https://ratherpixelate.github.io/better-ktu-notes/${sem}/`,
    },
  };
}

export default async function SemesterPage({ params }: SemesterPageProps) {
  const { sem } = await params;
  const semester = getSemester(sem);
  if (!semester) notFound();

  const isActive = semester.status === 'active' && semester.subjects.length > 0;

  return (
    <main className="main-content">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: semester.shortLabel },
        ]}
      />

      <section className="hero-section">
        <h1 className="hero-title">
          {semester.label}
          <span className="hero-keyword">{semester.scheme}</span>
        </h1>
        <p className="hero-lead">
          {isActive
            ? `${semester.subjects.length} subjects · Syllabus-aligned notes, worked derivations, and exam-focused study guides.`
            : `${semester.label} notes under the ${semester.scheme} are currently in preparation.`}
        </p>
      </section>

      {isActive ? (
        <>
          <ProgressOverview semSlug={semester.slug} />

          <section className="subjects-container" aria-label={`${semester.label} Subjects`}>
            {semester.subjects.map((sub) => (
              <SubjectSection
                key={sub.code}
                semSlug={semester.slug}
                code={sub.code}
                slug={sub.slug}
                name={sub.name}
                credits={sub.credits}
                branches={sub.branches}
                modules={sub.modules}
              />
            ))}
          </section>
        </>
      ) : (
        <section className="semester-empty-card">
          <h2>Coming Soon</h2>
          <p>
            No modules are published for {semester.label} yet. Need a specific subject prioritized?
          </p>
          <div className="semester-empty-actions">
            <a
              href={`https://github.com/ratherpixelate/better-ktu-notes/issues/new?title=${encodeURIComponent(
                `[${semester.shortLabel}] Subject Request: `
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-link"
            >
              Request {semester.shortLabel} Subject
            </a>
            <Link href="/s3/" className="btn-secondary-link">
              Browse S3 Notes →
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
