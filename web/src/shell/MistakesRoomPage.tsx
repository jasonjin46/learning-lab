import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  Moon,
  NotebookPen,
  Search,
  Sun,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  AcademyStorageState,
  CourseDefinition,
  QuizQuestion,
  ThemeMode,
  WrongAnswerRecord,
} from './types';
import { getCourseProgress } from './storage';

interface MistakesRoomPageProps {
  courses: CourseDefinition[];
  storage: AcademyStorageState;
  filterCourseSlug?: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onSelectFilter: (courseSlug?: string) => void;
  onBackHome: () => void;
  onJumpToLesson: (courseSlug: string, lessonId: string) => void;
  onAnswerQuiz: (
    courseSlug: string,
    lessonId: string,
    question: QuizQuestion,
    chosenIndex: number
  ) => void;
  onClearMistake: (courseSlug: string, mistakeKey: string) => void;
}

interface MistakeEntryItem {
  fullKey: string;
  mistakeKey: string;
  courseSlug: string;
  courseTitle: string;
  record: WrongAnswerRecord;
  question?: QuizQuestion;
}

interface RecentlySolvedItem {
  record: WrongAnswerRecord;
  question: QuizQuestion;
  chosenIndex: number;
  courseTitle: string;
  mistakeKey: string;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function MistakesRoomPage({
  courses,
  storage,
  filterCourseSlug,
  theme,
  onToggleTheme,
  onOpenSearch,
  onSelectFilter,
  onBackHome,
  onJumpToLesson,
  onAnswerQuiz,
  onClearMistake,
}: MistakesRoomPageProps) {
  const [recentlySolved, setRecentlySolved] = useState<Record<string, RecentlySolvedItem>>({});
  const [reattemptedWrong, setReattemptedWrong] = useState<Record<string, number>>({});

  const validFilterSlug =
    filterCourseSlug && courses.some((c) => c.slug === filterCourseSlug)
      ? filterCourseSlug
      : undefined;

  const courseLookup = useMemo(() => {
    const map = new Map<string, CourseDefinition>();
    for (const c of courses) map.set(c.slug, c);
    return map;
  }, [courses]);

  const countByCourse = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;
    for (const c of courses) {
      const prog = getCourseProgress(storage, c.slug);
      const cnt = Object.keys(prog.mistakes).length;
      counts[c.slug] = cnt;
      total += cnt;
    }
    return { counts, total };
  }, [courses, storage]);

  const activeMistakes = useMemo<MistakeEntryItem[]>(() => {
    const items: MistakeEntryItem[] = [];
    const targetCourses = validFilterSlug
      ? courses.filter((c) => c.slug === validFilterSlug)
      : courses;

    for (const course of targetCourses) {
      const prog = getCourseProgress(storage, course.slug);
      for (const [mistakeKey, record] of Object.entries(prog.mistakes)) {
        const lesson = course.lessons.find((l) => l.id === record.lessonId);
        const question = lesson?.quizzes.find((q) => q.id === record.questionId);
        items.push({
          fullKey: `${course.slug}::${mistakeKey}`,
          mistakeKey,
          courseSlug: course.slug,
          courseTitle: course.title,
          record,
          question,
        });
      }
    }

    items.sort((a, b) => b.record.timestamp - a.record.timestamp);
    return items;
  }, [courses, storage, validFilterSlug]);

  const visibleSolvedItems = useMemo(() => {
    return Object.entries(recentlySolved).filter(([, item]) => {
      if (validFilterSlug && item.record.courseSlug !== validFilterSlug) return false;
      // Only keep displaying in-place if not re-added to active mistakes
      const prog = getCourseProgress(storage, item.record.courseSlug);
      return !prog.mistakes[item.mistakeKey];
    });
  }, [recentlySolved, validFilterSlug, storage]);

  const handleOptionClick = (entry: MistakeEntryItem, chosenIndex: number) => {
    const { question, record, fullKey, mistakeKey, courseSlug, courseTitle } = entry;
    if (!question) return;

    if (chosenIndex === question.correctIndex) {
      setRecentlySolved((prev) => ({
        ...prev,
        [fullKey]: {
          record,
          question,
          chosenIndex,
          courseTitle,
          mistakeKey,
        },
      }));
      setReattemptedWrong((prev) => {
        const next = { ...prev };
        delete next[fullKey];
        return next;
      });
      onAnswerQuiz(courseSlug, record.lessonId, question, chosenIndex);
    } else {
      setReattemptedWrong((prev) => ({
        ...prev,
        [fullKey]: chosenIndex,
      }));
      onAnswerQuiz(courseSlug, record.lessonId, question, chosenIndex);
    }
  };

  const dismissSolvedCard = (fullKey: string) => {
    setRecentlySolved((prev) => {
      const next = { ...prev };
      delete next[fullKey];
      return next;
    });
  };

  return (
    <div className="home-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onBackHome}>
              <ArrowLeft size={15} />
              <span>返回书架</span>
            </button>
            <div className="topbar-page-title">
              <NotebookPen size={17} color="var(--accent-warning)" />
              <span>错题重刷室</span>
              <span className="badge badge-warn mono">{countByCourse.total}</span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={onOpenSearch}
              aria-label="搜索课程与概念 (Cmd+K)"
              title="搜索课程与概念 (⌘K / Ctrl+K)"
            >
              <Search size={15} />
              <span className="btn-label-text">搜索</span>
              <kbd className="topbar-kbd">⌘K</kbd>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切换到温暖纸张浅色主题' : '切换到深空墨纸暗色主题'}
              title={theme === 'dark' ? '切换浅色主题' : '切换暗色主题'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span className="btn-label-text">{theme === 'dark' ? '浅色' : '暗色'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="home-main mistakes-room-main">
        <section className="mistakes-hero">
          <div className="mistakes-hero-head">
            <div>
              <h1 style={{ marginBottom: '0.35rem', fontSize: 'clamp(1.5rem, 2.8vw, 2rem)' }}>
                错题重刷室 · 跨课程错因诊疗
              </h1>
              <p style={{ margin: 0, fontSize: '0.93rem' }}>
                汇总所有课程测验中踩过的直觉坑。原地重新选出正确选项，答对后立即解锁完整直觉解析并自动移出错题本。
              </p>
            </div>
            <div className="badge badge-info mono">
              当前待攻克：{activeMistakes.length} 题
            </div>
          </div>

          <div className="filter-pills-row" role="tablist" aria-label="按课程筛选错题">
            <button
              type="button"
              role="tab"
              aria-selected={!validFilterSlug}
              className={`filter-pill ${!validFilterSlug ? 'active' : ''}`}
              onClick={() => onSelectFilter(undefined)}
            >
              <span>全部课程</span>
              <span className="mono">({countByCourse.total})</span>
            </button>
            {courses.map((course) => {
              const cnt = countByCourse.counts[course.slug] ?? 0;
              const active = validFilterSlug === course.slug;
              return (
                <button
                  key={course.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${active ? 'active' : ''}`}
                  onClick={() => onSelectFilter(course.slug)}
                >
                  <span>{course.title.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, '')}</span>
                  <span className="mono">({cnt})</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recently solved cards preserved in-place so user sees green confirmation & explanation */}
        {visibleSolvedItems.length > 0 && (
          <section className="mistakes-list" aria-label="刚刚攻克的题目">
            {visibleSolvedItems.map(([fullKey, solved]) => (
              <article key={fullKey} className="mistake-room-card solved">
                <div className="mistake-room-card-top">
                  <div className="mistake-room-meta">
                    <span className="badge badge-verified">
                      <CheckCircle2 size={13} />
                      <span>已攻克，移出错题本</span>
                    </span>
                    <span className="badge badge-neutral">
                      {solved.courseTitle.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, '')} · 第 {solved.record.lessonNumber} 课 ·{' '}
                      {solved.record.lessonTitle}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => dismissSolvedCard(fullKey)}
                  >
                    收起
                  </button>
                </div>

                <div className="quiz-q-prompt" style={{ marginBottom: '0.6rem' }}>
                  {solved.question.prompt}
                </div>

                <div className="quiz-options">
                  {solved.question.options.map((opt, oIdx) => {
                    const isRight = oIdx === solved.question.correctIndex;
                    return (
                      <div
                        key={oIdx}
                        className={`quiz-option ${isRight ? 'correct' : ''}`}
                        style={{ cursor: 'default' }}
                      >
                        <span className="quiz-option-letter">{LETTERS[oIdx]}</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="quiz-feedback correct">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <CheckCircle2 size={16} color="var(--accent-positive)" />
                    <span>直觉校准完成！</span>
                  </div>
                  <p style={{ margin: 0 }}>
                    <strong>直觉解析：</strong>
                    {solved.question.intuitionExplanation}
                  </p>
                </div>

                <div className="mistake-room-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onJumpToLesson(solved.record.courseSlug, solved.record.lessonId)}
                  >
                    <ExternalLink size={14} />
                    <span>跳回该课原文</span>
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {activeMistakes.length === 0 && visibleSolvedItems.length === 0 ? (
          <div className="mistakes-empty-state">
            <BookOpenCheck size={36} color="var(--accent-positive)" />
            <h3>
              {validFilterSlug
                ? `《${courseLookup.get(validFilterSlug)?.title ?? validFilterSlug}》当前没有待复盘错题`
                : '全站错题本已清空！'}
            </h3>
            <p>
              每门课底部的「情景判断测验」答错后会自动收录到这里。结合各课图解与核心机制复盘边界条件，答对后自动移出错题本。
            </p>
            <button type="button" className="btn btn-primary" onClick={onBackHome}>
              返回书架继续学习
            </button>
          </div>
        ) : (
          <section className="mistakes-list" aria-label="待重刷错题列表">
            {activeMistakes.map((entry) => {
              const { fullKey, mistakeKey, courseSlug, courseTitle, record, question } = entry;
              const wrongChosen = reattemptedWrong[fullKey] ?? record.chosenIndex;

              return (
                <article key={fullKey} className="mistake-room-card">
                  <div className="mistake-room-card-top">
                    <div className="mistake-room-meta">
                      <span className="badge badge-info">
                        {courseTitle.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, '')}
                      </span>
                      <span className="badge badge-neutral">
                        第 {record.lessonNumber} 课 · {record.lessonTitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onClearMistake(courseSlug, mistakeKey)}
                      title="手动从错题本移除此题"
                    >
                      <Trash2 size={14} />
                      <span>移出错题</span>
                    </button>
                  </div>

                  <div className="quiz-q-prompt" style={{ marginBottom: '0.65rem' }}>
                    {question ? question.prompt : record.prompt}
                  </div>

                  {question ? (
                    <>
                      <div className="quiz-options">
                        {question.options.map((opt, oIdx) => {
                          const isWrong = oIdx === wrongChosen;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              className={`quiz-option ${isWrong ? 'wrong' : ''}`}
                              onClick={() => handleOptionClick(entry, oIdx)}
                            >
                              <span className="quiz-option-letter">{LETTERS[oIdx]}</span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="quiz-feedback wrong">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                          <XCircle size={16} color="var(--accent-danger)" />
                          <span>
                            上次误选了 {LETTERS[wrongChosen] ?? '?'}（点击上方正确选项即可原地攻克）
                          </span>
                        </div>
                        {question.optionFeedback?.[wrongChosen] && (
                          <p style={{ margin: '0 0 0.35rem' }}>
                            <strong>为什么 {LETTERS[wrongChosen]} 不对：</strong>
                            {question.optionFeedback[wrongChosen]}
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="quiz-feedback wrong">
                      <p style={{ margin: '0 0 0.35rem' }}>
                        <strong>你的选择：</strong>
                        {record.chosenText}
                      </p>
                      <p style={{ margin: '0 0 0.35rem', color: 'var(--accent-positive)' }}>
                        <strong>参考答案：</strong>
                        {record.correctText}
                      </p>
                      <p style={{ margin: 0 }}>
                        <strong>解析：</strong>
                        {record.explanation}
                      </p>
                    </div>
                  )}

                  <div className="mistake-room-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onJumpToLesson(courseSlug, record.lessonId)}
                    >
                      <ExternalLink size={14} />
                      <span>跳回该课原文</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
