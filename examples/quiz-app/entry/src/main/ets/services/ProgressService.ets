/**
 * ProgressService — 用户统计数据
 * FEATURE_PHASE 服务
 */
import { Service, StateBinder, LogService } from 'neo'
import { QuizResult } from '../data/QuizModels'

export interface UserProgress {
  totalQuizzes: number
  completedCategories: string[]
  lastQuizDate: number
}

export class ProgressService extends Service {
  private log = new LogService('ProgressService')

  /** 统计 Observable */
  private statsObs = new StateBinder.Observable<UserProgress>({
    totalQuizzes: 0,
    completedCategories: [],
    lastQuizDate: 0,
  })

  getStatsObservable() { return this.statsObs }

  init() {
    this.log.info('ProgressService initialized')
  }

  /** 更新统计（由 HistoryService 变更时调用） */
  updateFromHistory(results: QuizResult[]): void {
    const categories = new Set<string>()
    let lastDate = 0

    for (const r of results) {
      categories.add(r.categoryId)
      if (r.timestamp > lastDate) {
        lastDate = r.timestamp
      }
    }

    this.statsObs.setValue({
      totalQuizzes: results.length,
      completedCategories: Array.from(categories),
      lastQuizDate: lastDate,
    })
  }
}
