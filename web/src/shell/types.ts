import type { ReactNode } from 'react';

export type EpistemicKind =
  | '数学定理/交易所硬规则'
  | '会计/数学恒等式与央行硬机制'
  | '数学定理/算法定义'
  | '实证统计规律'
  | '实战经验法则'
  | '学派争议/经验法则'
  | '工程调参经验法则';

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
  /** Main interactive prose + simulators rendered inside the article */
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
}

export interface AcademyStorageState {
  version: 1;
  courses: Record<string, CourseProgress>;
}
