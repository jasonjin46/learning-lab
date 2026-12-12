import type { ReactNode } from 'react';

export type EpistemicKind =
  | '数学定理/交易所硬规则'
  | '会计/数学恒等式与央行硬机制'
  | '数学定理/算法定义'
  | '实证统计规律'
  | '实战经验法则'
  | '学派争议/经验法则'
  | '工程调参经验法则';

export type CourseLevel = '101 基础地基' | '201 核心实战' | '301 硬核进阶';

export type ThemeMode = 'light' | 'dark';

export type LessonVisualMode = 'interactive' | 'diagram';

export interface ConceptEntry {
  /** 概念词条名称，如 "久期 (Duration)"、"DSR"、"Leaf-wise" */
  term: string;
  /** 一句话大白话解释（用于全局搜索结果预览） */
  summary: string;
  /** 所属课时 ID（必须匹配该课程 lessons 中的某个 lesson.id） */
  lessonId: string;
  /** 可选别名/英文关键词，增强 Cmd+K 命中率 */
  aliases?: string[];
}

export interface RigorousBasisItem {
  title: string;
  kind: EpistemicKind;
  formula?: string;
  summary: string;
  assumptions: string;
  boundaries: string;
  citations: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  intuitionExplanation: string;
  /** Optional explanation keyed by wrong option index for targeted intuition feedback */
  optionFeedback?: Partial<Record<number, string>>;
}

export interface LessonDefinition {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  tagline: string;
  estimatedMinutes: number;
  coreTakeaway: string;
  /** 视觉呈现形态：'interactive' = 精选互动模拟器+闯关；'diagram' = 静态多图解讲解 */
  visualMode?: LessonVisualMode;
  /** Main prose + static figures or interactive simulator rendered inside the article */
  renderBody: () => ReactNode;
  rigorousBasis: RigorousBasisItem[];
  quizzes: QuizQuestion[];
}

export interface SourceBadgeInfo {
  totalSources: number;
  totalChunks: number;
  coveragePct: number;
  totalSourceChars: number;
  summaryLabel: string;
  sourceList: Array<{
    code: string;
    title: string;
    detail: string;
  }>;
  missingNote: string;
}

export interface CourseDefinition {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  audience: string;
  accentTag: string;
  sourceInfo: SourceBadgeInfo;
  lessons: LessonDefinition[];

  // === V2 向后兼容元数据扩展 ===
  /** 难度阶梯标签 */
  level?: CourseLevel;
  /** 学科分类标签，如 "宏观与货币" | "量化与风控" | "机器学习" */
  category?: string;
  /** 先修建议（可填写前置课程 slug 或先修提示语） */
  prerequisites?: string[];
  /** 推荐学习路线顺序（数字越小越靠前） */
  recommendedOrder?: number;
  /** 高频核心概念词典（每门旗舰课建议 15~25 条，接入 Cmd+K 全局检索） */
  concepts?: ConceptEntry[];
}

export interface WrongAnswerRecord {
  courseSlug: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  questionId: string;
  prompt: string;
  chosenIndex: number;
  chosenText: string;
  correctIndex: number;
  correctText: string;
  explanation: string;
  timestamp: number;
}

export interface CourseProgress {
  completedLessons: string[];
  lastLessonId?: string;
  /** Map of `${lessonId}::${questionId}` -> chosen option index */
  quizAnswers: Record<string, number>;
  mistakes: Record<string, WrongAnswerRecord>;
  /** V2 新增：已通关的挑战记录，key = challengeId, value = 首次通关时间戳(ms) */
  completedChallenges?: Record<string, number>;
}

export interface LastVisitedAnchor {
  courseSlug: string;
  lessonId: string;
  timestamp: number;
}

export interface AcademyStorageState {
  version: 1;
  courses: Record<string, CourseProgress>;
  /** V2 新增：全局最近一次阅读锚点（用于首页「继续上次阅读」置顶入口） */
  lastVisited?: LastVisitedAnchor;
}

export interface AcademyBackupPayload {
  schema: 'learning-lab-backup';
  version: 1;
  exportedAt: string;
  theme?: ThemeMode;
  academy: AcademyStorageState;
}

export interface ChallengeCheckItem {
  /** 单项子条件说明，如 "银行股东权益 > 0" 或 "样本外夏普 < 0" */
  label: string;
  /** 当前参数下是否满足该子条件 */
  met: boolean;
}

export interface ChallengeCardProps {
  /** 所属课程 slug，如 'money-rates-macro' */
  courseSlug: string;
  /** 所属课时 id，如 'lesson-05-bond-duration-svb' */
  lessonId: string;
  /** 挑战唯一 ID（在课程内唯一，建议与 lessonId 对应，如 'ch-05-svb-rescue'） */
  challengeId: string;
  /** 挑战标题，如 "闯关任务：帮硅谷银行躲过 +400bp 加息" */
  title: string;
  /** 通关目标清晰描述（含具体量化达标阈值） */
  goal: string;
  /** 当前模拟态是否已达成全部通关条件（由纯数学函数实时计算） */
  isSolved: boolean;
  /** 未达标时的温和方向提示 */
  hint: string;
  /** 达成目标后解锁的「通关顿悟总结」（未通关或未曾通关前折叠锁定） */
  insightSummary: string;
  /** 可选：分项达标检查清单，方便学习者直观看到差哪一项 */
  checklist?: ChallengeCheckItem[];
  /** 可选：当前实时进度短语，如 "CET1 充足率：8.2%（目标 ≥ 10%）" */
  progressLabel?: string;
  /** 可选：一键重置回“挑战初始困境状态”回调 */
  onResetChallenge?: () => void;
}
