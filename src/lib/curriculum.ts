import s1 from '@/../content/semesters/s1.json';
import s2 from '@/../content/semesters/s2.json';
import s3 from '@/../content/semesters/s3.json';
import s4 from '@/../content/semesters/s4.json';
import s5 from '@/../content/semesters/s5.json';
import s6 from '@/../content/semesters/s6.json';
import s7 from '@/../content/semesters/s7.json';
import s8 from '@/../content/semesters/s8.json';

export interface ModuleEntry {
  num: number;
  slug: string;
  legacySlug: string;
  title: string;
  seoTitle: string;
  moduleCode: string;
  desc: string;
  status: string;
  storageKey?: string;
  totalTopics: number;
  tocKey: string;
  lastUpdated: string;
  syllabusVersion: string;
  href: string | null;
}

export interface SubjectEntry {
  code: string;
  slug: string;
  name: string;
  category: string;
  credits: number;
  branches: string[];
  sources: string[];
  modules: ModuleEntry[];
}

export interface SemesterManifest {
  semester: number;
  slug: string;
  label: string;
  shortLabel: string;
  status: string;
  scheme: string;
  subjects: SubjectEntry[];
}

export interface ResolvedModule {
  semester: SemesterManifest;
  subject: SubjectEntry;
  module: ModuleEntry;
}

const SEMESTERS: SemesterManifest[] = [
  s1,
  s2,
  s3,
  s4,
  s5,
  s6,
  s7,
  s8,
] as SemesterManifest[];

/** Return all semester manifests ordered S1–S8. */
export function getAllSemesters(): SemesterManifest[] {
  return SEMESTERS;
}

/** Return a single semester manifest by slug (e.g. "s3"). */
export function getSemester(semSlug: string): SemesterManifest | undefined {
  return SEMESTERS.find((s) => s.slug === semSlug);
}

/** Return a subject within a semester by subject slug (e.g. "s3", "dbms"). */
export function getSubject(
  semSlug: string,
  subjectSlug: string
): SubjectEntry | undefined {
  return getSemester(semSlug)?.subjects.find((sub) => sub.slug === subjectSlug);
}

/** Return a module within a semester and subject. */
export function getModule(
  semSlug: string,
  subjectSlug: string,
  moduleSlug: string
): ResolvedModule | undefined {
  const semester = getSemester(semSlug);
  const subject = semester?.subjects.find((sub) => sub.slug === subjectSlug);
  const mod = subject?.modules.find((m) => m.slug === moduleSlug && m.status === 'active');
  if (!semester || !subject || !mod) return undefined;
  return { semester, subject, module: mod };
}

/** Resolve canonical path for a module (e.g. "/s3/dbms/module-1/"). */
export function getCanonicalModulePath(resolved: ResolvedModule): string {
  return `/${resolved.semester.slug}/${resolved.subject.slug}/${resolved.module.slug}/`;
}

/** Resolve a legacy /notes/[slug]/ module entry across all semesters. */
export function getLegacyModuleBySlug(
  legacySlug: string
): ResolvedModule | undefined {
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      const mod = subject.modules.find((m) => m.legacySlug === legacySlug);
      if (mod && mod.status === 'active') {
        return { semester, subject, module: mod };
      }
    }
  }
  return undefined;
}

/** Return all active legacy /notes/[slug]/ params for static redirect export. */
export function getAllLegacySlugs(): string[] {
  const slugs: string[] = [];
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      for (const mod of subject.modules) {
        if (mod.status === 'active' && mod.legacySlug) {
          slugs.push(mod.legacySlug);
        }
      }
    }
  }
  return slugs;
}

/** Return map from legacy "/notes/<slug>/" paths to canonical "/<sem>/<subject>/<module>/" paths. */
export function getLegacyPathMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      for (const mod of subject.modules) {
        if (mod.status === 'active' && mod.legacySlug) {
          map[`/notes/${mod.legacySlug}/`] = `/${semester.slug}/${subject.slug}/${mod.slug}/`;
        }
      }
    }
  }
  return map;
}

/** Static params helpers for hierarchical App Router routes. */
export function getAllSemesterParams(): { sem: string }[] {
  return SEMESTERS.map((s) => ({ sem: s.slug }));
}

export function getAllSubjectParams(): { sem: string; subject: string }[] {
  const params: { sem: string; subject: string }[] = [];
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      params.push({ sem: semester.slug, subject: subject.slug });
    }
  }
  return params;
}

export function getAllModuleParams(): {
  sem: string;
  subject: string;
  module: string;
}[] {
  const params: { sem: string; subject: string; module: string }[] = [];
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      for (const mod of subject.modules) {
        if (mod.status === 'active') {
          params.push({
            sem: semester.slug,
            subject: subject.slug,
            module: mod.slug,
          });
        }
      }
    }
  }
  return params;
}

/** Resolve storage key for a module, preserving legacy keys and namespacing new semesters. */
export function getModuleStorageKey(
  semSlug: string,
  subjectSlug: string,
  mod: Pick<ModuleEntry, 'num' | 'storageKey'>
): string {
  return mod.storageKey || `bkn:${semSlug}:${subjectSlug}-m${mod.num}-revised`;
}

/** Return the most recently updated active modules across all semesters. */
export function getRecentModules(limit = 4): ResolvedModule[] {
  const active: ResolvedModule[] = [];
  for (const semester of SEMESTERS) {
    for (const subject of semester.subjects) {
      for (const mod of subject.modules) {
        if (mod.status === 'active') {
          active.push({ semester, subject, module: mod });
        }
      }
    }
  }
  return active
    .sort((a, b) => b.module.lastUpdated.localeCompare(a.module.lastUpdated))
    .slice(0, limit);
}
