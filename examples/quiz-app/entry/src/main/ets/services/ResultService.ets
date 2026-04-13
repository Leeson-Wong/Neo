/**
 * ResultService — 结果计算服务
 * BUSINESS_PHASE 服务，监听 EventBus 'quiz:completed' 计算结果
 */
import { Service, Observable, eventBus, LogService } from 'neo'
import {
  QuizResult, DimensionScore, Question, Dimension
} from '../data/QuizModels'
import {
  getDimensionsByCategory,
  MBTI_DESCRIPTIONS, EQ_DESCRIPTIONS, CAREER_DESCRIPTIONS
} from '../data/QuizCatalog'
import { QuizDataService } from './QuizDataService'

interface QuizCompletedPayload {
  categoryId: string
  answers: Map<string, number>
  questionCount: number
}

export class ResultService extends Service {
  private log = new LogService('ResultService')

  /** 结果 Observable */
  private resultObs = new Observable<QuizResult | null>(null)

  private unsubs: (() => void)[] = []

  getResultObservable(): Observable<QuizResult | null> { return this.resultObs }

  init() {
    this.log.info('ResultService initialized, subscribing to quiz:completed')
  }

  async load(): Promise<boolean> {
    // 监听答题完成事件
    const unsub = eventBus.on('quiz:completed', (payload: Object) => {
      const data = payload as QuizCompletedPayload
      this.calculateResult(data)
    })
    this.unsubs.push(unsub)
    return true
  }

  async unload(): Promise<boolean> {
    this.unsubs.forEach(fn => fn())
    this.unsubs = []
    return true
  }

  /** 获取依赖的 QuizDataService */
  private getDataService(): QuizDataService | null {
    const found = this.depServices.find(s => s.tag === 'QuizDataService')
    return found ? (found as QuizDataService) : null
  }

  /** 计算结果 */
  private calculateResult(data: QuizCompletedPayload): void {
    const categoryId = data.categoryId
    const answers = data.answers
    const dimensions = getDimensionsByCategory(categoryId)

    if (categoryId === 'mbti') {
      this.calculateMBTI(categoryId, answers, dimensions)
    } else if (categoryId === 'eq') {
      this.calculateEQ(categoryId, answers, dimensions)
    } else if (categoryId === 'career') {
      this.calculateCareer(categoryId, answers, dimensions)
    }
  }

  /** MBTI 结果计算 */
  private calculateMBTI(
    categoryId: string,
    answers: Map<string, number>,
    dimensions: Dimension[]
  ): void {
    const dimensionScores: DimensionScore[] = []
    let typeStr = ''
    const quizDataService = this.getDataService()

    for (const dim of dimensions) {
      let totalScore = 0
      let questionCount = 0

      if (quizDataService) {
        const questions = quizDataService.getQuestions(categoryId)
        for (const q of questions) {
          if (q.dimension === dim.key) {
            const score = answers.get(q.id)
            if (score !== undefined) {
              totalScore += score
              questionCount++
            }
          }
        }
      }

      // 正分倾向 left，负分倾向 right
      const leftScore = totalScore > 0 ? totalScore : 0
      const rightScore = totalScore < 0 ? Math.abs(totalScore) : 0
      const tendency = totalScore >= 0 ? 'left' : 'right'

      dimensionScores.push({
        key: dim.key,
        name: dim.name,
        leftLabel: dim.leftLabel,
        rightLabel: dim.rightLabel,
        leftScore: leftScore,
        rightScore: rightScore,
        tendency: tendency,
      })

      // 构建 MBTI 类型字符串
      if (dim.key === 'EI') typeStr += totalScore >= 0 ? 'E' : 'I'
      else if (dim.key === 'SN') typeStr += totalScore >= 0 ? 'S' : 'N'
      else if (dim.key === 'TF') typeStr += totalScore >= 0 ? 'T' : 'F'
      else if (dim.key === 'JP') typeStr += totalScore >= 0 ? 'J' : 'P'
    }

    const summary = MBTI_DESCRIPTIONS[typeStr] ?? '独特的性格类型，融合了多种特质。'

    const result: QuizResult = {
      id: `result_${Date.now()}`,
      categoryId: categoryId,
      categoryName: 'MBTI 性格测试',
      dimensions: dimensionScores,
      summary: summary,
      type: typeStr,
      timestamp: Date.now(),
    }

    this.resultObs.setValue(result)
    this.log.info(`MBTI result: ${typeStr}`)

    // 发布结果计算完成事件
    eventBus.emit('result:calculated', result as Object)
  }

