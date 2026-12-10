import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COURSES, getCourseBySlug } from './courses/registry';
import { AcademyContext } from './shell/AcademyContext';
import { CourseLayout } from './shell/CourseLayout';
import { HomePage } from './shell/HomePage';
import { MistakesRoomPage } from './shell/MistakesRoomPage';
import { SearchModal } from './shell/SearchModal';
import { buildHashRoute, parseHashRoute, type AppRoute } from './shell/router';
import {
  clearMistakeItem,
  getCourseProgress,
  loadAcademyState,
  loadThemePreference,
  markChallengeCompleted,
  markLessonVisited,
  mergeAcademyStates,
  recordQuizAnswer,
  saveAcademyState,
  saveThemePreference,
  subscribeAcademyStorage,
  toggleLessonCompleted,
} from './shell/storage';
import type {
  AcademyBackupPayload,
  AcademyStorageState,
  QuizQuestion,
  ThemeMode,
} from './shell/types';

function readInitialHash(): string {
  return typeof window !== 'undefined' ? window.location.hash : '';
}

export function App() {
  const [storage, setStorage] = useState<AcademyStorageState>(() => loadAcademyState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(readInitialHash()));
  const [searchOpen, setSearchOpen] = useState(false);

  const prevViewRef = useRef<AppRoute['view']>(route.view);

  useEffect(() => {
    saveAcademyState(storage);
  }, [storage]);

  useEffect(() => {
    return subscribeAcademyStorage(() => {
      setStorage(loadAcademyState());
    });
  }, []);

  useEffect(() => {
    saveThemePreference(theme);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', theme === 'dark' ? '#121418' : '#faf8f4');
      }
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (prevViewRef.current !== route.view) {
      prevViewRef.current = route.view;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, [route.view]);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    const nextHash = buildHashRoute(nextRoute);
    if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateHome = useCallback(() => {
    navigateTo({ view: 'home' });
  }, [navigateTo]);

  const openMistakes = useCallback(
    (courseSlug?: string) => {
      navigateTo(courseSlug ? { view: 'mistakes', courseSlug } : { view: 'mistakes' });
    },
    [navigateTo]
  );

  const openCourse = useCallback(
    (courseSlug: string, lessonId?: string) => {
      const course = getCourseBySlug(courseSlug);
      if (!course) {
        navigateTo({ view: 'home' });
        return;
      }
      const targetLesson =
        lessonId && course.lessons.some((l) => l.id === lessonId)
          ? lessonId
          : course.lessons[0]?.id ?? '';
      navigateTo({ view: 'course', courseSlug, lessonId: targetLesson });
      if (targetLesson) {
        setStorage((prev) => markLessonVisited(prev, courseSlug, targetLesson));
      }
    },
    [navigateTo]
  );

  const handleMarkChallengeCompleted = useCallback((courseSlug: string, challengeId: string) => {
    setStorage((prev) => markChallengeCompleted(prev, courseSlug, challengeId));
  }, []);

  const handleAnswerQuizForCourse = useCallback(
    (courseSlug: string, lessonId: string, question: QuizQuestion, chosenIndex: number) => {
      const course = getCourseBySlug(courseSlug);
      const lesson = course?.lessons.find((l) => l.id === lessonId);
      const isCorrect = chosenIndex === question.correctIndex;
      setStorage((prev) =>
        recordQuizAnswer(
          prev,
          courseSlug,
          lessonId,
          question.id,
          chosenIndex,
          isCorrect,
          !isCorrect && lesson
            ? {
                courseSlug,
                lessonId,
                lessonNumber: lesson.number,
                lessonTitle: lesson.shortTitle,
                questionId: question.id,
                prompt: question.prompt,
                chosenIndex,
                chosenText: question.options[chosenIndex],
                correctIndex: question.correctIndex,
                correctText: question.options[question.correctIndex],
                explanation: question.intuitionExplanation,
                timestamp: Date.now(),
              }
            : undefined
        )
      );
    },
    []
  );

  const handleClearMistakeForCourse = useCallback((courseSlug: string, key: string) => {
    setStorage((prev) => clearMistakeItem(prev, courseSlug, key));
  }, []);

  const handleImportBackup = useCallback(
    (payload: AcademyBackupPayload, mode: 'merge' | 'overwrite') => {
      const isCorrectAnswer = (
        courseSlug: string,
        lessonId: string,
        questionId: string,
        chosenIndex: number
      ): boolean => {
        const course = getCourseBySlug(courseSlug);
        const lesson = course?.lessons.find((l) => l.id === lessonId);
        const q = lesson?.quizzes.find((item) => item.id === questionId);
        return q ? q.correctIndex === chosenIndex : false;
      };

      if (mode === 'merge') {
        setStorage((prev) => mergeAcademyStates(prev, payload.academy, isCorrectAnswer));
      } else {
        setStorage(payload.academy);
      }

      if (payload.theme === 'light' || payload.theme === 'dark') {
        setTheme(payload.theme);
      }
    },
    []
  );

  const activeCourse =
    route.view === 'course' ? getCourseBySlug(route.courseSlug) : undefined;

  const activeLessonId = useMemo(() => {
    if (!activeCourse || route.view !== 'course') return '';
    if (route.lessonId && activeCourse.lessons.some((l) => l.id === route.lessonId)) {
      return route.lessonId;
    }
    const prog = getCourseProgress(storage, activeCourse.slug);
    if (prog.lastLessonId && activeCourse.lessons.some((l) => l.id === prog.lastLessonId)) {
      return prog.lastLessonId;
    }
    return activeCourse.lessons[0]?.id ?? '';
  }, [activeCourse, route, storage]);

  useEffect(() => {
    if (!activeCourse || !activeLessonId) return;
    setStorage((prev) => {
      const prog = getCourseProgress(prev, activeCourse.slug);
      if (
        prev.lastVisited?.courseSlug === activeCourse.slug &&
        prev.lastVisited?.lessonId === activeLessonId &&
        prog.lastLessonId === activeLessonId
      ) {
        return prev;
      }
      return markLessonVisited(prev, activeCourse.slug, activeLessonId);
    });
  }, [activeCourse?.slug, activeLessonId]);

  const academyCtxValue = useMemo(
    () => ({
      storage,
      markChallengeCompleted: handleMarkChallengeCompleted,
    }),
    [storage, handleMarkChallengeCompleted]
  );

  let mainContent = null;

  if (route.view === 'mistakes') {
    mainContent = (
      <MistakesRoomPage
        courses={COURSES}
        storage={storage}
        filterCourseSlug={route.courseSlug}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onSelectFilter={(slug) => openMistakes(slug)}
        onBackHome={navigateHome}
        onJumpToLesson={(slug, lId) => openCourse(slug, lId)}
        onAnswerQuiz={handleAnswerQuizForCourse}
        onClearMistake={handleClearMistakeForCourse}
      />
    );
  } else if (route.view === 'course' && activeCourse && activeLessonId) {
    const courseProgress = getCourseProgress(storage, activeCourse.slug);
    mainContent = (
      <CourseLayout
        course={activeCourse}
        lessonId={activeLessonId}
        progress={courseProgress}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMistakesRoom={(slug) => openMistakes(slug)}
        onBackHome={navigateHome}
        onSelectLesson={(lessonId) => openCourse(activeCourse.slug, lessonId)}
        onToggleComplete={(lessonId) =>
          setStorage((prev) => toggleLessonCompleted(prev, activeCourse.slug, lessonId))
        }
        onAnswerQuiz={(lessonId, q, chosenIndex) =>
          handleAnswerQuizForCourse(activeCourse.slug, lessonId, q, chosenIndex)
        }
        onClearMistake={(key) => handleClearMistakeForCourse(activeCourse.slug, key)}
      />
    );
  } else {
    mainContent = (
      <HomePage
        courses={COURSES}
        storage={storage}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMistakes={(slug) => openMistakes(slug)}
        onOpenCourse={openCourse}
        onImportBackup={handleImportBackup}
      />
    );
  }

  return (
    <AcademyContext.Provider value={academyCtxValue}>
      {mainContent}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onToggle={() => setSearchOpen((v) => !v)}
        courses={COURSES}
        onNavigate={(courseSlug, lessonId) => openCourse(courseSlug, lessonId)}
      />
    </AcademyContext.Provider>
  );
}

export default App;
