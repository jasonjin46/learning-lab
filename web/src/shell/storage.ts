import type {
  AcademyBackupPayload,
  AcademyStorageState,
  CourseDefinition,
  CourseProgress,
  LastVisitedAnchor,
  ThemeMode,
  WrongAnswerRecord,
} from './types';

export const STORAGE_KEY = 'learning_lab_academy_v1';
export const THEME_STORAGE_KEY = 'learning_lab_theme_v1';
export const STORAGE_UPDATED_EVENT = 'learning-lab:storage-updated';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const EMPTY_COURSE_PROGRESS: CourseProgress = {
  completedLessons: [],
  quizAnswers: {},
  mistakes: {},
  completedChallenges: {},
};

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeKey(key: string): boolean {
  return key.length > 0 && !FORBIDDEN_KEYS.has(key);
}

function getOwnSafe<T>(obj: Record<string, T> | undefined, key: string): T | undefined {
  if (!obj || !isSafeKey(key) || !Object.hasOwn(obj, key)) {
    return undefined;
  }
  return obj[key];
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function sanitizeWrongAnswerRecord(raw: unknown): WrongAnswerRecord | null {
  if (!isPlainObject(raw)) return null;
  if (
    typeof raw.courseSlug !== 'string' ||
    typeof raw.lessonId !== 'string' ||
    typeof raw.lessonTitle !== 'string' ||
    typeof raw.questionId !== 'string' ||
    typeof raw.prompt !== 'string' ||
    typeof raw.chosenText !== 'string' ||
    typeof raw.correctText !== 'string' ||
    typeof raw.explanation !== 'string'
  ) {
    return null;
  }
  if (
    typeof raw.lessonNumber !== 'number' ||
    !Number.isFinite(raw.lessonNumber) ||
    typeof raw.chosenIndex !== 'number' ||
    !Number.isInteger(raw.chosenIndex) ||
    raw.chosenIndex < 0 ||
    typeof raw.correctIndex !== 'number' ||
    !Number.isInteger(raw.correctIndex) ||
    raw.correctIndex < 0 ||
    typeof raw.timestamp !== 'number' ||
    !Number.isFinite(raw.timestamp)
  ) {
    return null;
  }
  return {
    courseSlug: raw.courseSlug,
    lessonId: raw.lessonId,
    lessonNumber: raw.lessonNumber,
    lessonTitle: raw.lessonTitle,
    questionId: raw.questionId,
    prompt: raw.prompt,
    chosenIndex: raw.chosenIndex,
    chosenText: raw.chosenText,
    correctIndex: raw.correctIndex,
    correctText: raw.correctText,
    explanation: raw.explanation,
    timestamp: raw.timestamp,
  };
}

function sanitizeCourseProgress(raw: unknown): CourseProgress | null {
  if (!isPlainObject(raw)) return null;

  const completedLessons: string[] = [];
  const seenLessons = new Set<string>();
  if (Array.isArray(raw.completedLessons)) {
    for (const item of raw.completedLessons) {
      if (typeof item === 'string' && item.length > 0 && !seenLessons.has(item)) {
        seenLessons.add(item);
        completedLessons.push(item);
      }
    }
  }

  const quizAnswers: Record<string, number> = {};
  if (isPlainObject(raw.quizAnswers)) {
    for (const [key, val] of Object.entries(raw.quizAnswers)) {
      if (!isSafeKey(key)) continue;
      if (typeof val === 'number' && Number.isInteger(val) && val >= 0) {
        quizAnswers[key] = val;
      }
    }
  }

  const mistakes: Record<string, WrongAnswerRecord> = {};
  if (isPlainObject(raw.mistakes)) {
    for (const [key, val] of Object.entries(raw.mistakes)) {
      if (!isSafeKey(key)) continue;
      const sanitized = sanitizeWrongAnswerRecord(val);
      if (sanitized) {
        mistakes[key] = sanitized;
      }
    }
  }

  const completedChallenges: Record<string, number> = {};
  if (isPlainObject(raw.completedChallenges)) {
    for (const [key, val] of Object.entries(raw.completedChallenges)) {
      if (!isSafeKey(key)) continue;
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        completedChallenges[key] = val;
      }
    }
  }

  const result: CourseProgress = {
    completedLessons,
    quizAnswers,
    mistakes,
    completedChallenges,
  };

  if (typeof raw.lastLessonId === 'string' && raw.lastLessonId.length > 0) {
    result.lastLessonId = raw.lastLessonId;
  }

  return result;
}

