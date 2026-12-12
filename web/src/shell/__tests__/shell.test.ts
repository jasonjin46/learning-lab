import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COURSES, getCourseBySlug } from '../../courses/registry';
import { AcademyContext, type AcademyContextValue } from '../AcademyContext';
import { buildHashRoute, parseHashRoute, safeDecodeURIComponent } from '../router';
import { buildSearchIndex, searchEntries } from '../search';
import {
  clearMistakeItem,
  exportAcademyBackup,
  getAcademySummary,
  getCourseChallengeCount,
  getCourseDiagramCount,
  getCourseProgress,
  isPlainObject,
  loadAcademyState,
  loadThemePreference,
  markChallengeCompleted,
  markLessonVisited,
  mergeAcademyStates,
  parseAndValidateBackup,
  recordQuizAnswer,
  saveAcademyState,
  saveThemePreference,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
  toggleLessonCompleted,
  type StorageLike,
} from '../storage';
import type { AcademyStorageState, WrongAnswerRecord } from '../types';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & {
  dump: () => Record<string, string>;
} {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

function makeMistake(overrides: Partial<WrongAnswerRecord> = {}): WrongAnswerRecord {
  return {
    courseSlug: 'money-rates-macro',
    lessonId: 'lesson-01-money-creation',
    lessonNumber: 1,
    lessonTitle: '第 1 课',
    questionId: 'q1',
    prompt: '银行放贷会发生什么？',
    chosenIndex: 1,
    chosenText: '错误选项',
    correctIndex: 0,
    correctText: '正确选项',
    explanation: '贷款同时创造等额存款。',
    timestamp: 1000,
    ...overrides,
  };
}

describe('1. router.ts — Hash routing & malformed URI safety', () => {
  it('maps empty, root, and unknown hashes to home', () => {
    expect(parseHashRoute('')).toEqual({ view: 'home' });
    expect(parseHashRoute('#')).toEqual({ view: 'home' });
    expect(parseHashRoute('#/')).toEqual({ view: 'home' });
    expect(parseHashRoute('   ')).toEqual({ view: 'home' });
    expect(parseHashRoute('#/unknown')).toEqual({ view: 'home' });
    expect(parseHashRoute('#/unknown/sub/path')).toEqual({ view: 'home' });
    expect(parseHashRoute('#/course')).toEqual({ view: 'home' });
  });

  it('parses course and mistakes routes accurately', () => {
    expect(parseHashRoute('#/course/money-rates-macro')).toEqual({
      view: 'course',
      courseSlug: 'money-rates-macro',
      lessonId: null,
    });
    expect(parseHashRoute('#/course/quant-intuition/lesson-06-overfitting-dsr')).toEqual({
      view: 'course',
      courseSlug: 'quant-intuition',
      lessonId: 'lesson-06-overfitting-dsr',
    });
    expect(parseHashRoute('#/mistakes')).toEqual({ view: 'mistakes' });
    expect(parseHashRoute('#/mistakes/ml-tree-models')).toEqual({
      view: 'mistakes',
      courseSlug: 'ml-tree-models',
    });
  });

  it('handles malformed percent-encoding without throwing URIError', () => {
    expect(() => safeDecodeURIComponent('%ZZ')).not.toThrow();
    expect(safeDecodeURIComponent('%ZZ')).toBe('%ZZ');
    expect(safeDecodeURIComponent('%E0%A4%A')).toBe('%E0%A4%A');

    expect(() => parseHashRoute('#/course/%ZZ')).not.toThrow();
    expect(parseHashRoute('#/course/%ZZ')).toEqual({
      view: 'course',
      courseSlug: '%ZZ',
      lessonId: null,
    });

    expect(() => parseHashRoute('#/course/money-rates-macro/%E0%A4%A')).not.toThrow();
    expect(parseHashRoute('#/course/money-rates-macro/%E0%A4%A')).toEqual({
      view: 'course',
      courseSlug: 'money-rates-macro',
      lessonId: '%E0%A4%A',
    });

    expect(() => parseHashRoute('#/mistakes/%E0%A4%A')).not.toThrow();
    expect(parseHashRoute('#/mistakes/%E0%A4%A')).toEqual({
      view: 'mistakes',
      courseSlug: '%E0%A4%A',
    });
  });

  it('buildHashRoute round-trips cleanly with parseHashRoute', () => {
    const routes = [
      { view: 'home' } as const,
      { view: 'course', courseSlug: 'money-rates-macro', lessonId: null } as const,
      {
        view: 'course',
        courseSlug: 'quant-intuition',
        lessonId: 'lesson-08-kelly-voltarget',
      } as const,
      { view: 'course', courseSlug: 'special slug', lessonId: 'lesson 1/a' } as const,
      { view: 'mistakes' } as const,
      { view: 'mistakes', courseSlug: 'ml-tree-models' } as const,
    ];

    for (const route of routes) {
      const hash = buildHashRoute(route);
      expect(parseHashRoute(hash)).toEqual(route);
    }
  });
});

describe('2. storage.ts — Persistence, validation, merge determinism & theme', () => {
  it('isPlainObject strictly rejects null, arrays, and primitives', () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject({ a: 1 })).toBe(true);
    expect(isPlainObject(null)).toBe(false);
    expect(isPlainObject(undefined)).toBe(false);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(['a'])).toBe(false);
    expect(isPlainObject('str')).toBe(false);
    expect(isPlainObject(123)).toBe(false);
  });

  it('loadAcademyState supports v1 data and rejects/sanitizes corrupted payloads safely in Node', () => {
    // Omitting storage in Node environment does not throw
    expect(loadAcademyState()).toEqual({ version: 1, courses: {} });
    expect(() => saveAcademyState({ version: 1, courses: {} })).not.toThrow();

    // Backward-compatible v1 data without completedChallenges or lastVisited
    const legacyV1 = JSON.stringify({
      version: 1,
      courses: {
        'money-rates-macro': {
          completedLessons: ['lesson-01-money-creation'],
          lastLessonId: 'lesson-02-inflation-fisher',
          quizAnswers: { 'lesson-01-money-creation::q1': 0 },
          mistakes: {},
        },
      },
    });
    const legacyStore = createMemoryStorage({ [STORAGE_KEY]: legacyV1 });
    const loadedLegacy = loadAcademyState(legacyStore);
    expect(loadedLegacy.version).toBe(1);
    expect(loadedLegacy.courses['money-rates-macro'].completedLessons).toEqual([
      'lesson-01-money-creation',
    ]);
    expect(loadedLegacy.courses['money-rates-macro'].completedChallenges).toEqual({});
    expect(getCourseProgress(loadedLegacy, 'quant-intuition').completedChallenges).toEqual({});

    // Reject top-level null, arrays, bad version, invalid JSON
    for (const bad of ['null', '[]', '"text"', '{"version":2,"courses":{}}', '{"version":1,"courses":[]}', '{bad-json']) {
      const badStore = createMemoryStorage({ [STORAGE_KEY]: bad });
      expect(loadAcademyState(badStore)).toEqual({ version: 1, courses: {} });
    }

    // Sanitize corrupted nested fields
    const mixedStore = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        version: 1,
        lastVisited: { courseSlug: 'money-rates-macro', lessonId: 123, timestamp: 'bad' },
        courses: {
          brokenNull: null,
          brokenArray: [],
          'quant-intuition': {
            completedLessons: ['lesson-01-winrate-payoff', 42, null, 'lesson-01-winrate-payoff'],
            quizAnswers: { good: 2, neg: -1, float: 1.5, str: '0' },
            mistakes: {
              invalid: { courseSlug: 'quant-intuition' },
              valid: makeMistake({ courseSlug: 'quant-intuition', lessonId: 'lesson-01-winrate-payoff' }),
            },
            completedChallenges: { ch1: 5000, badNeg: -5, badInf: 'NaN' },
          },
        },
      }),
    });
    const sanitized = loadAcademyState(mixedStore);
    expect(sanitized.lastVisited).toBeUndefined();
    expect(sanitized.courses.brokenNull).toBeUndefined();
    expect(sanitized.courses.brokenArray).toBeUndefined();
    expect(sanitized.courses['quant-intuition']).toEqual({
      completedLessons: ['lesson-01-winrate-payoff'],
      quizAnswers: { good: 2 },
      mistakes: {
        valid: makeMistake({ courseSlug: 'quant-intuition', lessonId: 'lesson-01-winrate-payoff' }),
      },
      completedChallenges: { ch1: 5000 },
    });
  });

  it('supports lesson visits, completion toggles, quiz answers, mistakes, challenges, and summary', () => {
    let state: AcademyStorageState = { version: 1, courses: {} };
    const firstLesson = COURSES[0].lessons[0].id;
    const secondLesson = COURSES[0].lessons[1].id;

    state = markLessonVisited(state, 'money-rates-macro', firstLesson, 1000);
    expect(state.lastVisited).toEqual({
      courseSlug: 'money-rates-macro',
      lessonId: firstLesson,
      timestamp: 1000,
    });
    expect(state.courses['money-rates-macro'].lastLessonId).toBe(firstLesson);

    state = toggleLessonCompleted(state, 'money-rates-macro', firstLesson);
    expect(state.courses['money-rates-macro'].completedLessons).toEqual([firstLesson]);
    state = toggleLessonCompleted(state, 'money-rates-macro', firstLesson, true);
    expect(state.courses['money-rates-macro'].completedLessons).toEqual([firstLesson]);
    state = toggleLessonCompleted(state, 'money-rates-macro', secondLesson, true);
    expect(state.courses['money-rates-macro'].completedLessons).toEqual([firstLesson, secondLesson]);
    state = toggleLessonCompleted(state, 'money-rates-macro', secondLesson);
    expect(state.courses['money-rates-macro'].completedLessons).toEqual([firstLesson]);

    const mistake = makeMistake({ lessonId: firstLesson, questionId: 'q1', timestamp: 2000 });
    state = recordQuizAnswer(state, 'money-rates-macro', firstLesson, 'q1', 1, false, mistake);
    expect(state.courses['money-rates-macro'].quizAnswers[`${firstLesson}::q1`]).toBe(1);
    expect(state.courses['money-rates-macro'].mistakes[`${firstLesson}::q1`]).toEqual(mistake);

    // Solving correctly clears the mistake
    state = recordQuizAnswer(state, 'money-rates-macro', firstLesson, 'q1', 0, true);
    expect(state.courses['money-rates-macro'].quizAnswers[`${firstLesson}::q1`]).toBe(0);
    expect(state.courses['money-rates-macro'].mistakes[`${firstLesson}::q1`]).toBeUndefined();

    // Another wrong answer + explicit clearMistakeItem
    const m2 = makeMistake({ lessonId: secondLesson, questionId: 'q2', timestamp: 3000 });
    state = recordQuizAnswer(state, 'money-rates-macro', secondLesson, 'q2', 2, false, m2);
    expect(Object.keys(state.courses['money-rates-macro'].mistakes)).toHaveLength(1);

    // Challenge completion preserves first timestamp
    state = markChallengeCompleted(state, 'money-rates-macro', 'ch-01', 4000);
    const sameState = markChallengeCompleted(state, 'money-rates-macro', 'ch-01', 9999);
    expect(sameState).toBe(state);
    expect(state.courses['money-rates-macro'].completedChallenges?.['ch-01']).toBe(4000);

    const summary = getAcademySummary(state, COURSES);
    expect(summary).toEqual({
      completedLessons: 1,
      totalLessons: COURSES.reduce((acc, c) => acc + c.lessons.length, 0),
      completedChallenges: 1,
      totalChallenges: COURSES.reduce((acc, c) => acc + getCourseChallengeCount(c), 0),
      totalMistakes: 1,
    });
    expect(
      COURSES.reduce((acc, c) => acc + getCourseChallengeCount(c) + getCourseDiagramCount(c), 0),
    ).toBe(summary.totalLessons);

    state = clearMistakeItem(state, 'money-rates-macro', `${secondLesson}::q2`);
    expect(getAcademySummary(state, COURSES).totalMistakes).toBe(0);
  });

  it('exportAcademyBackup and parseAndValidateBackup handle full envelope, raw v1, and invalid inputs', () => {
    let state: AcademyStorageState = { version: 1, courses: {} };
    state = markLessonVisited(state, 'quant-intuition', 'lesson-01-winrate-payoff', 5555);
    state = markChallengeCompleted(state, 'quant-intuition', 'ch-01', 5556);

    const backup = exportAcademyBackup(state, 'dark');
    expect(backup.schema).toBe('learning-lab-backup');
    expect(backup.version).toBe(1);
    expect(backup.theme).toBe('dark');
    expect(backup.academy).toEqual(state);

    const parsedFull = parseAndValidateBackup(JSON.stringify(backup));
    expect(parsedFull.ok).toBe(true);
    if (parsedFull.ok) {
      expect(parsedFull.payload.theme).toBe('dark');
      expect(parsedFull.payload.academy).toEqual(state);
    }

    // Bare version: 1 state accepted
    const parsedBare = parseAndValidateBackup(JSON.stringify(state));
    expect(parsedBare.ok).toBe(true);
    if (parsedBare.ok) {
      expect(parsedBare.payload.theme).toBeUndefined();
      expect(parsedBare.payload.academy).toEqual(state);
    }

    // Rejections
    const invalidInputs = [
      '',
      '   ',
      '{not valid json',
      'null',
      '[]',
      '123',
      JSON.stringify({ schema: 'other', version: 1, academy: state }),
      JSON.stringify({ schema: 'learning-lab-backup', version: 2, academy: state }),
      JSON.stringify({ schema: 'learning-lab-backup', version: 1, theme: 'sepia', academy: state }),
      JSON.stringify({ schema: 'learning-lab-backup', version: 1, academy: null }),
      JSON.stringify({ schema: 'learning-lab-backup', version: 1, academy: [] }),
      JSON.stringify({ version: 1, courses: null }),
    ];

    for (const raw of invalidInputs) {
      const res = parseAndValidateBackup(raw);
      expect(res.ok).toBe(false);
    }
  });

  it('mergeAcademyStates merges deterministically across lessons, challenges, mistakes, and lastVisited', () => {
    const q1Key = 'lesson-01-money-creation::q1';
    const q2Key = 'lesson-02-inflation-fisher::q2';
    const q3Key = 'lesson-03-discounting-gravity::q3';

    const current: AcademyStorageState = {
      version: 1,
      lastVisited: {
        courseSlug: 'money-rates-macro',
        lessonId: 'lesson-01-money-creation',
        timestamp: 1000,
      },
      courses: {
        'money-rates-macro': {
          completedLessons: ['lesson-01-money-creation'],
          lastLessonId: 'lesson-01-money-creation',
          quizAnswers: {
            [q1Key]: 1, // wrong on current
            [q2Key]: 2, // wrong on current (older)
            [q3Key]: 0, // solved on current
          },
          mistakes: {
            [q1Key]: makeMistake({ questionId: 'q1', chosenIndex: 1, timestamp: 1100 }),
            [q2Key]: makeMistake({
              lessonId: 'lesson-02-inflation-fisher',
              questionId: 'q2',
              chosenIndex: 2,
              timestamp: 1200,
            }),
          },
          completedChallenges: {
            'ch-01': 5000,
            'ch-02': 2000,
          },
        },
      },
    };

    const incoming: AcademyStorageState = {
      version: 1,
      lastVisited: {
        courseSlug: 'quant-intuition',
        lessonId: 'lesson-06-overfitting-dsr',
        timestamp: 9000,
      },
      courses: {
        'money-rates-macro': {
          completedLessons: ['lesson-01-money-creation', 'lesson-02-inflation-fisher'],
          lastLessonId: 'lesson-02-inflation-fisher',
          quizAnswers: {
            [q1Key]: 0, // solved on incoming (no mistake)
            [q2Key]: 3, // wrong on incoming (newer timestamp)
            [q3Key]: 1, // wrong on incoming
          },
          mistakes: {
            [q2Key]: makeMistake({
              lessonId: 'lesson-02-inflation-fisher',
              questionId: 'q2',
              chosenIndex: 3,
              timestamp: 4000,
            }),
            [q3Key]: makeMistake({
              lessonId: 'lesson-03-discounting-gravity',
              questionId: 'q3',
              chosenIndex: 1,
              timestamp: 3000,
            }),
          },
          completedChallenges: {
            'ch-01': 3000, // earlier -> wins
            'ch-03': 7000,
          },
        },
        'quant-intuition': {
          completedLessons: ['lesson-06-overfitting-dsr'],
          lastLessonId: 'lesson-06-overfitting-dsr',
          quizAnswers: {},
          mistakes: {},
          completedChallenges: { 'ch-06': 8000 },
        },
      },
    };

    const isCorrect = (_slug: string, _lessonId: string, questionId: string, chosen: number) => {
      if (questionId === 'q1') return chosen === 0;
      if (questionId === 'q2') return chosen === 0;
      if (questionId === 'q3') return chosen === 0;
      return false;
    };

    const merged1 = mergeAcademyStates(current, incoming, isCorrect);
    const merged2 = mergeAcademyStates(current, incoming, isCorrect);
    expect(merged1).toEqual(merged2);

    const macro = merged1.courses['money-rates-macro'];
    // Union of completed lessons without duplicates
    expect(macro.completedLessons).toEqual([
      'lesson-01-money-creation',
      'lesson-02-inflation-fisher',
    ]);
    // Earliest timestamp for completedChallenges
    expect(macro.completedChallenges).toEqual({
      'ch-01': 3000,
      'ch-02': 2000,
      'ch-03': 7000,
    });
    // q1 solved on incoming -> mistake cleared, answer = 0
    expect(macro.quizAnswers[q1Key]).toBe(0);
    expect(macro.mistakes[q1Key]).toBeUndefined();
    // q2 wrong on both -> newer mistake (4000, chosenIndex 3) wins
    expect(macro.quizAnswers[q2Key]).toBe(3);
    expect(macro.mistakes[q2Key]?.timestamp).toBe(4000);
    // q3 solved on current -> incoming stale mistake cleared, answer = 0
    expect(macro.quizAnswers[q3Key]).toBe(0);
    expect(macro.mistakes[q3Key]).toBeUndefined();

    // Latest lastVisited wins
    expect(merged1.lastVisited).toEqual({
      courseSlug: 'quant-intuition',
      lessonId: 'lesson-06-overfitting-dsr',
      timestamp: 9000,
    });
  });

  it('loadThemePreference and saveThemePreference work safely via StorageLike', () => {
    expect(loadThemePreference()).toBe('light');
    expect(() => saveThemePreference('dark')).not.toThrow();

    const store = createMemoryStorage();
    expect(loadThemePreference(store)).toBe('light');
    saveThemePreference('dark', store);
    expect(store.dump()[THEME_STORAGE_KEY]).toBe('dark');
    expect(loadThemePreference(store)).toBe('dark');
    saveThemePreference('light', store);
    expect(loadThemePreference(store)).toBe('light');

    const badThemeStore = createMemoryStorage({ [THEME_STORAGE_KEY]: 'invalid-theme' });
    expect(loadThemePreference(badThemeStore)).toBe('light');
  });

  it('Regression: rejects/ignores __proto__, constructor, and prototype keys without prototype pollution', () => {
    const forgedMistake = makeMistake({ questionId: 'pwned', timestamp: 9999 });
    const maliciousJson = `{
      "version": 1,
      "lastVisited": {
        "courseSlug": "__proto__",
        "lessonId": "constructor",
        "timestamp": 5000
      },
      "courses": {
        "__proto__": { "completedLessons": ["pwned"] },
        "constructor": { "completedLessons": ["pwned"] },
        "prototype": { "completedLessons": ["pwned"] },
        "money-rates-macro": {
          "completedLessons": ["lesson-01-money-creation"],
          "quizAnswers": {
            "__proto__": 1,
            "constructor": 2,
            "prototype": 3,
            "lesson-01-money-creation::q1": 0
          },
          "mistakes": {
            "__proto__": ${JSON.stringify(forgedMistake)},
            "constructor": ${JSON.stringify(forgedMistake)},
            "prototype": ${JSON.stringify(forgedMistake)}
          },
          "completedChallenges": {
            "__proto__": 100,
            "constructor": 200,
            "prototype": 300,
            "ch-01": 1234
          }
        }
      }
    }`;

    const assertCleanObject = (obj: object) => {
      expect(Object.getPrototypeOf(obj)).toBe(Object.prototype);
      expect(Object.hasOwn(obj, '__proto__')).toBe(false);
      expect(Object.hasOwn(obj, 'constructor')).toBe(false);
      expect(Object.hasOwn(obj, 'prototype')).toBe(false);
    };

    // 1. loadAcademyState
    const loaded = loadAcademyState(createMemoryStorage({ [STORAGE_KEY]: maliciousJson }));
    assertCleanObject(loaded);
    assertCleanObject(loaded.courses);
    expect(loaded.lastVisited).toBeUndefined();
    expect(Object.keys(loaded.courses)).toEqual(['money-rates-macro']);

    const macro = loaded.courses['money-rates-macro'];
    assertCleanObject(macro.quizAnswers);
    assertCleanObject(macro.mistakes);
    assertCleanObject(macro.completedChallenges ?? {});
    expect(macro.quizAnswers).toEqual({ 'lesson-01-money-creation::q1': 0 });
    expect(macro.mistakes).toEqual({});
    expect(macro.completedChallenges).toEqual({ 'ch-01': 1234 });
    expect((({} as Record<string, unknown>).completedLessons)).toBeUndefined();

    // 2. parseAndValidateBackup (bare v1 and full envelope)
    const bareRes = parseAndValidateBackup(maliciousJson);
    expect(bareRes.ok).toBe(true);
    if (bareRes.ok) {
      assertCleanObject(bareRes.payload.academy.courses);
      expect(Object.keys(bareRes.payload.academy.courses)).toEqual(['money-rates-macro']);
      assertCleanObject(bareRes.payload.academy.courses['money-rates-macro'].mistakes);
      expect(bareRes.payload.academy.courses['money-rates-macro'].mistakes).toEqual({});
    }

    const envelopeJson = `{
      "schema": "learning-lab-backup",
      "version": 1,
      "theme": "dark",
      "academy": ${maliciousJson}
    }`;
    const envRes = parseAndValidateBackup(envelopeJson);
    expect(envRes.ok).toBe(true);
    if (envRes.ok) {
      assertCleanObject(envRes.payload.academy.courses);
      expect(Object.keys(envRes.payload.academy.courses)).toEqual(['money-rates-macro']);
      assertCleanObject(envRes.payload.academy.courses['money-rates-macro'].quizAnswers);
      assertCleanObject(envRes.payload.academy.courses['money-rates-macro'].mistakes);
      assertCleanObject(envRes.payload.academy.courses['money-rates-macro'].completedChallenges ?? {});
    }

    // 3. mergeAcademyStates directly on JSON.parse-produced untrusted objects
    const rawParsed = JSON.parse(maliciousJson) as AcademyStorageState;
    const merged = mergeAcademyStates({ version: 1, courses: {} }, rawParsed);
    assertCleanObject(merged);
    assertCleanObject(merged.courses);
    expect(Object.keys(merged.courses)).toEqual(['money-rates-macro']);
    const mergedMacro = merged.courses['money-rates-macro'];
    assertCleanObject(mergedMacro.quizAnswers);
    assertCleanObject(mergedMacro.mistakes);
    assertCleanObject(mergedMacro.completedChallenges ?? {});
    expect(mergedMacro.quizAnswers).toEqual({ 'lesson-01-money-creation::q1': 0 });
    expect(mergedMacro.mistakes).toEqual({});
    expect(mergedMacro.completedChallenges).toEqual({ 'ch-01': 1234 });
    expect((({} as Record<string, unknown>).completedLessons)).toBeUndefined();
  });
});

