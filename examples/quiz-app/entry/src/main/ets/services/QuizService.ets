/**
 * QuizService — 答题引擎：会话管理、进度跟踪
 * BUSINESS_PHASE 服务，依赖 QuizDataService
 */
import { Service, Observable, eventBus, LogService } from 'neo'
import { Question, QuizProgress } from '../data/QuizModels'
import { QuizDataService } from './QuizDataService'

export class QuizService extends Service {
  private log = new LogService('QuizService')

  /** 当前题目 Observable */
  private currentQuestionObs = new Observable<Question | null>(null)
  /** 答题进度 Observable */
  private progressObs = new Observable<QuizProgress>({
    currentIndex: 0, totalQuestions: 0, answeredCount: 0, percent: 0
  })
  /** 已选选项 Observable */
  private selectedOptionObs = new Observable<string>('')

  /** 会话状态 */
  private categoryId: string = ''
  private questions: Question[] = []
  private currentIndex: number = 0
  private answers: Map<string, number> = new Map()

  get currentQuestionObservable() { return this.currentQuestionObs }
  get progressObservable() { return this.progressObs }
  get selectedOptionObservable() { return this.selectedOptionObs }

  init() {
    this.log.info('QuizService initialized')
  }

  /** 获取依赖的 QuizDataService */
  private getDataService(): QuizDataService | null {
    const found = this.depServices.find(s => s.tag === 'QuizDataService')
    return found ? (found as QuizDataService) : null
  }

  /** 开始答题 */
  startQuiz(categoryId: string): void {
    const quizDataService = this.getDataService()
    if (!quizDataService) {
      this.log.info('QuizDataService not found')
      return
    }

    this.categoryId = categoryId
    this.questions = quizDataService.getQuestions(categoryId)
    this.currentIndex = 0
    this.answers = new Map()

    this.selectedOptionObs.setValue('')
    this.emitCurrentQuestion()
    this.emitProgress()
    this.log.info(`Quiz started: ${categoryId}, ${this.questions.length} questions`)
  }

  /** 选择选项 */
  selectOption(optionId: string): void {
    this.selectedOptionObs.setValue(optionId)
  }

  /** 提交当前题目答案 */
  submitAnswer(): void {
    const selectedId = this.selectedOptionObs.getValue()
    if (!selectedId) return

    const question = this.questions[this.currentIndex]
    if (!question) return

    const option = question.options.find(o => o.id === selectedId)
    if (option) {
      this.answers.set(question.id, option.score)
    }

    this.currentIndex++

    if (this.currentIndex >= this.questions.length) {
      // 答题完成，发布事件
      this.log.info('Quiz completed!')
      const completedPayload = new Map<string, Object>()
      completedPayload.set('categoryId', this.categoryId)
      completedPayload.set('answers', this.answers as Object)
      completedPayload.set('questionCount', this.questions.length as Object)
      eventBus.emit('quiz:completed', completedPayload as Object)
      return
    }

    this.selectedOptionObs.setValue('')
    this.emitCurrentQuestion()
    this.emitProgress()
  }

  /** 获取当前答案 Map（供 ResultService 使用） */
  getAnswers(): Map<string, number> {
    return this.answers
  }

  /** 获取当前分类 ID */
  getCategoryId(): string {
    return this.categoryId
  }

  /** 获取题目列表 */
  getQuestions(): Question[] {
    return this.questions
  }

  private emitCurrentQuestion(): void {
    if (this.currentIndex < this.questions.length) {
      this.currentQuestionObs.setValue(this.questions[this.currentIndex])
    }
  }

  private emitProgress(): void {
    const total = this.questions.length
    const answered = this.answers.size
    const progress: QuizProgress = {
      currentIndex: this.currentIndex,
      totalQuestions: total,
      answeredCount: answered,
      percent: total > 0 ? Math.round((answered / total) * 100) : 0,
    }
    this.progressObs.setValue(progress)
  }
}
