import type { CourseDefinition } from '../shell/types';

/**
 * Auto-discovering Pluggable Course Registry.
 * Any folder under `src/courses/<slug>/index.ts` that exports a CourseDefinition
 * (as `course`, `default`, or any named export matching CourseDefinition) is
 * automatically registered on the bookshelf — allowing multiple courses to be
 * developed in parallel with zero shared-file merge conflicts.
 */
const PREFERRED_ORDER: Record<string, number> = {
  'money-rates-macro': 1,
  'quant-intuition': 2,
  'ml-tree-models': 3,
};

function isCourseDefinition(value: unknown): value is CourseDefinition {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.slug === 'string' &&
    typeof candidate.title === 'string' &&
    Array.isArray(candidate.lessons)
  );
}

const modules = import.meta.glob<Record<string, unknown>>('./*/index.ts', {
  eager: true,
});

const discovered: CourseDefinition[] = [];
const seenSlugs = new Set<string>();

for (const mod of Object.values(modules)) {
  const candidates = [mod.course, mod.default, ...Object.values(mod)];
  const found = candidates.find(isCourseDefinition);
  if (found && !seenSlugs.has(found.slug)) {
    seenSlugs.add(found.slug);
    discovered.push(found);
  }
}

discovered.sort((a, b) => {
  const rankA = PREFERRED_ORDER[a.slug] ?? 999;
  const rankB = PREFERRED_ORDER[b.slug] ?? 999;
  if (rankA !== rankB) return rankA - rankB;
  return a.slug.localeCompare(b.slug);
});

export const COURSES: CourseDefinition[] = discovered;

export function getCourseBySlug(slug: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.slug === slug);
}