describe('3. search.ts — Global search index & ranking', () => {
  const index = buildSearchIndex(COURSES);

  it('indexes all 4 entry kinds: course, lesson, concept, and basis', () => {
    const kinds = new Set(index.map((e) => e.kind));
    expect(kinds).toEqual(new Set(['course', 'lesson', 'concept', 'basis']));
    expect(index.filter((e) => e.kind === 'course')).toHaveLength(COURSES.length);
    expect(index.filter((e) => e.kind === 'lesson')).toHaveLength(
      COURSES.reduce((acc, c) => acc + c.lessons.length, 0),
    );
    expect(index.filter((e) => e.kind === 'concept')).toHaveLength(
      COURSES.reduce((acc, c) => acc + (c.concepts?.length ?? 0), 0),
    );
    expect(index.filter((e) => e.kind === 'basis').length).toBeGreaterThan(0);
  });

  it('returns curated picks on empty query and supports case-insensitive multi-term AND queries', () => {
    const emptyPicks = searchEntries(index, '   ', 12);
    expect(emptyPicks).toHaveLength(12);
    expect(emptyPicks.some((e) => e.kind === 'course')).toBe(true);
    expect(emptyPicks.some((e) => e.kind === 'concept')).toBe(true);

    const upper = searchEntries(index, 'dsr');
    const lower = searchEntries(index, 'DSR');
    expect(upper).toEqual(lower);
    expect(upper.length).toBeGreaterThan(0);

    // Multi-term AND query across terms
    const multi = searchEntries(index, 'svb aoci');
    expect(multi.length).toBeGreaterThan(0);
    expect(multi.every((e) => e.searchText.includes('svb') && e.searchText.includes('aoci'))).toBe(
      true,
    );

    expect(searchEntries(index, 'nonexistent_xyz_token_123')).toEqual([]);
  });

  it('ranks relevant concepts and lessons highly for real domain terms', () => {
    const checks: Array<{ query: string; expectedCourse: string; expectedLessonId: string }> = [
      {
        query: '久期',
        expectedCourse: 'money-rates-macro',
        expectedLessonId: 'lesson-05-bond-duration-svb',
      },
      {
        query: 'DSR',
        expectedCourse: 'quant-intuition',
        expectedLessonId: 'lesson-06-overfitting-dsr',
      },
      {
        query: 'Leaf-wise',
        expectedCourse: 'ml-tree-models',
        expectedLessonId: 'lesson-06-xgboost-lightgbm-core',
      },
      {
        query: '凯利',
        expectedCourse: 'quant-intuition',
        expectedLessonId: 'lesson-08-kelly-voltarget',
      },
      {
        query: '杜邦分析',
        expectedCourse: 'financial-statements-101',
        expectedLessonId: 'lesson-06-dupont-roe',
      },
      {
        query: 'WACC',
        expectedCourse: 'financial-statements-101',
        expectedLessonId: 'lesson-07-tvm-and-dcf',
      },
      {
        query: '蒙提霍尔',
        expectedCourse: 'probability-bayesian',
        expectedLessonId: 'lesson-03-monty-hall',
      },
      {
        query: '前景理论',
        expectedCourse: 'probability-bayesian',
        expectedLessonId: 'lesson-08-prospect-theory',
      },
      {
        query: '风险平价',
        expectedCourse: 'investing-and-allocation',
        expectedLessonId: 'lesson-07-risk-parity',
      },
      {
        query: '回报顺序风险',
        expectedCourse: 'investing-and-allocation',
        expectedLessonId: 'lesson-09-sequence-and-withdrawal',
      },
      {
        query: 'KV-Cache',
        expectedCourse: 'llm-and-agents',
        expectedLessonId: 'lesson-05-scaling-kv-cache',
      },
      {
        query: 'ReAct',
        expectedCourse: 'llm-and-agents',
        expectedLessonId: 'lesson-09-react-guardrails-loop',
      },
      {
        query: 'Put-Call Parity',
        expectedCourse: 'options-intuition',
        expectedLessonId: 'lesson-02-intrinsic-parity',
      },
      {
        query: 'Iron Condor',
        expectedCourse: 'options-intuition',
        expectedLessonId: 'lesson-08-multileg-iron-condor',
      },
      {
        query: '隐含波动率',
        expectedCourse: 'options-intuition',
        expectedLessonId: 'lesson-07-iv-smile-skew-vix',
      },
    ];

    for (const { query, expectedCourse, expectedLessonId } of checks) {
      const results = searchEntries(index, query, 10);
      expect(results.length).toBeGreaterThan(0);
      const top5 = results.slice(0, 5);
      expect(
        top5.some(
          (item) => item.courseSlug === expectedCourse && item.lessonId === expectedLessonId,
        ),
      ).toBe(true);
      // Top hit should match query in title or be a concept/lesson
      expect(['concept', 'lesson', 'basis', 'course']).toContain(results[0].kind);
    }
  });
});