function sanitizeLastVisited(raw: unknown): LastVisitedAnchor | undefined {
  if (!isPlainObject(raw)) return undefined;
  if (
    typeof raw.courseSlug === 'string' &&
    isSafeKey(raw.courseSlug) &&
    typeof raw.lessonId === 'string' &&
    isSafeKey(raw.lessonId) &&
    typeof raw.timestamp === 'number' &&
    Number.isFinite(raw.timestamp) &&
    raw.timestamp >= 0
  ) {
    return {
      courseSlug: raw.courseSlug,
      lessonId: raw.lessonId,
      timestamp: raw.timestamp,
    };
  }
  return undefined;
}

function sanitizeAcademyState(raw: unknown): AcademyStorageState | null {
  if (!isPlainObject(raw)) return null;
  if (raw.version !== 1 || !isPlainObject(raw.courses)) {
    return null;
  }

  const courses: Record<string, CourseProgress> = {};
  for (const [slug, progRaw] of Object.entries(raw.courses)) {
    if (!isSafeKey(slug)) continue;
    const sanitizedProg = sanitizeCourseProgress(progRaw);
    if (sanitizedProg) {
      courses[slug] = sanitizedProg;
    }
  }

  const state: AcademyStorageState = {
    version: 1,
    courses,
  };

  const lastVisited = sanitizeLastVisited(raw.lastVisited);
  if (lastVisited) {
    state.lastVisited = lastVisited;
  }

  return state;
}

export function loadAcademyState(storage?: StorageLike | null): AcademyStorageState {
  try {
    const store = resolveStorage(storage);
    if (!store) return { version: 1, courses: {} };
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, courses: {} };
    const parsed: unknown = JSON.parse(raw);
    return sanitizeAcademyState(parsed) ?? { version: 1, courses: {} };
  } catch {
    return { version: 1, courses: {} };
  }
}

