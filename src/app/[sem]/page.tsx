import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllSemesterParams, getSemester } from '@/lib/curriculum';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ProgressOverview } from '@/components/home/ProgressOverview';
import { BranchFilter } from '@/components/home/BranchFilter';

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

  const isActive = semester.status === 'active' && semester.subjects.length > 0;
  const fullTitle = `KTU ${semester.shortLabel} Notes (2024 Scheme) · BetterKTUNotes`;
  const subjectCodes = semester.subjects.map((s) => s.code).join(', ');
  const description = isActive
    ? `KTU 2024 Scheme ${semester.label} (${semester.shortLabel}) syllabus-aligned notes for ${subjectCodes}.`
    : `KTU 2024 Scheme ${semester.label} (${semester.shortLabel}) study notes are currently planned.`;
  const canonicalUrl = `https://ratherpixelate.github.io/better-ktu-notes/${sem}/`;
  const ogImageUrl = 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png';

  return {
    title: {
      absolute: fullTitle,
    },
    description,
    robots: isActive ? undefined : { index: false, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImageUrl],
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

          <BranchFilter semSlug={semester.slug} subjects={semester.subjects} />
        </>
      ) : (
        <section className="semester-empty-card">
          <h2>Coming Soon</h2>
          <p>
            No modules are published for {semester.label} yet. Need a specific subject prioritized?
          </p>
          <div className="semester-empty-actions">
            <a
              href={`https://github.com/ratherpixelate/better-ktu-notes/issues/new?template=new-subject-request.yml&title=${encodeURIComponent(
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
