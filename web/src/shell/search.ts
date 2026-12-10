import type { CourseDefinition } from './types';

export type SearchEntryKind = 'course' | 'lesson' | 'concept' | 'basis';

export interface SearchIndexEntry {
  id: string;
  kind: SearchEntryKind;
  title: string;
  subtitle: string;
  courseSlug: string;
  courseTitle: string;
  lessonId?: string;
  lessonNumber?: number;
  /** 检索匹配用小写关键词串 */
  searchText: string;
}

export function buildSearchIndex(courses: CourseDefinition[]): SearchIndexEntry[] {
  const entries: SearchIndexEntry[] = [];

  for (const course of courses) {
    const lessonById = new Map(course.lessons.map((l) => [l.id, l]));

    // 1. Course entry
    entries.push({
      id: `course::${course.slug}`,
      kind: 'course',
      title: course.title,
      subtitle: [course.level, course.category, course.subtitle].filter(Boolean).join(' · '),
      courseSlug: course.slug,
      courseTitle: course.title,
      lessonId: course.lessons[0]?.id,
      lessonNumber: course.lessons[0]?.number,
      searchText: [
        course.title,
        course.subtitle,
        course.category ?? '',
        course.level ?? '',
        course.slug,
        course.accentTag,
      ]
        .join(' ')
        .toLowerCase(),
    });

    // 2. Lesson entries
    for (const lesson of course.lessons) {
      entries.push({
        id: `lesson::${course.slug}::${lesson.id}`,
        kind: 'lesson',
        title: `第 ${lesson.number} 课 · ${lesson.shortTitle}`,
        subtitle: `${lesson.title} — ${lesson.coreTakeaway}`,
        courseSlug: course.slug,
        courseTitle: course.title,
        lessonId: lesson.id,
        lessonNumber: lesson.number,
        searchText: [
          lesson.title,
          lesson.shortTitle,
          lesson.tagline,
          lesson.coreTakeaway,
          `第${lesson.number}课`,
          `lesson ${lesson.number}`,
        ]
          .join(' ')
          .toLowerCase(),
      });

      // 4. Rigorous basis entries
      lesson.rigorousBasis.forEach((basis, idx) => {
        entries.push({
          id: `basis::${course.slug}::${lesson.id}::${idx}`,
          kind: 'basis',
          title: basis.title,
          subtitle: `[${basis.kind}] ${basis.summary}`,
          courseSlug: course.slug,
          courseTitle: course.title,
          lessonId: lesson.id,
          lessonNumber: lesson.number,
          searchText: [basis.title, basis.kind, basis.summary, lesson.shortTitle]
            .join(' ')
            .toLowerCase(),
        });
      });
    }

    // 3. Concept entries
    if (Array.isArray(course.concepts)) {
      course.concepts.forEach((concept, idx) => {
        const matchedLesson = lessonById.get(concept.lessonId);
        entries.push({
          id: `concept::${course.slug}::${concept.lessonId}::${idx}`,
          kind: 'concept',
          title: concept.term,
          subtitle: concept.summary,
          courseSlug: course.slug,
          courseTitle: course.title,
          lessonId: concept.lessonId,
          lessonNumber: matchedLesson?.number,
          searchText: [
            concept.term,
            concept.summary,
            ...(concept.aliases ?? []),
            matchedLesson?.shortTitle ?? '',
          ]
            .join(' ')
            .toLowerCase(),
        });
      });
    }
  }

  return entries;
}

function scoreEntry(entry: SearchIndexEntry, rawQuery: string, terms: string[]): number {
  const titleLower = entry.title.toLowerCase();
  const subLower = entry.subtitle.toLowerCase();
  let score = 0;

  if (titleLower === rawQuery) score += 200;
  else if (titleLower.startsWith(rawQuery)) score += 140;
  else if (titleLower.includes(rawQuery)) score += 100;

  for (const term of terms) {
    if (titleLower === term) score += 80;
    else if (titleLower.startsWith(term)) score += 55;
    else if (titleLower.includes(term)) score += 40;
    else if (subLower.includes(term)) score += 15;
    else score += 8; // Matched via aliases or hidden searchText
  }

  // Kind boost: concept & course & lesson above deep basis when tie
  if (entry.kind === 'concept') score += 18;
  else if (entry.kind === 'lesson') score += 12;
  else if (entry.kind === 'course') score += 10;
  else score += 4;

  return score;
}

export function searchEntries(
  index: SearchIndexEntry[],
  query: string,
  limit: number = 20
): SearchIndexEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    // Curated picks: prioritize one concept per course + lesson 1 / course cards
    const featured: SearchIndexEntry[] = [];
    const seen = new Set<string>();
    const concepts = index.filter((e) => e.kind === 'concept');
    const courses = index.filter((e) => e.kind === 'course');
    const firstLessons = index.filter((e) => e.kind === 'lesson' && e.lessonNumber === 1);

    for (const item of [...courses, ...concepts.slice(0, 8), ...firstLessons]) {
      if (featured.length >= limit) break;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        featured.push(item);
      }
    }
    return featured.slice(0, limit);
  }

  const terms = normalized.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const matched: Array<{ entry: SearchIndexEntry; score: number }> = [];
  for (const entry of index) {
    if (terms.every((t) => entry.searchText.includes(t))) {
      matched.push({
        entry,
        score: scoreEntry(entry, normalized, terms),
      });
    }
  }

  matched.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.title.localeCompare(b.entry.title);
  });

  return matched.slice(0, limit).map((m) => m.entry);
}
