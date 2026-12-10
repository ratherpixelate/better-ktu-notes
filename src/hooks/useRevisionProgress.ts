'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getAllSemesters,
  getSemester,
  getModuleStorageKey,
  SubjectEntry,
} from '@/lib/curriculum';

export type RevisionMap = Record<string, boolean>;

export function useRevisionProgress(storageKey?: string) {
  const [revisedTopics, setRevisedTopics] = useState<RevisionMap>({});
  const [mounted, setMounted] = useState(false);
  const instanceIdRef = useRef<string>('');

  useEffect(() => {
    instanceIdRef.current = Math.random().toString(36).slice(2);
  }, []);

  const loadProgress = useCallback(() => {
    if (!storageKey) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setRevisedTopics(JSON.parse(stored));
      } else {
        setRevisedTopics({});
      }
    } catch (e) {
      console.warn('Failed to parse revision storage', e);
      setRevisedTopics({});
    }
  }, [storageKey]);

  useEffect(() => {
    setMounted(true);
    loadProgress();

    const handleUpdate = (e: Event) => {
      // Avoid echo: do not re-read storage if event originated from our own toggleTopic
      const custom = e as CustomEvent<{ sender?: string; sourceKey?: string }>;
      if (custom.detail?.sender && custom.detail.sender === instanceIdRef.current) {
        return;
      }
      loadProgress();
    };

    window.addEventListener('storage', handleUpdate);
    window.addEventListener('revision-updated', handleUpdate);

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('revision-updated', handleUpdate);
    };
  }, [loadProgress]);

  const toggleTopic = useCallback((topicId: string) => {
    if (!storageKey) return;
    setRevisedTopics((prev) => {
      const updated = { ...prev, [topicId]: !prev[topicId] };
      // Offload disk I/O to microtask so click interaction paints in < 16ms
      queueMicrotask(() => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(updated));
          window.dispatchEvent(
            new CustomEvent('revision-updated', {
              detail: { sender: instanceIdRef.current, sourceKey: storageKey },
            })
          );
        } catch (e) {
          console.warn('Failed to save revision storage', e);
        }
      });
      return updated;
    });
  }, [storageKey]);

  const isTopicRevised = useCallback((topicId: string) => {
    return !!revisedTopics[topicId];
  }, [revisedTopics]);

  const completedCount = Object.entries(revisedTopics).filter(
    ([key, val]) => Boolean(val) && key !== 't-sheet' && key !== 't-qa'
  ).length;

  return { revisedTopics, isTopicRevised, toggleTopic, completedCount, mounted };
}

export interface SubjectStats {
  code: string;
  name: string;
  slug: string;
  completedModules: number;
  totalModules: number;
  completedTopics: number;
  totalTopics: number;
}

export interface SemesterProgressStats {
  totalModulesCompleted: number;
  totalModules: number;
  totalTopicsCompleted: number;
  totalTopics: number;
}

function summarizeSubjectStats(semSlug: string, sub: SubjectEntry): SubjectStats {
  let completedModules = 0;
  let completedTopics = 0;
  let totalTopics = 0;

  sub.modules.forEach((mod) => {
    totalTopics += mod.totalTopics;
    if (mod.status === 'active') {
      const storageKey = getModuleStorageKey(semSlug, sub.slug, mod);
      try {
        const raw = localStorage.getItem(storageKey);
        const parsed: RevisionMap = raw ? JSON.parse(raw) : {};
        const done = Object.entries(parsed).filter(
          ([k, v]) => Boolean(v) && k !== 't-sheet' && k !== 't-qa'
        ).length;
        completedTopics += done;
        if (done >= mod.totalTopics && mod.totalTopics > 0) {
          completedModules++;
        }
      } catch {}
    }
  });

  return {
    code: sub.code,
    name: sub.name,
    slug: sub.slug,
    completedModules,
    totalModules: sub.modules.length,
    completedTopics,
    totalTopics,
  };
}

function summarizeSemesterTotals(subjects: SubjectStats[]): SemesterProgressStats {
  return subjects.reduce<SemesterProgressStats>(
    (acc, s) => ({
      totalModulesCompleted: acc.totalModulesCompleted + s.completedModules,
      totalModules: acc.totalModules + s.totalModules,
      totalTopicsCompleted: acc.totalTopicsCompleted + s.completedTopics,
      totalTopics: acc.totalTopics + s.totalTopics,
    }),
    { totalModulesCompleted: 0, totalModules: 0, totalTopicsCompleted: 0, totalTopics: 0 }
  );
}

export function useCourseStats(semSlug = 's3') {
  const semester = getSemester(semSlug);
  const subjects = semester?.subjects ?? [];
  const defaultTotalModules = subjects.reduce((acc, sub) => acc + sub.modules.length, 0);
  const defaultTotalTopics = subjects.reduce(
    (acc, sub) => acc + sub.modules.reduce((mAcc, m) => mAcc + m.totalTopics, 0),
    0
  );

  const [stats, setStats] = useState<{
    totalModulesCompleted: number;
    totalModules: number;
    totalTopicsCompleted: number;
    totalTopics: number;
    subjects: SubjectStats[];
  }>({
    totalModulesCompleted: 0,
    totalModules: defaultTotalModules,
    totalTopicsCompleted: 0,
    totalTopics: defaultTotalTopics,
    subjects: [],
  });
  const [mounted, setMounted] = useState(false);

  const calculateStats = useCallback(() => {
    const semSubjects = getSemester(semSlug)?.subjects ?? [];
    const subjectsSummary = semSubjects.map((sub) =>
      summarizeSubjectStats(semSlug, sub)
    );
    const totals = summarizeSemesterTotals(subjectsSummary);

    setStats({
      ...totals,
      subjects: subjectsSummary,
    });
  }, [semSlug]);

  useEffect(() => {
    setMounted(true);
    calculateStats();

    const handleUpdate = () => calculateStats();
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('revision-updated', handleUpdate);

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('revision-updated', handleUpdate);
    };
  }, [calculateStats]);

  return { ...stats, mounted, refresh: calculateStats };
}

/** Aggregate revision progress across every active semester without cross-semester collisions. */
export function useAllSemestersStats() {
  const [bySemester, setBySemester] = useState<Record<string, SemesterProgressStats>>({});
  const [mounted, setMounted] = useState(false);

  const calculateAll = useCallback(() => {
    const next: Record<string, SemesterProgressStats> = {};
    for (const sem of getAllSemesters()) {
      if (sem.status !== 'active' || sem.subjects.length === 0) continue;
      const summary = sem.subjects.map((sub) => summarizeSubjectStats(sem.slug, sub));
      next[sem.slug] = summarizeSemesterTotals(summary);
    }
    setBySemester(next);
  }, []);

  useEffect(() => {
    setMounted(true);
    calculateAll();

    const handleUpdate = () => calculateAll();
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('revision-updated', handleUpdate);

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('revision-updated', handleUpdate);
    };
  }, [calculateAll]);

  const totals = Object.values(bySemester).reduce<SemesterProgressStats>(
    (acc, sem) => ({
      totalModulesCompleted: acc.totalModulesCompleted + sem.totalModulesCompleted,
      totalModules: acc.totalModules + sem.totalModules,
      totalTopicsCompleted: acc.totalTopicsCompleted + sem.totalTopicsCompleted,
      totalTopics: acc.totalTopics + sem.totalTopics,
    }),
    { totalModulesCompleted: 0, totalModules: 0, totalTopicsCompleted: 0, totalTopics: 0 }
  );

  return { bySemester, ...totals, mounted, refresh: calculateAll };
}
