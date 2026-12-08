import { useCallback, useEffect, useState } from 'react';
import { COURSES, getCourseBySlug } from './courses/registry';
import { HomePage } from './shell/HomePage';
import { CourseLayout } from './shell/CourseLayout';
import {
  clearMistakeItem,
  getCourseProgress,
  loadAcademyState,
  markLessonVisited,
  recordQuizAnswer,
  saveAcademyState,
  toggleLessonCompleted,
} from './shell/storage';
import type { AcademyStorageState, QuizQuestion } from './shell/types';

interface RouteState {
  courseSlug: string | null;
  lessonId: string | null;
}

function parseHashRoute(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { courseSlug: null, lessonId: null };
  const parts = hash.split('/').filter(Boolean);
  if (parts[0] === 'course' && parts[1]) {
    return {
      courseSlug: decodeURIComponent(parts[1]),
      lessonId: parts[2] ? decodeURIComponent(parts[2]) : null,
    };
  }
  return { courseSlug: null, lessonId: null };
}

export function App() {
  const [storage, setStorage] = useState<AcademyStorageState>(() => loadAcademyState());
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());

  useEffect(() => {
    saveAcademyState(storage);
  }, [storage]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHome = useCallback(() => {
    window.location.hash = '';
    setRoute({ courseSlug: null, lessonId: null });
  }, []);

  const openCourse = useCallback((courseSlug: string, lessonId?: string) => {
    const course = getCourseBySlug(courseSlug);
    if (!course) return;
    const targetLesson = lessonId ?? course.lessons[0]?.id ?? '';
    window.location.hash = `#/course/${encodeURIComponent(courseSlug)}/${encodeURIComponent(targetLesson)}`;
    setRoute({ courseSlug, lessonId: targetLesson });
    setStorage((prev) => markLessonVisited(prev, courseSlug, targetLesson));
  }, []);

  const activeCourse = route.courseSlug ? getCourseBySlug(route.courseSlug) : undefined;

  if (!activeCourse) {
    return <HomePage courses={COURSES} storage={storage} onOpenCourse={openCourse} />;
  }

  const activeLessonId =
    route.lessonId && activeCourse.lessons.some((l) => l.id === route.lessonId)
      ? route.lessonId
      : activeCourse.lessons[0].id;

  const courseProgress = getCourseProgress(storage, activeCourse.slug);

  const handleSelectLesson = (lessonId: string) => {
    window.location.hash = `#/course/${encodeURIComponent(activeCourse.slug)}/${encodeURIComponent(lessonId)}`;
    setRoute({ courseSlug: activeCourse.slug, lessonId });
    setStorage((prev) => markLessonVisited(prev, activeCourse.slug, lessonId));
  };

  const handleToggleComplete = (lessonId: string) => {
    setStorage((prev) => toggleLessonCompleted(prev, activeCourse.slug, lessonId));
  };

  const handleAnswerQuiz = (lessonId: string, question: QuizQuestion, chosenIndex: number) => {
    const lesson = activeCourse.lessons.find((l) => l.id === lessonId);
    const isCorrect = chosenIndex === question.correctIndex;
    setStorage((prev) =>
      recordQuizAnswer(
        prev,
        activeCourse.slug,
        lessonId,
        question.id,
        chosenIndex,
        isCorrect,
        !isCorrect && lesson
          ? {
              courseSlug: activeCourse.slug,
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
  };

  const handleClearMistake = (key: string) => {
    setStorage((prev) => clearMistakeItem(prev, activeCourse.slug, key));
  };

  return (
    <CourseLayout
      course={activeCourse}
      lessonId={activeLessonId}
      progress={courseProgress}
      onBackHome={navigateHome}
      onSelectLesson={handleSelectLesson}
      onToggleComplete={handleToggleComplete}
      onAnswerQuiz={handleAnswerQuiz}
      onClearMistake={handleClearMistake}
    />
  );
}

export default App;
