import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllSubjectParams, getSemester, getSubject } from '@/lib/curriculum';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ModuleCard } from '@/components/home/ModuleCard';

interface SubjectPageProps {
  params: Promise<{
    sem: string;
    subject: string;
  }>;
}

export async function generateStaticParams() {
  return getAllSubjectParams();
}

export async function generateMetadata({
  params,
}: SubjectPageProps): Promise<Metadata> {
  const { sem, subject } = await params;
  const semester = getSemester(sem);
  const sub = getSubject(sem, subject);
  if (!semester || !sub) return {};

  const fullTitle = `KTU ${sub.slug.toUpperCase()} Notes (${semester.shortLabel}, 2024 Scheme) · ${sub.name}`;
  const description = `${sub.code} ${sub.name} module notes, derivations, and exam-aligned study guides for KTU 2024 Scheme ${semester.shortLabel}.`;
  const canonicalUrl = `https://ratherpixelate.github.io/better-ktu-notes/${sem}/${subject}/`;
  const ogImageUrl = 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png';

  return {
    title: {
      absolute: fullTitle,
    },
    description,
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

export default async function SubjectPage({ params }: SubjectPageProps) {
  const { sem, subject } = await params;
  const semester = getSemester(sem);
  const sub = getSubject(sem, subject);
  if (!semester || !sub) notFound();

  const totalTopics = sub.modules.reduce((acc, m) => acc + m.totalTopics, 0);

  return (
    <main className="main-content">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: semester.shortLabel, href: `/${semester.slug}/` },
          { label: sub.slug.toUpperCase() },
        ]}
      />

      <section className="hero-section">
        <div className="subject-meta" style={{ marginBottom: '10px' }}>
          <span className="subject-code">{sub.code}</span>
          {sub.branches.map((b) => (
            <span key={b} className="branch-pill">
              {b}
            </span>
          ))}
          <span className="subject-credit">
            {sub.credits} Credits · {semester.scheme}
          </span>
        </div>
        <h1 className="hero-title">{sub.name}</h1>
        <p className="hero-lead">
          {sub.category} · {sub.modules.length} modules · {totalTopics} indexed study topics.
        </p>
      </section>

      <section aria-label={`${sub.name} Modules`}>
        <div className="modules-grid">
          {sub.modules.map((mod) => (
            <ModuleCard
              key={mod.num}
              semSlug={sem}
              subjectSlug={subject}
              module={mod}
            />
          ))}
        </div>
      </section>

      <section className="subject-meta-grid" aria-label="Syllabus Coverage and Sources">
        <div className="subject-info-card">
          <h2>Syllabus Coverage</h2>
          <ul className="coverage-list">
            {sub.modules.map((mod) => (
              <li key={mod.num}>
                <span>
                  Module {mod.num}: {mod.title}
                </span>
                <span className="coverage-meta">
                  {mod.status === 'active' && mod.href ? (
                    <Link href={mod.href}>{mod.totalTopics} topics · Live</Link>
                  ) : (
                    'Upcoming'
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="subject-info-card">
          <h2>Sources &amp; References</h2>
          <ul className="sources-list">
            {sub.sources.map((src, i) => (
              <li key={i}>{src}</li>
            ))}
          </ul>
          <p className="subject-report-note">
            Found an error or missing syllabus item?{' '}
            <a
              href={`https://github.com/ratherpixelate/better-ktu-notes/issues/new?template=wrong-content.yml&title=${encodeURIComponent(
                `[${semester.shortLabel} ${sub.code}] Content Feedback: `
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Report an Error →
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