  /** 情商结果计算 */
  private calculateEQ(
    categoryId: string,
    answers: Map<string, number>,
    dimensions: Dimension[]
  ): void {
    const dimensionScores: DimensionScore[] = []
    let totalScore = 0
    const quizDataService = this.getDataService()

    for (const dim of dimensions) {
      let dimScore = 0
      let maxScore = 0

      if (quizDataService) {
        const questions = quizDataService.getQuestions(categoryId)
        for (const q of questions) {
          if (q.dimension === dim.key) {
            const score = answers.get(q.id)
            if (score !== undefined) {
              dimScore += score
            }
            maxScore += 2  // 每题最高 2 分
          }
        }
      }

      const percent = maxScore > 0 ? Math.round((dimScore / maxScore) * 100) : 0
      totalScore += dimScore

      dimensionScores.push({
        key: dim.key,
        name: dim.name,
        leftLabel: dim.leftLabel,
        rightLabel: dim.rightLabel,
        leftScore: maxScore - dimScore,
        rightScore: dimScore,
        tendency: percent >= 60 ? 'right' : 'left',
      })
    }

    const level = totalScore >= 25 ? 'high' : totalScore >= 15 ? 'medium' : 'low'
    const summary = EQ_DESCRIPTIONS[level] ?? '继续加油提升情商吧！'

    const result: QuizResult = {
      id: `result_${Date.now()}`,
      categoryId: categoryId,
      categoryName: '情商测试',
      dimensions: dimensionScores,
      summary: summary,
      type: level,
      timestamp: Date.now(),
    }

    this.resultObs.setValue(result)
    eventBus.emit('result:calculated', result as Object)
  }

  /** 职业倾向结果计算 */
  private calculateCareer(
    categoryId: string,
    answers: Map<string, number>,
    dimensions: Dimension[]
  ): void {
    const dimensionScores: DimensionScore[] = []
    let topDim = ''
    let topScore = -1
    const quizDataService = this.getDataService()

    for (const dim of dimensions) {
      let dimScore = 0
      let maxScore = 0

      if (quizDataService) {
        const questions = quizDataService.getQuestions(categoryId)
        for (const q of questions) {
          if (q.dimension === dim.key) {
            const score = answers.get(q.id)
            if (score !== undefined) {
              dimScore += score
            }
            maxScore += 2
          }
        }
      }

      if (dimScore > topScore) {
        topScore = dimScore
        topDim = dim.key
      }

      dimensionScores.push({
        key: dim.key,
        name: dim.name,
        leftLabel: dim.leftLabel,
        rightLabel: dim.rightLabel,
        leftScore: maxScore - dimScore,
        rightScore: dimScore,
        tendency: dimScore >= maxScore / 2 ? 'right' : 'left',
      })
    }

    const summary = CAREER_DESCRIPTIONS[topDim] ?? '你拥有多方面的潜力！'

    const result: QuizResult = {
      id: `result_${Date.now()}`,
      categoryId: categoryId,
      categoryName: '职业倾向测试',
      dimensions: dimensionScores,
      summary: summary,
      type: topDim,
      timestamp: Date.now(),
    }

    this.resultObs.setValue(result)
    eventBus.emit('result:calculated', result as Object)
  }
}