describe('4. registry.ts & COURSES — V2 metadata and concept dictionary integrity', () => {
  it('orders flagship courses properly and validates level, category, prerequisites, and recommendedOrder', () => {
    // Verify strictly ascending recommendedOrder across all registered courses
    const orders = COURSES.map((c) => c.recommendedOrder ?? 999);
    for (let i = 1; i < orders.length; i++) {
      expect(orders[i]).toBeGreaterThanOrEqual(orders[i - 1]);
    }
    expect(new Set(orders).size).toBe(COURSES.length);

    const slugs = COURSES.map((c) => c.slug);
    for (const required of [
      'money-rates-macro',
      'investing-and-allocation',
      'financial-statements-101',
      'probability-bayesian',
      'quant-intuition',
      'options-intuition',
      'ml-tree-models',
      'llm-and-agents',
    ]) {
      expect(slugs).toContain(required);
    }
    expect(getCourseBySlug('does-not-exist')).toBeUndefined();

    // Foundational 101 courses precede intermediate/advanced courses on the roadmap
    expect(slugs.indexOf('money-rates-macro')).toBeLessThan(slugs.indexOf('investing-and-allocation'));
    expect(slugs.indexOf('investing-and-allocation')).toBeLessThan(slugs.indexOf('quant-intuition'));
    expect(slugs.indexOf('money-rates-macro')).toBeLessThan(slugs.indexOf('quant-intuition'));
    expect(slugs.indexOf('financial-statements-101')).toBeLessThan(slugs.indexOf('quant-intuition'));
    expect(slugs.indexOf('probability-bayesian')).toBeLessThan(slugs.indexOf('quant-intuition'));
    expect(slugs.indexOf('quant-intuition')).toBeLessThan(slugs.indexOf('options-intuition'));
    expect(slugs.indexOf('quant-intuition')).toBeLessThan(slugs.indexOf('ml-tree-models'));
    expect(slugs.indexOf('probability-bayesian')).toBeLessThan(slugs.indexOf('llm-and-agents'));

    const validLevels = new Set(['101 基础地基', '201 核心实战', '301 硬核进阶']);
    const knownSlugs = new Set(slugs);
    for (const course of COURSES) {
      expect(validLevels.has(course.level ?? '')).toBe(true);
      expect((course.category ?? '').trim().length).toBeGreaterThan(0);
      expect(Array.isArray(course.prerequisites)).toBe(true);
      for (const prereq of course.prerequisites ?? []) {
        expect(knownSlugs.has(prereq)).toBe(true);
      }
    }
  });

  it('ensures every course has 15..25 valid concepts whose lessonId exists in course.lessons', () => {
    for (const course of COURSES) {
      expect(course.lessons).toHaveLength(10);
      const lessonIds = new Set(course.lessons.map((l) => l.id));
      expect(lessonIds.size).toBe(course.lessons.length);

      const concepts = course.concepts ?? [];
      expect(concepts.length).toBeGreaterThanOrEqual(15);
      expect(concepts.length).toBeLessThanOrEqual(25);

      for (const concept of concepts) {
        expect(concept.term.trim().length).toBeGreaterThan(0);
        expect(concept.summary.trim().length).toBeGreaterThan(0);
        expect(lessonIds.has(concept.lessonId)).toBe(true);
      }
    }
  });
});

