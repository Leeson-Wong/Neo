/**
 * QuizDataService — 题库数据加载 + 缓存
 * GLOBAL_PHASE 服务
 */
import { Service, Observable, CacheService, LogService } from 'neo'
import { QuizCategory, Question } from '../data/QuizModels'
import { CATEGORIES, getQuestionsByCategory } from '../data/QuizCatalog'

export class QuizDataService extends Service {
  private log = new LogService('QuizDataService')
  private cache = new CacheService(50, 300000)

  /** 分类列表 Observable */
  private categoriesObs = new Observable<QuizCategory[]>([])

  getCategoriesObservable(): Observable<QuizCategory[]> {
    return this.categoriesObs
  }

  init() {
    this.log.info('QuizDataService initialized')
  }

  async load(): Promise<boolean> {
    this.log.info('Loading quiz catalog...')
    // 加载分类列表（可从缓存恢复）
    const cached = this.cache.get<QuizCategory[]>('categories')
    if (cached !== undefined) {
      this.categoriesObs.setValue(cached)
    } else {
      this.categoriesObs.setValue(CATEGORIES)
      this.cache.set('categories', CATEGORIES)
    }
    return true
  }

  async unload(): Promise<boolean> {
    this.cache.clear()
    return true
  }

  /** 获取某个分类的题目列表（带缓存） */
  getQuestions(categoryId: string): Question[] {
    const cacheKey = `questions_${categoryId}`
    const cached = this.cache.get<Question[]>(cacheKey)
    if (cached !== undefined) {
      return cached
    }
    const questions = getQuestionsByCategory(categoryId)
    if (questions.length > 0) {
      this.cache.set(cacheKey, questions)
    }
    return questions
  }

  /** 获取单个分类信息 */
  getCategoryById(id: string): QuizCategory | undefined {
    const categories: QuizCategory[] = this.categoriesObs.getValue()
    const found: QuizCategory | undefined = categories.find((c: QuizCategory) => c.id === id)
    return found
  }
}
