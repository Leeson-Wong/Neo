/**
 * QuizModels — 测测 App 全部数据模型定义
 */

/** 测试分类 */
export interface QuizCategory {
  id: string
  name: string
  description: string
  icon: string
  questionCount: number
  estimatedMinutes: number
  color: string
}

/** 题目类型 */
export type QuestionType = 'single' | 'scale'

/** 单道题目 */
export interface Question {
  id: string
  categoryId: string
  text: string
  options: QuestionOption[]
  type: QuestionType
  /** 维度标签，用于结果计算（如 MBTI 的 E/I, S/N, T/F, J/P） */
  dimension?: string
}

/** 选项 */
export interface QuestionOption {
  id: string
  text: string
  /** 选择此选项时对 dimension 的得分贡献 */
  score: number
}

/** 维度定义 */
export interface Dimension {
  key: string
  name: string
  leftLabel: string
  rightLabel: string
}

/** 测试结果 */
export interface QuizResult {
  id: string
  categoryId: string
  categoryName: string
  dimensions: DimensionScore[]
  summary: string
  type: string
  timestamp: number
}

/** 维度得分 */
export interface DimensionScore {
  key: string
  name: string
  leftLabel: string
  rightLabel: string
  leftScore: number
  rightScore: number
  /** 最终倾向: 'left' | 'right' */
  tendency: string
}

/** 答题进度 */
export interface QuizProgress {
  currentIndex: number
  totalQuestions: number
  answeredCount: number
  percent: number
}

/** 答题会话 */
export interface QuizSession {
  categoryId: string
  answers: Map<string, number>  // questionId -> selected option score
  startTime: number
}

/** 用户统计数据 */
export interface UserStats {
  totalQuizzes: number
  categoriesCompleted: Set<string>
  averageScore: number
}
