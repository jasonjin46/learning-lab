import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  FlaskConical,
  LayoutGrid,
  Library,
  Map as MapIcon,
  Moon,
  NotebookPen,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import type {
  AcademyBackupPayload,
  AcademyStorageState,
  CourseDefinition,
  CourseLevel,
  ThemeMode,
} from './types';
import {
  exportAcademyBackup,
  getAcademySummary,
  getCourseChallengeCount,
  getCourseDiagramCount,
  getCourseProgress,
  parseAndValidateBackup,
} from './storage';

interface HomePageProps {
  courses: CourseDefinition[];
  storage: AcademyStorageState;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMistakes: (courseSlug?: string) => void;
  onOpenCourse: (courseSlug: string, lessonId?: string) => void;
  onImportBackup: (payload: AcademyBackupPayload, mode: 'merge' | 'overwrite') => void;
}

const LEVELS: CourseLevel[] = ['101 基础地基', '201 核心实战', '301 硬核进阶'];

export function HomePage({
  courses,
  storage,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenMistakes,
  onOpenCourse,
  onImportBackup,
}: HomePageProps) {
  const [expandedSourcesSlug, setExpandedSourcesSlug] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'roadmap' | 'grid'>('roadmap');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Backup modal state
  const [backupOpen, setBackupOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const summary = useMemo(() => getAcademySummary(storage, courses), [storage, courses]);

  const courseTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of courses) {
      map.set(c.slug, c.title.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, ''));
    }
    return map;
  }, [courses]);

  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    for (const c of courses) {
      if (c.category) cats.add(c.category);
    }
    return Array.from(cats);
  }, [courses]);

  const hasAnyLevelMetadata = useMemo(() => courses.some((c) => Boolean(c.level)), [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (levelFilter !== 'all' && c.level !== levelFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      return true;
    });
  }, [courses, levelFilter, categoryFilter]);

  const continueTarget = useMemo(() => {
    if (storage.lastVisited) {
      const course = courses.find((c) => c.slug === storage.lastVisited?.courseSlug);
      const lesson = course?.lessons.find((l) => l.id === storage.lastVisited?.lessonId);
      if (course && lesson) {
        return { course, lesson };
      }
    }
    for (const course of courses) {
      const prog = getCourseProgress(storage, course.slug);
      if (prog.lastLessonId) {
        const lesson = course.lessons.find((l) => l.id === prog.lastLessonId);
        if (lesson) return { course, lesson };
      }
    }
    return null;
  }, [courses, storage]);

  const parsedBackupPreview = useMemo(() => {
    if (!importText.trim()) return null;
    return parseAndValidateBackup(importText);
  }, [importText]);

  const handleDownloadBackup = () => {
    const payload = exportAcademyBackup(storage, theme);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateTag = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learning-lab-backup-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyBackup = async () => {
    const payload = exportAcademyBackup(storage, theme);
    const json = JSON.stringify(payload, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setCopiedBackup(true);
      window.setTimeout(() => setCopiedBackup(false), 2000);
    } catch {
      setImportText(json);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.onerror = () => {
      setImportError('读取文件失败，请确认文件可读。');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleApplyImport = (mode: 'merge' | 'overwrite') => {
    setImportError(null);
    setImportSuccess(null);
    const res = parseAndValidateBackup(importText);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    onImportBackup(res.payload, mode);
    setImportSuccess(
      mode === 'merge'
        ? '已智能合并备份进度（保留两端的通关记录、课程进度与最新错题状态）。'
        : '已用备份文件完整覆盖本地学习进度。'
    );
  };

  const renderSourceLedger = (course: CourseDefinition) => (
    <div className="source-ledger-box">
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
  );

  return (
    <div className="home-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">研</span>
            <div className="brand-text">
              <span className="brand-title">Learning Lab · 个人互动学院</span>
              <span className="brand-sub">100% 原著全本通读底稿 × 专栏图解与精选数学模拟</span>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="badge badge-verified topbar-status-badge">
              <ShieldCheck size={14} />
              离线静态运行 · 本地进度存储
            </span>

            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={onOpenSearch}
              aria-label="全局搜索课程与概念 (Cmd+K)"
              title="搜索课程、课时与概念 (⌘K / Ctrl+K)"
            >
              <Search size={15} />
              <span className="btn-label-text">搜索</span>
              <kbd className="topbar-kbd">⌘K</kbd>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={() => onOpenMistakes()}
              aria-label={`打开错题重刷室（当前 ${summary.totalMistakes} 题）`}
              title="错题重刷室"
            >
              <NotebookPen size={15} />
              <span className="btn-label-text">错题室</span>
              {summary.totalMistakes > 0 && (
                <span className="badge badge-warn mono topbar-count-badge">
                  {summary.totalMistakes}
                </span>
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-icon-btn"
              onClick={() => {
                setImportError(null);
                setImportSuccess(null);
                setBackupOpen(true);
              }}
              aria-label="学习进度导出与导入备份"
              title="学习进度 JSON 导出 / 导入"
            >
              <Download size={15} />
              <span className="btn-label-text">备份</span>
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

      <main className="home-main">
        <section className="hero-banner">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <Sparkles size={14} />
              EXPLORABLE QUANT &amp; FIRST-PRINCIPLES ACADEMY
            </div>
            <h1 className="hero-title">把厚重的原著与论文，变成直观易懂的专栏图解与互动课程</h1>
            <p className="hero-desc">
              每一门课都建立在<strong>逐页逐块 100% 通读一手原著与官方规范</strong>的底稿之上。结构、流程与实证对比用清晰图解一眼讲透，非线性与动态机制配纯数学互动模拟器上手验证，随时可展开查阅严谨公式、失效边界与原书页码出处。
            </p>
            <div className="hero-pillars">
              <span className="pillar-chip">
                <ShieldCheck size={15} color="var(--accent-positive)" />
                100% 全本通读硬门禁
              </span>
              <span className="pillar-chip">
                <FlaskConical size={15} color="var(--accent-primary)" />
                图解优先 × 精选真实数学模拟器
              </span>
              <span className="pillar-chip">
                <BookMarked size={15} color="var(--accent-warning)" />
                每课注明成立前提、失效边界与原书出处
              </span>
            </div>
          </div>
        </section>

        {/* Global progress dashboard + Pinned Resume CTA */}
        <section className="home-dashboard" aria-label="学习总览与继续学习">
          <div className="home-stats-strip">
            <div className="home-stat-tile">
              <span className="home-stat-label">已学完课时</span>
              <span className="home-stat-value mono">
                {summary.completedLessons} / {summary.totalLessons}
              </span>
            </div>
            <div className="home-stat-tile">
              <span className="home-stat-label">已通互动关卡</span>
              <span className="home-stat-value mono" style={{ color: 'var(--accent-positive)' }}>
                {summary.completedChallenges} / {summary.totalChallenges}
              </span>
            </div>
            <button
              type="button"
              className="home-stat-tile home-stat-tile-btn"
              onClick={() => onOpenMistakes()}
            >
              <span className="home-stat-label">错题重刷室</span>
              <span
                className="home-stat-value mono"
                style={{
                  color:
                    summary.totalMistakes > 0 ? 'var(--accent-warning)' : 'var(--accent-positive)',
                }}
              >
                {summary.totalMistakes} 题
              </span>
            </button>
          </div>

          {continueTarget ? (
            <div className="resume-pinned-card">
              <div className="resume-pinned-meta">
                <span className="badge badge-info">
                  <PlayCircle size={13} />
                  <span>继续上次阅读</span>
                </span>
                <div className="resume-pinned-title">
                  {continueTarget.course.title.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, '')} · 第{' '}
                  {continueTarget.lesson.number} 课《{continueTarget.lesson.shortTitle}》
                </div>
              </div>
              <button
                type="button"
                className="btn btn-accent resume-cta-btn"
                onClick={() =>
                  onOpenCourse(continueTarget.course.slug, continueTarget.lesson.id)
                }
              >
                <span>立即继续</span>
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            courses[0] && (
              <div className="resume-pinned-card">
                <div className="resume-pinned-meta">
                  <span className="badge badge-info">
                    <Compass size={13} />
                    <span>推荐起点</span>
                  </span>
                  <div className="resume-pinned-title">
                    从《{courses[0].title.replace(/ · (?:图解与互动课|图解与互动实验室|互动与图解课|互动实验室)$/, '')}》第 1 课开始探索
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-accent resume-cta-btn"
                  onClick={() => onOpenCourse(courses[0].slug, courses[0].lessons[0]?.id)}
                >
                  <span>进入第 1 课</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )
          )}
        </section>

        {/* Shelf header + View mode + Filters */}
        <div className="shelf-toolbar">
          <div className="section-heading" style={{ marginBottom: 0 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Library size={20} color="var(--accent-primary)" />
              <span>书架 · 推荐学习路线与课程</span>
            </h2>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              共 {courses.length} 门旗舰课程 · {summary.totalLessons} 课时（
              {summary.totalLessons - summary.totalChallenges} 节图解精讲 + {summary.totalChallenges} 节精选互动）
            </span>
          </div>

          <div className="shelf-controls-row">
            <div className="pill-group" role="tablist" aria-label="书架视图切换">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'roadmap'}
                className={`pill-btn ${viewMode === 'roadmap' ? 'active' : ''}`}
                onClick={() => setViewMode('roadmap')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapIcon size={14} />
                  <span>学习路线图</span>
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                className={`pill-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <LayoutGrid size={14} />
                  <span>书架卡片</span>
                </span>
              </button>
            </div>

            {(hasAnyLevelMetadata || availableCategories.length > 0) && (
              <div className="filter-groups-wrap">
                {hasAnyLevelMetadata && (
                  <div className="filter-pills-row" aria-label="按难度筛选">
                    <button
                      type="button"
                      className={`filter-pill ${levelFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setLevelFilter('all')}
                    >
                      全部难度
                    </button>
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`filter-pill ${levelFilter === lvl ? 'active' : ''}`}
                        onClick={() => setLevelFilter(lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                )}

                {availableCategories.length > 0 && (
                  <div className="filter-pills-row" aria-label="按学科分类筛选">
                    <button
                      type="button"
                      className={`filter-pill ${categoryFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setCategoryFilter('all')}
                    >
                      全部分类
                    </button>
                    {availableCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`filter-pill ${categoryFilter === cat ? 'active' : ''}`}
                        onClick={() => setCategoryFilter(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="mistakes-empty-state" style={{ marginTop: '1rem' }}>
            <h3>没有符合当前筛选条件的课程</h3>
            <p>可切换“全部难度”或“全部分类”查看全部已安装课程。</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setLevelFilter('all');
                setCategoryFilter('all');
              }}
            >
              重置筛选条件
            </button>
          </div>
        ) : viewMode === 'roadmap' ? (
          <div className="roadmap-list">
            {filteredCourses.map((course, idx) => {
              const prog = getCourseProgress(storage, course.slug);
              const doneCount = prog.completedLessons.length;
              const challengeTotal = getCourseChallengeCount(course);
              const diagramTotal = getCourseDiagramCount(course);
              const challengeDone = Math.min(
                Object.keys(prog.completedChallenges ?? {}).length,
                challengeTotal
              );
              const totalLessons = course.lessons.length;
              const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
              const mistakeCount = Object.keys(prog.mistakes).length;
              const resumeLessonId = prog.lastLessonId ?? course.lessons[0]?.id;
              const isSourcesOpen = expandedSourcesSlug === course.slug;
              const prereqLabels =
                course.prerequisites && course.prerequisites.length > 0
                  ? course.prerequisites.map((p) => courseTitleMap.get(p) ?? p)
                  : [];

              return (
                <article key={course.slug} className="roadmap-card">
                  <div className="roadmap-step-col">
                    <div className={`roadmap-step-badge ${doneCount === totalLessons && totalLessons > 0 ? 'done' : ''}`}>
                      <span className="mono">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    {idx < filteredCourses.length - 1 && <div className="roadmap-connector" />}
                  </div>

                  <div className="roadmap-body">
                    <div className="course-card-badges">
                      {course.level && <span className="badge badge-info">{course.level}</span>}
                      {course.category && <span className="badge badge-neutral">{course.category}</span>}
                      <span className="badge badge-verified">
                        <CheckCircle2 size={13} />
                        覆盖率 {course.sourceInfo.coveragePct.toFixed(0)}%（{course.sourceInfo.totalChunks} 块）
                      </span>
                      <span className="badge badge-neutral">
                        <Trophy size={12} color="var(--accent-positive)" />
                        互动 {challengeDone}/{challengeTotal}
                        {diagramTotal > 0 ? ` · 图解 ${diagramTotal} 课` : ''}
                      </span>
                    </div>

                    <div>
                      <h3 style={{ marginBottom: '0.25rem' }}>{course.title}</h3>
                      <p className="course-card-subtitle">{course.subtitle}</p>
                    </div>

                    <p style={{ fontSize: '0.9rem', margin: 0 }}>{course.description}</p>

                    <div className="roadmap-meta-line">
                      <span>
                        <strong>先修建议：</strong>
                        {prereqLabels.length > 0 ? prereqLabels.join('、') : '零基础推荐第一站'}
                      </span>
                      <span>
                        <strong>一手文献：</strong>
                        {course.sourceInfo.totalSources} 份（{(course.sourceInfo.totalSourceChars / 10000).toFixed(1)} 万字符）
                      </span>
                    </div>

                    <div className="progress-block">
                      <div className="progress-label-row">
                        <span>
                          学习进度：{doneCount}/{totalLessons} 课已完成 · 互动关卡 {challengeDone}/{challengeTotal}
                          {mistakeCount > 0 ? ` · 错题 ${mistakeCount} 题` : ''}
                        </span>
                        <span className="mono">{pct}%</span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onOpenCourse(course.slug, resumeLessonId)}
                      >
                        <span>{doneCount > 0 || prog.lastLessonId ? '继续学习' : '开始第 1 课'}</span>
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
                      {mistakeCount > 0 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onOpenMistakes(course.slug)}
                        >
                          <NotebookPen size={14} />
                          <span>重刷本课错题 ({mistakeCount})</span>
                        </button>
                      )}
                    </div>

                    {isSourcesOpen && renderSourceLedger(course)}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={`course-grid ${filteredCourses.length === 1 ? 'single-course' : ''}`}>
            {filteredCourses.map((course) => {
              const prog = getCourseProgress(storage, course.slug);
              const doneCount = prog.completedLessons.length;
              const challengeTotal = getCourseChallengeCount(course);
              const diagramTotal = getCourseDiagramCount(course);
              const challengeDone = Math.min(
                Object.keys(prog.completedChallenges ?? {}).length,
                challengeTotal
              );
              const totalLessons = course.lessons.length;
              const pct = totalLessons ? Math.round((doneCount / totalLessons) * 100) : 0;
              const mistakeCount = Object.keys(prog.mistakes).length;
              const resumeLessonId = prog.lastLessonId ?? course.lessons[0]?.id;
              const isSourcesOpen = expandedSourcesSlug === course.slug;

              return (
                <article key={course.slug} className="course-card">
                  <div className="course-card-badges">
                    {course.level && <span className="badge badge-info">{course.level}</span>}
                    {course.category && <span className="badge badge-neutral">{course.category}</span>}
                    <span className="badge badge-verified">
                      <CheckCircle2 size={13} />
                      来源覆盖率 {course.sourceInfo.coveragePct.toFixed(0)}%（{course.sourceInfo.totalChunks}/
                      {course.sourceInfo.totalChunks} 块）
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
                      <span className="course-stat-val">
                        {diagramTotal > 0 ? `${diagramTotal}图 / ${challengeTotal}互动` : `${totalLessons} 课`}
                      </span>
                      <span className="course-stat-lbl">共 {totalLessons} 节课时</span>
                    </div>
                    <div className="course-stat">
                      <span className="course-stat-val">
                        {challengeDone}/{challengeTotal}
                      </span>
                      <span className="course-stat-lbl">已通互动关卡</span>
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
                      <span>{doneCount > 0 ? '继续学习' : '开始第 1 课'}</span>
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

                  {isSourcesOpen && renderSourceLedger(course)}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Backup Export / Import Modal */}
      {backupOpen && (
        <div
          className="modal-backdrop modal-backdrop-center"
          onClick={() => setBackupOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="学习进度备份与恢复"
        >
          <div className="center-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                <Download size={18} color="var(--accent-primary)" />
                <span>跨设备学习进度导出与导入（JSON）</span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setBackupOpen(false)}
                aria-label="关闭备份弹窗"
              >
                <X size={17} />
              </button>
            </div>

            <div className="drawer-body" style={{ gap: '1.15rem' }}>
              <div className="backup-section-box">
                <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: 'var(--ink-primary)' }}>
                  1. 导出当前设备学习记录
                </div>
                <p style={{ fontSize: '0.84rem', margin: '0 0 0.75rem' }}>
                  当前已记录：{summary.completedLessons} 节已学课时、{summary.completedChallenges} 个已通关卡、
                  {summary.totalMistakes} 道待重刷错题，以及「{theme === 'dark' ? '深空墨纸暗色' : '温暖纸张浅色'}」主题偏好。
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadBackup}>
                    <Download size={15} />
                    <span>下载 JSON 备份文件</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyBackup}>
                    <Copy size={15} />
                    <span>{copiedBackup ? '已复制到剪贴板' : '复制 JSON 文本'}</span>
                  </button>
                </div>
              </div>

              <div className="backup-section-box">
                <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: 'var(--ink-primary)' }}>
                  2. 导入备份 JSON（支持智能合并或覆盖）
                </div>
                <p style={{ fontSize: '0.84rem', margin: '0 0 0.65rem' }}>
                  从另一台设备导入进度文件：选择「智能合并」会自动取两端已完成课时与挑战的并集，并同步最新的测验修正记录。
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    <span>选择本地 .json 文件</span>
                  </button>
                </div>

                <textarea
                  className="backup-textarea mono"
                  rows={5}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setImportError(null);
                    setImportSuccess(null);
                  }}
                  placeholder='在此粘贴导出的 learning-lab-backup JSON 内容，或点击上方按钮上传文件…'
                  aria-label="备份 JSON 内容"
                />

                {parsedBackupPreview && parsedBackupPreview.ok && (
                  <div className="backup-preview-ok">
                    已校验有效备份（导出时间：{parsedBackupPreview.payload.exportedAt.slice(0, 19).replace('T', ' ')}
                    {parsedBackupPreview.payload.theme
                      ? ` · 主题：${parsedBackupPreview.payload.theme}`
                      : ''}
                    ）
                  </div>
                )}

                {parsedBackupPreview && !parsedBackupPreview.ok && importText.trim().length > 0 && (
                  <div className="backup-preview-err">{parsedBackupPreview.error}</div>
                )}

                {importError && <div className="backup-preview-err">{importError}</div>}
                {importSuccess && <div className="backup-preview-ok">{importSuccess}</div>}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() => handleApplyImport('merge')}
                    disabled={!importText.trim()}
                  >
                    <span>智能合并导入（推荐）</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleApplyImport('overwrite')}
                    disabled={!importText.trim()}
                  >
                    <span>完全覆盖本地进度</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
