import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getAllLegacySlugs,
  getCanonicalModulePath,
  getLegacyModuleBySlug,
} from '@/lib/curriculum';
import { LegacyRedirect } from '@/components/layout/LegacyRedirect';

interface LegacyNotePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return getAllLegacySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: LegacyNotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = getLegacyModuleBySlug(slug);
  if (!resolved) return {};

  const canonicalPath = getCanonicalModulePath(resolved);
  const canonicalUrl = `https://ratherpixelate.github.io/better-ktu-notes${canonicalPath}`;

  return {
    title: `Redirecting to ${resolved.module.seoTitle}`,
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function LegacyNotePage({ params }: LegacyNotePageProps) {
  const { slug } = await params;
  const resolved = getLegacyModuleBySlug(slug);
  if (!resolved) notFound();

  const targetPath = getCanonicalModulePath(resolved);
  const basePath =
    process.env.NODE_ENV === 'production' ? '/better-ktu-notes' : '';
  const fullTarget = `${basePath}${targetPath}`;

  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${fullTarget}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.location.replace(${JSON.stringify(fullTarget)} + (window.location.hash || ''));`,
        }}
      />
      <LegacyRedirect targetPath={targetPath} label={resolved.module.seoTitle} />
    </>
  );
}
