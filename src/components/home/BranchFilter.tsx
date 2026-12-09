'use client';

import { useState, useEffect, useMemo } from 'react';
import type { SubjectEntry } from '@/lib/curriculum';
import { SubjectSection } from './SubjectSection';

interface BranchFilterProps {
  semSlug: string;
  subjects: SubjectEntry[];
}

export function BranchFilter({ semSlug, subjects }: BranchFilterProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const storageKey = `bkn-branch-${semSlug}`;

  const specificBranches = useMemo(() => {
    const set = new Set<string>();
    for (const sub of subjects) {
      for (const b of sub.branches) {
        if (b !== 'Common') set.add(b);
      }
    }
    return Array.from(set);
  }, [subjects]);

  const hasCommon = useMemo(
    () => subjects.some((sub) => sub.branches.includes('Common')),
    [subjects]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (
        saved &&
        (saved === 'ALL' ||
          saved === 'COMMON_ONLY' ||
          specificBranches.includes(saved))
      ) {
        setSelectedBranch(saved);
      }
    } catch {}
  }, [storageKey, specificBranches]);

  const handleSelect = (branch: string) => {
    setSelectedBranch(branch);
    try {
      localStorage.setItem(storageKey, branch);
    } catch {}
  };

  const filteredSubjects = useMemo(() => {
    if (selectedBranch === 'ALL') return subjects;
    if (selectedBranch === 'COMMON_ONLY') {
      return subjects.filter((sub) => sub.branches.includes('Common'));
    }
    return subjects.filter(
      (sub) =>
        sub.branches.includes(selectedBranch) || sub.branches.includes('Common')
    );
  }, [subjects, selectedBranch]);

  return (
    <section className="subjects-container" aria-label="Filtered Subjects">
      <div className="branch-filter-bar">
        <div className="branch-filter-pills" role="group" aria-label="Filter subjects by branch">
          <button
            type="button"
            className={`branch-filter-btn ${selectedBranch === 'ALL' ? 'active' : ''}`}
            aria-pressed={selectedBranch === 'ALL'}
            onClick={() => handleSelect('ALL')}
          >
            All ({subjects.length})
          </button>

          {specificBranches.map((branch) => {
            const count = subjects.filter(
              (s) => s.branches.includes(branch) || s.branches.includes('Common')
            ).length;
            return (
              <button
                key={branch}
                type="button"
                className={`branch-filter-btn ${selectedBranch === branch ? 'active' : ''}`}
                aria-pressed={selectedBranch === branch}
                onClick={() => handleSelect(branch)}
              >
                {branch} + Common ({count})
              </button>
            );
          })}

          {hasCommon && (
            <button
              type="button"
              className={`branch-filter-btn ${selectedBranch === 'COMMON_ONLY' ? 'active' : ''}`}
              aria-pressed={selectedBranch === 'COMMON_ONLY'}
              onClick={() => handleSelect('COMMON_ONLY')}
            >
              Common Only ({subjects.filter((s) => s.branches.includes('Common')).length})
            </button>
          )}
        </div>

        <span className="branch-filter-count">
          Showing {filteredSubjects.length} of {subjects.length} subjects
        </span>
      </div>

      {filteredSubjects.map((sub) => (
        <SubjectSection
          key={sub.code}
          semSlug={semSlug}
          code={sub.code}
          slug={sub.slug}
          name={sub.name}
          credits={sub.credits}
          branches={sub.branches}
          modules={sub.modules}
        />
      ))}
    </section>
  );
}
