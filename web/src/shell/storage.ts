import type { AcademyStorageState, CourseProgress, WrongAnswerRecord } from './types';

const STORAGE_KEY = 'learning_lab_academy_v1';

const EMPTY_COURSE_PROGRESS: CourseProgress = {
  completedLessons: [],
  quizAnswers: {},
  mistakes: {},
};

export function loadAcademyState(): AcademyStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, courses: {} };
    const parsed = JSON.parse(raw) as AcademyStorageState;
    if (!parsed || parsed.version !== 1 || typeof parsed.courses !== 'object') {
      return { version: 1, courses: {} };
    }
    return parsed;
  } catch {
    return { version: 1, courses: {} };
  }
}

export function saveAcademyState(state: AcademyStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function getCourseProgress(state: AcademyStorageState, courseSlug: string): CourseProgress {
  const existing = state.courses[courseSlug];
  if (!existing) {
    return {
      completedLessons: [],
      quizAnswers: {},
      mistakes: {},
    };
  }
  return {
    ...EMPTY_COURSE_PROGRESS,
    ...existing,
    completedLessons: Array.isArray(existing.completedLessons) ? existing.completedLessons : [],
    quizAnswers: existing.quizAnswers ?? {},
    mistakes: existing.mistakes ?? {},
  };
}

export function markLessonVisited(
  state: AcademyStorageState,
  courseSlug: string,
  lessonId: string
): AcademyStorageState {
  const prev = getCourseProgress(state, courseSlug);
  return {
    ...state,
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
  const prev = getCourseProgress(state, courseSlug);
  const key = `${lessonId}::${questionId}`;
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
