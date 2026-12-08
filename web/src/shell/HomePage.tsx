import { useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  FlaskConical,
  Library,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AcademyStorageState, CourseDefinition } from './types';
import { getCourseProgress } from './storage';

interface HomePageProps {
  courses: CourseDefinition[];
  storage: AcademyStorageState;
  onOpenCourse: (courseSlug: string, lessonId?: string) => void;
}

export function HomePage({ courses, storage, onOpenCourse }: HomePageProps) {
  const [expandedSourcesSlug, setExpandedSourcesSlug] = useState<string | null>(null);

  return (
    <div className="home-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">研</span>
            <div>
              <span className="brand-title">Learning Lab · 个人互动学院</span>
              <span className="brand-sub">100% 原著全本通读底稿 × 真实数学互动实验室</span>
            </div>
          </div>
          <span className="badge badge-verified">
            <ShieldCheck size={14} />
            离线静态运行 · 本地进度存储
          </span>
        </div>
      </header>

      <main className="home-main">
        <section className="hero-banner">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            EXPLORABLE QUANT &amp; FIRST-PRINCIPLES ACADEMY
          </div>
          <h1 className="hero-title">把厚重的原著与论文，变成一拖滑块就顿悟的实验室</h1>
          <p className="hero-desc">
            每一门课都建立在<strong>逐页逐块 100% 通读一手原著与官方规范</strong>的底稿之上——绝不看个大概，绝不用假动画糊弄直觉。正面用通俗大白话与真实数学驱动的模拟器建立手感，随时可展开查阅严谨公式、失效边界与原书页码出处。
          </p>
          <div className="hero-pillars">
            <span className="pillar-chip">
              <ShieldCheck size={15} color="var(--accent-positive)" />
              100% 全本通读硬门禁
            </span>
            <span className="pillar-chip">
              <FlaskConical size={15} color="var(--accent-primary)" />
              纯数学引擎 + Vitest 单测校验
            </span>
            <span className="pillar-chip">
              <BookMarked size={15} color="var(--accent-warning)" />
              反洗脑设计：每课必讲失效边界与反例
            </span>
          </div>
        </section>

        <div className="section-heading">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Library size={20} color="var(--accent-primary)" />
            <span>书架 · 已安装互动课程</span>
          </h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            共 {courses.length} 门旗舰课程 · 插拔式注册表随时扩展
          </span>
        </div>

        <div className={`course-grid ${courses.length === 1 ? 'single-course' : ''}`}>
          {courses.map((course) => {
            const prog = getCourseProgress(storage, course.slug);
            const doneCount = prog.completedLessons.length;
            const totalLessons = course.lessons.length;
            const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
            const mistakeCount = Object.keys(prog.mistakes).length;
            const resumeLessonId = prog.lastLessonId ?? course.lessons[0]?.id;
            const isSourcesOpen = expandedSourcesSlug === course.slug;

            return (
              <article key={course.slug} className="course-card">
                <div className="course-card-badges">
                  <span className="badge badge-verified">
                    <CheckCircle2 size={13} />
                    来源覆盖率 {course.sourceInfo.coveragePct.toFixed(0)}%（{course.sourceInfo.totalChunks}/{course.sourceInfo.totalChunks} 块）
                  </span>
                  <span className="badge badge-info">{course.accentTag}</span>
                </div>

                <div>
                  <h3>{course.title}</h3>
                  <p className="course-card-subtitle">{course.subtitle}</p>
                </div>

                <p style={{ fontSize: '0.9rem', margin: 0 }}>{course.description}</p>

                <div className="course-stats-row">
                  <div className="course-stat">
                    <span className="course-stat-val">{totalLessons} 课</span>
                    <span className="course-stat-lbl">互动实验章节</span>
                  </div>
                  <div className="course-stat">
                    <span className="course-stat-val">{course.sourceInfo.totalSources} 份</span>
                    <span className="course-stat-lbl">全本一手文献</span>
                  </div>
                  <div className="course-stat">
                    <span className="course-stat-val">
                      {(course.sourceInfo.totalSourceChars / 10000).toFixed(1)} 万
                    </span>
                    <span className="course-stat-lbl">通读原文字符</span>
                  </div>
                </div>

                <div className="progress-block">
                  <div className="progress-label-row">
                    <span>
                      学习进度：{doneCount}/{totalLessons} 课已完成
                      {mistakeCount > 0 ? ` · 错题本 ${mistakeCount} 题` : ''}
                    </span>
                    <span className="mono">{pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => onOpenCourse(course.slug, resumeLessonId)}
                  >
                    <span>{doneCount > 0 ? '继续学习' : '进入实验室开始第 1 课'}</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      setExpandedSourcesSlug((prev) => (prev === course.slug ? null : course.slug))
                    }
                  >
                    {isSourcesOpen ? '收起来源台账' : '查验通读来源'}
                  </button>
                </div>

                {isSourcesOpen && (
                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.9rem 1rem',
                      fontSize: '0.8rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--ink-primary)' }}>
                      {course.sourceInfo.summaryLabel}
                    </div>
                    <ul style={{ margin: '0 0 0.65rem', paddingLeft: '1.15rem', color: 'var(--ink-secondary)' }}>
                      {course.sourceInfo.sourceList.map((s) => (
                        <li key={s.code} style={{ marginBottom: '0.3rem' }}>
                          <span className="mono" style={{ fontWeight: 600 }}>
                            {s.code}
                          </span>{' '}
                          {s.title} <span style={{ color: 'var(--ink-muted)' }}>({s.detail})</span>
                        </li>
                      ))}
                    </ul>
                    <div style={{ color: 'var(--ink-muted)', lineHeight: 1.55 }}>
                      <strong>来源诚实声明：</strong>
                      {course.sourceInfo.missingNote}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
