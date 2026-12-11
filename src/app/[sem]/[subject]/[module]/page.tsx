import fs from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NoteShell } from '@/components/notes/NoteShell';
import {
  getAllModuleParams,
  getLegacyPathMap,
  getModule,
  getModuleStorageKey,
} from '@/lib/curriculum';
import tocData from '@/../content/toc-data.json';

interface ModuleNotePageProps {
  params: Promise<{
    sem: string;
    subject: string;
    module: string;
  }>;
}

export async function generateStaticParams() {
  return getAllModuleParams();
}

export async function generateMetadata({
  params,
}: ModuleNotePageProps): Promise<Metadata> {
  const { sem, subject, module: moduleSlug } = await params;
  const resolved = getModule(sem, subject, moduleSlug);
  if (!resolved) return {};

  const { module: mod } = resolved;
  const fullTitle = `${mod.seoTitle} | KTU ${mod.syllabusVersion} Notes`;
  const canonicalUrl = `https://ratherpixelate.github.io/better-ktu-notes/${sem}/${subject}/${moduleSlug}/`;
  const ogImageUrl = 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png';

  return {
    title: {
      absolute: fullTitle,
    },
    description: mod.desc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description: mod.desc,
      url: canonicalUrl,
      type: 'article',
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
      description: mod.desc,
      images: [ogImageUrl],
    },
  };
}

export default async function ModuleNotePage({ params }: ModuleNotePageProps) {
  const { sem, subject, module: moduleSlug } = await params;
  const resolved = getModule(sem, subject, moduleSlug);
  if (!resolved) notFound();

  const { semester, subject: sub, module: mod } = resolved;
  const filePath = path.join(
    process.cwd(),
    'content',
    'notes-html',
    `${mod.legacySlug}.html`
  );
  if (!fs.existsSync(filePath)) notFound();

  let htmlContent = fs.readFileSync(filePath, 'utf8');
  const items = (tocData as Record<string, any[]>)[mod.tocKey] || [];

  // Rewrite legacy /notes/<slug>/ internal cross-links & footer nav links to canonical routes
  const legacyMap = getLegacyPathMap();
  for (const [legacyHref, canonicalHref] of Object.entries(legacyMap)) {
    htmlContent = htmlContent.replaceAll(`href="${legacyHref}`, `href="${canonicalHref}`);
  }

  // Prefix internal routes with basePath in production export
  const basePath = process.env.NODE_ENV === 'production' ? '/better-ktu-notes' : '';
  if (basePath) {
    htmlContent = htmlContent
      .replaceAll(`href="/${sem}/`, `href="${basePath}/${sem}/`)
      .replaceAll('href="/notes/', `href="${basePath}/notes/`)
      .replaceAll('href="/"', `href="${basePath}/"`);
  }

  const canonicalUrl = `https://ratherpixelate.github.io/better-ktu-notes/${sem}/${subject}/${moduleSlug}/`;
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://ratherpixelate.github.io/better-ktu-notes/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: semester.shortLabel,
        item: `https://ratherpixelate.github.io/better-ktu-notes/${sem}/`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: sub.slug.toUpperCase(),
        item: `https://ratherpixelate.github.io/better-ktu-notes/${sem}/${subject}/`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: `Module ${mod.num}`,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <NoteShell
        moduleCode={mod.moduleCode}
        tocItems={items}
        storageKey={getModuleStorageKey(sem, subject, mod)}
        totalTopics={mod.totalTopics}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: semester.shortLabel, href: `/${sem}/` },
          { label: sub.slug.toUpperCase(), href: `/${sem}/${subject}/` },
          { label: `Module ${mod.num}` },
        ]}
        lastUpdated={mod.lastUpdated}
        syllabusVersion={mod.syllabusVersion}
        reportTitle={`[${semester.shortLabel} ${sub.code} M${mod.num}] Error / Feedback: `}
        seoTitle={mod.seoTitle}
      >
        <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
      </NoteShell>
    </>
  );
}