export function saveAcademyState(state: AcademyStorageState, storage?: StorageLike | null): void {
  try {
    const store = resolveStorage(storage);
    if (!store) return;
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function loadThemePreference(storage?: StorageLike | null): ThemeMode {
  try {
    const store = resolveStorage(storage);
    if (!store) return 'light';
    const raw = store.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: ThemeMode, storage?: StorageLike | null): void {
  try {
    const store = resolveStorage(storage);
    if (!store) return;
    store.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

function pickSafeRecord<T>(raw: unknown): Record<string, T> {
  if (!isPlainObject(raw)) return {};
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (isSafeKey(k)) {
      out[k] = v as T;
    }
  }
  return out;
}

export function getCourseProgress(state: AcademyStorageState, courseSlug: string): CourseProgress {
  const existing =
    isPlainObject(state.courses) && isSafeKey(courseSlug) && Object.hasOwn(state.courses, courseSlug)
      ? state.courses[courseSlug]
      : undefined;
  if (!existing) {
    return {
      completedLessons: [],
      quizAnswers: {},
      mistakes: {},
      completedChallenges: {},
    };
  }
  return {
    ...EMPTY_COURSE_PROGRESS,
    ...existing,
    completedLessons: Array.isArray(existing.completedLessons) ? existing.completedLessons : [],
    quizAnswers: pickSafeRecord<number>(existing.quizAnswers),
    mistakes: pickSafeRecord<WrongAnswerRecord>(existing.mistakes),
    completedChallenges: pickSafeRecord<number>(existing.completedChallenges),
  };
}

export function markLessonVisited(
  state: AcademyStorageState,
  courseSlug: string,
  lessonId: string,
  now: number = Date.now()
): AcademyStorageState {
  if (!isSafeKey(courseSlug)) return state;
  const prev = getCourseProgress(state, courseSlug);
  return {
    ...state,
    lastVisited: {
      courseSlug,
      lessonId,
      timestamp: now,
    },
    courses: {
      ...state.courses,
      [courseSlug]: {
        ...prev,
        lastLessonId: lessonId,
      },
    },
  };
}

export function toggleLessonCompleted(
  state: AcademyStorageState,
  courseSlug: string,
  lessonId: string,
  forceValue?: boolean
): AcademyStorageState {
  if (!isSafeKey(courseSlug)) return state;
  const prev = getCourseProgress(state, courseSlug);
  const exists = prev.completedLessons.includes(lessonId);
  const shouldBeDone = forceValue !== undefined ? forceValue : !exists;
  const completedLessons = shouldBeDone
    ? exists
      ? prev.completedLessons
      : [...prev.completedLessons, lessonId]
    : prev.completedLessons.filter((id) => id !== lessonId);

  return {
    ...state,
    courses: {
      ...state.courses,
      [courseSlug]: {
        ...prev,
        completedLessons,
      },
    },
  };
}

export function recordQuizAnswer(
  state: AcademyStorageState,
  courseSlug: string,
  lessonId: string,
  questionId: string,
  chosenIndex: number,
  isCorrect: boolean,
  mistakeRecord?: WrongAnswerRecord
): AcademyStorageState {
  const key = `${lessonId}::${questionId}`;
  if (!isSafeKey(courseSlug) || !isSafeKey(key)) return state;
  const prev = getCourseProgress(state, courseSlug);
  const nextMistakes = { ...prev.mistakes };

  if (isCorrect) {
    delete nextMistakes[key];
  } else if (mistakeRecord) {
    nextMistakes[key] = mistakeRecord;
  }

  return {
    ...state,
    courses: {
      ...state.courses,
      [courseSlug]: {
        ...prev,
        quizAnswers: {
          ...prev.quizAnswers,
          [key]: chosenIndex,
        },
        mistakes: nextMistakes,
      },
    },
  };
}

export function clearMistakeItem(
  state: AcademyStorageState,
  courseSlug: string,
  key: string
): AcademyStorageState {
  if (!isSafeKey(courseSlug) || !isSafeKey(key)) return state;
  const prev = getCourseProgress(state, courseSlug);
  const nextMistakes = { ...prev.mistakes };
  delete nextMistakes[key];
  return {
    ...state,
    courses: {
      ...state.courses,
      [courseSlug]: {
        ...prev,
        mistakes: nextMistakes,
      },
    },
  };
}

export function markChallengeCompleted(
  state: AcademyStorageState,
  courseSlug: string,
  challengeId: string,
  now: number = Date.now()
): AcademyStorageState {
  if (!isSafeKey(courseSlug) || !isSafeKey(challengeId)) return state;
  const prev = getCourseProgress(state, courseSlug);
  const prevChallenges = prev.completedChallenges ?? {};
  const existingTs = getOwnSafe(prevChallenges, challengeId);
  if (typeof existingTs === 'number' && Number.isFinite(existingTs)) {
    return state;
  }
  return {
    ...state,
    courses: {
      ...state.courses,
      [courseSlug]: {
        ...prev,
        completedChallenges: {
          ...prevChallenges,
          [challengeId]: now,
        },
      },
    },
  };
}

export function recordChallengeCompletion(
  courseSlug: string,
  challengeId: string,
  storage?: StorageLike | null
): AcademyStorageState {
  const current = loadAcademyState(storage);
  const next = markChallengeCompleted(current, courseSlug, challengeId);
  if (next !== current) {
    saveAcademyState(next, storage);
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(STORAGE_UPDATED_EVENT));
    }
  }
  return next;
}

export function subscribeAcademyStorage(listener: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const onCustom = () => listener();
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      listener();
    }
  };
  window.addEventListener(STORAGE_UPDATED_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(STORAGE_UPDATED_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

export function getCourseChallengeCount(course: CourseDefinition): number {
  return course.lessons.filter((l) => l.visualMode !== 'diagram').length;
}

export function getCourseDiagramCount(course: CourseDefinition): number {
  return course.lessons.filter((l) => l.visualMode === 'diagram').length;
}

export function getAcademySummary(
  state: AcademyStorageState,
  courses: CourseDefinition[]
): {
  completedLessons: number;
  totalLessons: number;
  completedChallenges: number;
  totalChallenges: number;
  totalMistakes: number;
} {
  let completedLessons = 0;
  let totalLessons = 0;
  let completedChallenges = 0;
  let totalChallenges = 0;
  let totalMistakes = 0;

  for (const course of courses) {
    const prog = getCourseProgress(state, course.slug);
    const lessonIds = new Set(course.lessons.map((l) => l.id));
    const courseChallengeTotal = getCourseChallengeCount(course);
    totalLessons += course.lessons.length;
    totalChallenges += courseChallengeTotal;
    for (const doneId of prog.completedLessons) {
      if (lessonIds.has(doneId)) {
        completedLessons += 1;
      }
    }
    const rawDone = Object.keys(prog.completedChallenges ?? {}).length;
    completedChallenges += Math.min(rawDone, courseChallengeTotal);
    totalMistakes += Object.keys(prog.mistakes ?? {}).length;
  }

  return {
    completedLessons,
    totalLessons,
    completedChallenges,
    totalChallenges,
    totalMistakes,
  };
}

export function exportAcademyBackup(
  state: AcademyStorageState,
  theme: ThemeMode
): AcademyBackupPayload {
  return {
    schema: 'learning-lab-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    theme,
    academy: sanitizeAcademyState(state) ?? { version: 1, courses: {} },
  };
}

export function parseAndValidateBackup(
  rawJson: string
): { ok: true; payload: AcademyBackupPayload } | { ok: false; error: string } {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: '导入内容为空，请粘贴或选择有效的 JSON 备份文件。' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'JSON 格式解析失败，请检查文件是否完整或存在语法错误。' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: '备份文件根节点必须是 JSON 对象（不能是数组或 null）。' };
  }

  // Case 1: Full backup envelope
  if ('schema' in parsed) {
    if (parsed.schema !== 'learning-lab-backup') {
      return { ok: false, error: `未知备份协议标识：${String(parsed.schema)}。` };
    }
    if (parsed.version !== 1) {
      return { ok: false, error: `不支持的备份版本：${String(parsed.version)}（仅支持 v1）。` };
    }
    if (parsed.theme !== undefined && parsed.theme !== 'light' && parsed.theme !== 'dark') {
      return { ok: false, error: '备份文件中的主题字段无效（仅支持 light 或 dark）。' };
    }
    const academy = sanitizeAcademyState(parsed.academy);
    if (!academy) {
      return { ok: false, error: '备份文件中的 academy 学习记录结构无效或已损坏。' };
    }
    const payload: AcademyBackupPayload = {
      schema: 'learning-lab-backup',
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string' && parsed.exportedAt
          ? parsed.exportedAt
          : new Date().toISOString(),
      academy,
    };
    if (parsed.theme === 'light' || parsed.theme === 'dark') {
      payload.theme = parsed.theme;
    }
    return { ok: true, payload };
  }

  // Case 2: Bare AcademyStorageState
  if (parsed.version === 1 && 'courses' in parsed) {
    const academy = sanitizeAcademyState(parsed);
    if (!academy) {
      return { ok: false, error: '裸学习记录 JSON 结构无效（courses 必须为对象）。' };
    }
    return {
      ok: true,
      payload: {
        schema: 'learning-lab-backup',
        version: 1,
        exportedAt: new Date().toISOString(),
        academy,
      },
    };
  }

  return { ok: false, error: '无法识别的备份格式，请使用 Learning Lab 导出的 JSON 备份文件。' };
}

function splitQuestionKey(key: string): { lessonId: string; questionId: string } {
  const sep = key.indexOf('::');
  if (sep < 0) return { lessonId: key, questionId: '' };
  return { lessonId: key.slice(0, sep), questionId: key.slice(sep + 2) };
}

export function mergeAcademyStates(
  current: AcademyStorageState,
  incoming: AcademyStorageState,
  isCorrectAnswer?: (
    courseSlug: string,
    lessonId: string,
    questionId: string,
    chosenIndex: number
  ) => boolean
): AcademyStorageState {
  const allSlugs = new Set<string>(
    [...Object.keys(current.courses ?? {}), ...Object.keys(incoming.courses ?? {})].filter(isSafeKey)
  );

  const curLast = current.lastVisited;
  const incLast = incoming.lastVisited;
  let mergedLastVisited: LastVisitedAnchor | undefined;
  if (curLast && incLast) {
    mergedLastVisited = incLast.timestamp >= curLast.timestamp ? incLast : curLast;
  } else {
    mergedLastVisited = incLast ?? curLast;
  }

  const mergedCourses: Record<string, CourseProgress> = {};

  for (const slug of allSlugs) {
    const curProg = getCourseProgress(current, slug);
    const incProg = getCourseProgress(incoming, slug);

    // 1. Deduplicated union of completedLessons
    const lessonSet = new Set<string>([...curProg.completedLessons, ...incProg.completedLessons]);
    const completedLessons = Array.from(lessonSet);

    // 2. Union of completedChallenges, taking earlier valid timestamp
    const curChallenges = curProg.completedChallenges ?? {};
    const incChallenges = incProg.completedChallenges ?? {};
    const completedChallenges: Record<string, number> = {};
    for (const [cid, curTs] of Object.entries(curChallenges)) {
      if (!isSafeKey(cid)) continue;
      if (typeof curTs === 'number' && Number.isFinite(curTs)) {
        completedChallenges[cid] = curTs;
      }
    }
    for (const [cid, incTs] of Object.entries(incChallenges)) {
      if (!isSafeKey(cid)) continue;
      if (typeof incTs !== 'number' || !Number.isFinite(incTs)) continue;
      const curTs = getOwnSafe(completedChallenges, cid);
      if (typeof curTs === 'number' && Number.isFinite(curTs)) {
        completedChallenges[cid] = Math.min(curTs, incTs);
      } else {
        completedChallenges[cid] = incTs;
      }
    }

    // 3. Quiz answers & mistakes reconciliation
    const questionKeys = new Set<string>(
      [
        ...Object.keys(curProg.quizAnswers),
        ...Object.keys(incProg.quizAnswers),
        ...Object.keys(curProg.mistakes),
        ...Object.keys(incProg.mistakes),
      ].filter(isSafeKey)
    );

    const quizAnswers: Record<string, number> = {};
    const mistakes: Record<string, WrongAnswerRecord> = {};

    for (const key of questionKeys) {
      const curAns = getOwnSafe(curProg.quizAnswers, key);
      const incAns = getOwnSafe(incProg.quizAnswers, key);
      const curMistake = getOwnSafe(curProg.mistakes, key);
      const incMistake = getOwnSafe(incProg.mistakes, key);
      const { lessonId, questionId } = splitQuestionKey(key);

      if (curMistake && incMistake) {
        if (incMistake.timestamp >= curMistake.timestamp) {
          mistakes[key] = incMistake;
          if (incAns !== undefined) quizAnswers[key] = incAns;
          else if (curAns !== undefined) quizAnswers[key] = curAns;
        } else {
          mistakes[key] = curMistake;
          if (curAns !== undefined) quizAnswers[key] = curAns;
          else if (incAns !== undefined) quizAnswers[key] = incAns;
        }
      } else if (curMistake && !incMistake) {
        if (incAns !== undefined) {
          const solvedOnIncoming = isCorrectAnswer
            ? isCorrectAnswer(slug, lessonId, questionId, incAns)
            : incAns !== curMistake.chosenIndex;
          if (solvedOnIncoming) {
            quizAnswers[key] = incAns;
          } else {
            quizAnswers[key] = isCorrectAnswer ? incAns : (curAns ?? incAns);
            mistakes[key] = curMistake;
          }
        } else {
          if (curAns !== undefined) quizAnswers[key] = curAns;
          mistakes[key] = curMistake;
        }
      } else if (!curMistake && incMistake) {
        if (curAns !== undefined) {
          const solvedOnCurrent = isCorrectAnswer
            ? isCorrectAnswer(slug, lessonId, questionId, curAns)
            : curAns !== incMistake.chosenIndex;
          if (solvedOnCurrent) {
            quizAnswers[key] = curAns;
          } else {
            quizAnswers[key] = isCorrectAnswer ? curAns : (incAns ?? curAns);
            mistakes[key] = incMistake;
          }
        } else {
          if (incAns !== undefined) quizAnswers[key] = incAns;
          mistakes[key] = incMistake;
        }
      } else {
        // Neither side has a mistake
        if (curAns !== undefined && incAns !== undefined) {
          if (isCorrectAnswer) {
            const curOk = isCorrectAnswer(slug, lessonId, questionId, curAns);
            const incOk = isCorrectAnswer(slug, lessonId, questionId, incAns);
            quizAnswers[key] = curOk && !incOk ? curAns : incAns;
          } else {
            quizAnswers[key] = incAns;
          }
        } else if (incAns !== undefined) {
          quizAnswers[key] = incAns;
        } else if (curAns !== undefined) {
          quizAnswers[key] = curAns;
        }
      }
    }

    // 4. lastLessonId
    let lastLessonId = incProg.lastLessonId ?? curProg.lastLessonId;
    if (
      curLast?.courseSlug === slug &&
      (!incLast || curLast.timestamp > incLast.timestamp) &&
      curProg.lastLessonId
    ) {
      lastLessonId = curProg.lastLessonId;
    } else if (
      incLast?.courseSlug === slug &&
      (!curLast || incLast.timestamp >= curLast.timestamp) &&
      incProg.lastLessonId
    ) {
      lastLessonId = incProg.lastLessonId;
    }

    const mergedProg: CourseProgress = {
      completedLessons,
      quizAnswers,
      mistakes,
      completedChallenges,
    };
    if (lastLessonId) {
      mergedProg.lastLessonId = lastLessonId;
    }

    mergedCourses[slug] = mergedProg;
  }

  const nextState: AcademyStorageState = {
    version: 1,
    courses: mergedCourses,
  };
  if (mergedLastVisited) {
    nextState.lastVisited = mergedLastVisited;
  }
  return nextState;
}
