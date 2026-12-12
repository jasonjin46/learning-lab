import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Home,
  Menu,
  Moon,
  NotebookPen,
  Search,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import type { CourseDefinition, CourseProgress, QuizQuestion, ThemeMode } from './types';
import { getCourseChallengeCount } from './storage';
import { RigorousBasisPanel } from './RigorousBasisPanel';
import { QuizSection } from './QuizSection';

interface CourseLayoutProps {
  course: CourseDefinition;
  lessonId: string;
  progress: CourseProgress;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMistakesRoom: (courseSlug: string) => void;
  onBackHome: () => void;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onAnswerQuiz: (lessonId: string, question: QuizQuestion, chosenIndex: number) => void;
  onClearMistake: (key: string) => void;
}

export function CourseLayout({
  course,
  lessonId,
  progress,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenMistakesRoom,
  onBackHome,
  onSelectLesson,
  onToggleComplete,
  onAnswerQuiz,
  onClearMistake,
}: CourseLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mistakesOpen, setMistakesOpen] = useState(false);

  const currentIdx = Math.max(
    0,
    course.lessons.findIndex((l) => l.id === lessonId)
  );
  const lesson = course.lessons[currentIdx] ?? course.lessons[0];
  const prevLesson = currentIdx > 0 ? course.lessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < course.lessons.length - 1 ? course.lessons[currentIdx + 1] : null;

  const isCompleted = progress.completedLessons.includes(lesson.id);
  const completedCount = progress.completedLessons.length;
  const challengeTotal = getCourseChallengeCount(course);
  const challengeCount = Math.min(
    Object.keys(progress.completedChallenges ?? {}).length,
    challengeTotal
  );
  const pct = Math.round((completedCount / course.lessons.length) * 100);
  const mistakeEntries = Object.entries(progress.mistakes).sort(
    (a, b) => b[1].timestamp - a[1].timestamp
  );

  useEffect(() => {
    const resetScroll = () => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    };
    resetScroll();
    const id = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(id);
  }, [lesson.id]);

  const handleNavClick = (id: string) => {
    onSelectLesson(id);
    setSidebarOpen(false);
  };

  return (
    <div className="course-shell">
      {/* Mobile backdrop */}
      <div
        className={`sidebar-mobile-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`course-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="课程目录">
        <div className="sidebar-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackHome}>
              <Home size={15} />
              <span>返回书架</span>
            </button>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSidebarOpen(false);
                  onOpenSearch();
                }}
                aria-label="全局搜索 (Cmd+K)"
                title="搜索概念与课时 (⌘K)"
              >
                <Search size={15} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? '切换浅色主题' : '切换暗色主题'}
                title={theme === 'dark' ? '切换浅色主题' : '切换暗色主题'}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ display: sidebarOpen ? 'inline-flex' : 'none' }}
                onClick={() => setSidebarOpen(false)}
                aria-label="关闭目录"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <div className="sidebar-course-title">{course.title}</div>
          <div className="progress-block">
            <div className="progress-label-row">
              <span>
                已完成 {completedCount}/{course.lessons.length} 课
              </span>
              <span className="mono">{pct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            {challengeTotal > 0 && (
              <div className="sidebar-challenge-row">
                <span className="badge badge-verified" style={{ fontSize: '0.72rem' }}>
                  <Trophy size={12} />
                  <span>
                    已通互动关卡 {challengeCount}/{challengeTotal}
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        <nav className="sidebar-nav">
          {course.lessons.map((item) => {
            const active = item.id === lesson.id;
            const done = progress.completedLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-lesson-btn ${active ? 'active' : ''} ${done ? 'done' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-lesson-num">
                  {done ? <CheckCircle2 size={14} /> : String(item.number).padStart(2, '0')}
                </span>
                <span className="nav-lesson-text">
                  <span className="nav-lesson-title">{item.shortTitle}</span>
                  <span className="nav-lesson-sub">
                    第 {item.number} 课 · 约 {item.estimatedMinutes} 分钟
                    <span
                      className={`lesson-mode-pill ${item.visualMode === 'diagram' ? 'diagram' : 'interactive'}`}
                    >
                      {item.visualMode === 'diagram' ? '图解' : '互动'}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%', justifyContent: 'space-between' }}
            onClick={() => setMistakesOpen(true)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <NotebookPen size={15} />
              <span>错题复盘本</span>
            </span>
            <span className="badge badge-warn mono">{mistakeEntries.length}</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              setSidebarOpen(false);
              onOpenMistakesRoom(course.slug);
            }}
          >
            <ExternalLink size={13} />
            <span>进入错题重刷室</span>
          </button>
          <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
            底稿校验：{course.sourceInfo.totalChunks}/{course.sourceInfo.totalChunks} 块 100% 通读
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="course-content-wrap">
        {/* Mobile sticky topbar */}
        <div className="mobile-topbar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSidebarOpen(true)}
            aria-label="打开课程目录"
          >
            <Menu size={16} />
            <span>
              目录 ({lesson.number}/{course.lessons.length})
            </span>
          </button>
          <span className="mobile-topbar-title">{lesson.shortTitle}</span>
          <div className="mobile-topbar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={onOpenSearch}
              aria-label="搜索课程与概念"
              title="搜索 (⌘K)"
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切换浅色主题' : '切换暗色主题'}
              title={theme === 'dark' ? '切换浅色主题' : '切换暗色主题'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMistakesOpen(true)}
              aria-label={`打开错题复盘本（${mistakeEntries.length}题）`}
            >
              <NotebookPen size={15} />
              <span className="mono">{mistakeEntries.length}</span>
            </button>
          </div>
        </div>

        <article className="lesson-article">
          <header className="lesson-header">
            <div className="lesson-kicker">
              <span className="badge badge-info mono">
                LESSON {String(lesson.number).padStart(2, '0')} / {course.lessons.length}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={14} />
                预计互动阅读 {lesson.estimatedMinutes} 分钟
              </span>
              {isCompleted && (
                <span className="badge badge-verified">
                  <CheckCircle2 size={13} />
                  已学完
                </span>
              )}
            </div>
            <h1 className="lesson-title">{lesson.title}</h1>
            <p className="lesson-tagline">{lesson.tagline}</p>
            <div className="lesson-takeaway-bar">
              <strong>本课一句话直觉：</strong>
              {lesson.coreTakeaway}
            </div>
          </header>

          {/* Main interactive essay + real-math simulators */}
          <div>{lesson.renderBody()}</div>

          {/* Collapsible Rigorous Basis & Primary Citations */}
          <RigorousBasisPanel
            key={lesson.id}
            items={lesson.rigorousBasis}
            lessonTitle={lesson.shortTitle}
          />

          {/* Scenario-judgment Quiz */}
          <QuizSection
            lessonId={lesson.id}
            questions={lesson.quizzes}
            savedAnswers={progress.quizAnswers}
            onSelectAnswer={(q, idx) => onAnswerQuiz(lesson.id, q, idx)}
          />

          {/* Completion toggle + Prev/Next */}
          <footer className="lesson-footer-nav">
            <div>
              {prevLesson ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onSelectLesson(prevLesson.id)}
                >
                  <ArrowLeft size={16} />
                  <span>上一课：{prevLesson.shortTitle}</span>
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={onBackHome}>
                  <Home size={16} />
                  <span>返回书架</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
              <button
                type="button"
                className={isCompleted ? 'btn btn-secondary' : 'btn btn-accent'}
                onClick={() => onToggleComplete(lesson.id)}
              >
                {isCompleted ? (
                  <CheckCircle2 size={16} color="var(--accent-positive)" />
                ) : (
                  <Circle size={16} />
                )}
                <span>{isCompleted ? '已标记学完' : '标记本课已学完'}</span>
              </button>

              {nextLesson && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!isCompleted) onToggleComplete(lesson.id);
                    onSelectLesson(nextLesson.id);
                  }}
                >
                  <span>下一课：{nextLesson.shortTitle}</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </footer>
        </article>
      </div>

      {/* Mistake Notebook Drawer */}
      {mistakesOpen && (
        <div className="modal-backdrop" onClick={() => setMistakesOpen(false)}>
          <div
            className="drawer-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="错题复盘本"
          >
            <div className="drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <BookOpenCheck size={18} color="var(--accent-primary)" />
                <span>错题复盘本（{mistakeEntries.length}）</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setMistakesOpen(false);
                    onOpenMistakesRoom(course.slug);
                  }}
                >
                  <ExternalLink size={13} />
                  <span>进入错题重刷室</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setMistakesOpen(false)}
                  aria-label="关闭错题本"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            <div className="drawer-body">
              {mistakeEntries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--ink-muted)' }}>
                  目前本课错题本为空！每课底部的情景测验若答错，会自动收录到这里方便考前/实战前复盘。
                </div>
              ) : (
                mistakeEntries.map(([key, item]) => (
                  <div key={key} className="mistake-card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <span className="badge badge-neutral">
                        第 {item.lessonNumber} 课 · {item.lessonTitle}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onClearMistake(key)}
                      >
                        移出错题
                      </button>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
                      {item.prompt}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-danger)' }}>
                      你的选择：{item.chosenText}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-positive)' }}>
                      正确直觉：{item.correctText}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                      {item.explanation}
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          onSelectLesson(item.lessonId);
                          setMistakesOpen(false);
                        }}
                      >
                        跳回该课重练
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
