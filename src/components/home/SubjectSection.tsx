'use client';

import Link from 'next/link';
import { ModuleCard, ModuleData } from './ModuleCard';

interface SubjectSectionProps {
  semSlug?: string;
  code: string;
  slug: string;
  name: string;
  credits?: number;
  branches?: string[];
  modules: ModuleData[];
}

export function SubjectSection({
  semSlug = 's3',
  code,
  slug,
  name,
  credits = 4,
  branches = [],
  modules,
}: SubjectSectionProps) {
  return (
    <article className="subject-block" id={code.toLowerCase()}>
      <span id={slug} className="subject-anchor-target" aria-hidden="true" />
      <div className="subject-header">
        <div className="subject-meta">
          <span className="subject-code">{code}</span>
          {branches.map((branch) => (
            <span key={branch} className="branch-pill">
              {branch}
            </span>
          ))}
          <h2 className="subject-name">
            <Link href={`/${semSlug}/${slug}/`} className="subject-name-link">
              {name}
            </Link>
          </h2>
        </div>
        <span className="subject-credit">{credits} Credits · KTU 2024 Scheme</span>
      </div>

      <div className="modules-grid">
        {modules.map((mod) => (
          <ModuleCard
            key={mod.num}
            semSlug={semSlug}
            subjectSlug={slug}
            module={mod}
          />
        ))}
      </div>
    </article>
  );
}