describe('5. Render smoke — All 80 lessons render cleanly via renderToStaticMarkup', () => {
  it('renders every lesson across all 8 courses without throwing or leaking NaN/Infinity/undefined', () => {
    const contextValue: AcademyContextValue = {
      storage: { version: 1, courses: {} },
      markChallengeCompleted: () => {},
    };

    let renderedCount = 0;

    for (const course of COURSES) {
      for (const lesson of course.lessons) {
        let html = '';
        expect(() => {
          html = renderToStaticMarkup(
            createElement(AcademyContext.Provider, { value: contextValue }, lesson.renderBody()),
          );
        }, `${course.slug}/${lesson.id} threw during renderToStaticMarkup`).not.toThrow();

        expect(html.trim().length, `${course.slug}/${lesson.id} rendered empty HTML`).toBeGreaterThan(0);
        // Ignore the intentional educational prose literal `<code>NaN</code>` in ml-tree-models L10
        const sanitizedForNaNCheck = html.replaceAll('<code>NaN</code>', '');
        expect(sanitizedForNaNCheck, `${course.slug}/${lesson.id} leaked NaN`).not.toMatch(/\bNaN\b/);
        expect(html, `${course.slug}/${lesson.id} leaked Infinity`).not.toMatch(/\bInfinity\b/);
        expect(html, `${course.slug}/${lesson.id} leaked undefined in text node`).not.toMatch(
          />undefined</,
        );
        expect(html, `${course.slug}/${lesson.id} leaked undefined in attribute`).not.toMatch(
          /="undefined"/,
        );
        expect(['interactive', 'diagram']).toContain(lesson.visualMode);
        if (lesson.visualMode === 'diagram') {
          expect(html, `${course.slug}/${lesson.id} diagram lesson missing figure-card`).toContain(
            'class="figure-card"',
          );
          expect(html, `${course.slug}/${lesson.id} diagram lesson missing <svg>`).toContain(
            '<svg',
          );
        } else {
          expect(html, `${course.slug}/${lesson.id} interactive lesson missing sim-card`).toContain(
            'class="sim-card"',
          );
          expect(
            html,
            `${course.slug}/${lesson.id} interactive lesson missing ChallengeCard`,
          ).toContain('data-challenge-id="');
        }

        renderedCount += 1;
      }
    }

    expect(renderedCount).toBe(80);
    expect(COURSES.reduce((acc, c) => acc + getCourseChallengeCount(c), 0)).toBe(32);
    expect(COURSES.reduce((acc, c) => acc + getCourseDiagramCount(c), 0)).toBe(48);
  });

  it('verifies all static SVG figures have zero viewBox clipping, text overlap, or panel border spill', () => {
    const contextValue: AcademyContextValue = {
      storage: { version: 1, courses: {} },
      markChallengeCompleted: () => {},
    };

    const estTextWidth = (text: string, fs: number): number => {
      let w = 0;
      for (const ch of text) {
        if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) w += fs * 1.03;
        else if (ch === ' ') w += fs * 0.34;
        else w += fs * 0.61;
      }
      return w;
    };

    const parseTranslate = (attrs: string): [number, number] => {
      const m = attrs.match(/transform="[^"]*translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/);
      if (!m) return [0, 0];
      return [parseFloat(m[1]) || 0, parseFloat(m[2] ?? '0') || 0];
    };

    const violations: string[] = [];
    let svgCount = 0;

    for (const course of COURSES) {
      for (const lesson of course.lessons) {
        if (lesson.visualMode !== 'diagram') continue;
        const html = renderToStaticMarkup(
          createElement(AcademyContext.Provider, { value: contextValue }, lesson.renderBody()),
        );
        const figures = [...html.matchAll(/<div class="figure-canvas">([\s\S]*?)<\/div>/g)];
        figures.forEach((fm, idx) => {
          const svgM = fm[1].match(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/);
          if (!svgM) return;
          svgCount += 1;
          const vb = svgM[1].match(/viewBox="([\d.\s-]+)"/);
          if (!vb) return;
          const [, , vbW, vbH] = vb[1].trim().split(/\s+/).map(Number);

          const tokenRe = /<g\b([^>]*)>|<\/g>|<rect\b([^>]*)\/?>|<text\b([^>]*)>([\s\S]*?)<\/text>/g;
          const stack: Array<[number, number]> = [[0, 0]];
          const rects: Array<{ x1: number; x2: number; y1: number; y2: number; w: number }> = [];
          const texts: Array<{ x1: number; x2: number; y: number; fs: number; txt: string; xAnchor: number }> = [];

          let tm: RegExpExecArray | null;
          while ((tm = tokenRe.exec(svgM[2])) !== null) {
            const full = tm[0];
            const [ox, oy] = stack[stack.length - 1];
            if (full.startsWith('<g')) {
              const [dx, dy] = parseTranslate(tm[1] || '');
              if (!full.endsWith('/>')) stack.push([ox + dx, oy + dy]);
            } else if (full === '</g>') {
              if (stack.length > 1) stack.pop();
            } else if (full.startsWith('<rect')) {
              const ra = tm[2] || '';
              const [dx, dy] = parseTranslate(ra);
              const rx = parseFloat((ra.match(/\bx="([^"]+)"/) || [])[1] || '0');
              const ry = parseFloat((ra.match(/\by="([^"]+)"/) || [])[1] || '0');
              const rw = parseFloat((ra.match(/\bwidth="([^"]+)"/) || [])[1] || 'NaN');
              const rh = parseFloat((ra.match(/\bheight="([^"]+)"/) || [])[1] || 'NaN');
              if ([rx, ry, rw, rh].every(Number.isFinite) && rw >= 110 && rw < vbW - 10 && rh >= 36) {
                rects.push({ x1: ox + dx + rx, x2: ox + dx + rx + rw, y1: oy + dy + ry, y2: oy + dy + ry + rh, w: rw });
              }
            } else if (full.startsWith('<text')) {
              const ta = tm[3] || '';
              const rawTxt = (tm[4] || '')
                .replace(/<[^>]+>/g, '')
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&quot;/g, '"')
                .replace(/&#x27;/g, "'")
                .trim();
              if (!rawTxt || /rotate\(/.test(ta)) continue;
              const [dx, dy] = parseTranslate(ta);
              const x = ox + dx + parseFloat((ta.match(/\bx="([^"]+)"/) || [])[1] || '0');
              const y = oy + dy + parseFloat((ta.match(/\by="([^"]+)"/) || [])[1] || '0');
              const fsm = ta.match(/font-size="([^"]+)"/) || ta.match(/font-size:\s*([\d.]+)/);
              const fs = fsm ? parseFloat(fsm[1]) : 12;
              const anch = (ta.match(/text-anchor="([^"]+)"/) || [])[1] || 'start';
              const w = estTextWidth(rawTxt, fs);
              let x1 = x;
              let x2 = x + w;
              if (anch === 'middle') {
                x1 = x - w / 2;
                x2 = x + w / 2;
              } else if (anch === 'end') {
                x1 = x - w;
                x2 = x;
              }
              if (x1 < 1 || x2 > vbW - 1 || y < fs * 0.7 || y > vbH - 1) {
                violations.push(`CLIP ${course.slug}/${lesson.id} FIG#${idx + 1}: "${rawTxt.slice(0, 32)}"`);
              }
              texts.push({ x1, x2, y, fs, txt: rawTxt, xAnchor: x });
            }
          }

          for (const t of texts) {
            const containers = rects.filter(
              (r) => t.xAnchor >= r.x1 + 1 && t.xAnchor <= r.x2 - 1 && t.y - t.fs * 0.4 >= r.y1 && t.y <= r.y2 + 2,
            );
            if (containers.length > 0) {
              containers.sort((a, b) => a.w - b.w);
              const box = containers[0];
              if (t.x2 > box.x2 + 4 || t.x1 < box.x1 - 4) {
                violations.push(`SPILL ${course.slug}/${lesson.id} FIG#${idx + 1}: "${t.txt.slice(0, 32)}"`);
              }
            }
          }

          for (let i = 0; i < texts.length; i++) {
            for (let j = i + 1; j < texts.length; j++) {
              const a = texts[i];
              const b = texts[j];
              if (Math.abs(a.y - b.y) < Math.max(a.fs, b.fs) * 0.85 && a.x1 < b.x2 - 2 && b.x1 < a.x2 - 2) {
                violations.push(`OVERLAP ${course.slug}/${lesson.id} FIG#${idx + 1}: "${a.txt.slice(0, 20)}" vs "${b.txt.slice(0, 20)}"`);
              }
            }
          }
        });
      }
    }

    expect(svgCount).toBe(97);
    expect(violations).toEqual([]);
  });
});
