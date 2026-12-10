export type AppRoute =
  | { view: 'home' }
  | { view: 'course'; courseSlug: string; lessonId: string | null }
  | { view: 'mistakes'; courseSlug?: string };

export function safeDecodeURIComponent(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = (hash ?? '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { view: 'home' };
  }

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { view: 'home' };
  }

  const head = safeDecodeURIComponent(parts[0]);

  if (head === 'course' && parts[1]) {
    const courseSlug = safeDecodeURIComponent(parts[1]);
    const lessonId = parts[2] ? safeDecodeURIComponent(parts[2]) : null;
    if (!courseSlug) {
      return { view: 'home' };
    }
    return {
      view: 'course',
      courseSlug,
      lessonId,
    };
  }

  if (head === 'mistakes') {
    const courseSlug = parts[1] ? safeDecodeURIComponent(parts[1]) : undefined;
    return courseSlug ? { view: 'mistakes', courseSlug } : { view: 'mistakes' };
  }

  return { view: 'home' };
}

export function buildHashRoute(route: AppRoute): string {
  if (route.view === 'home') {
    return '#/';
  }

  if (route.view === 'mistakes') {
    if (route.courseSlug) {
      return `#/mistakes/${encodeURIComponent(route.courseSlug)}`;
    }
    return '#/mistakes';
  }

  const encodedSlug = encodeURIComponent(route.courseSlug);
  if (route.lessonId) {
    return `#/course/${encodedSlug}/${encodeURIComponent(route.lessonId)}`;
  }
  return `#/course/${encodedSlug}`;
}
