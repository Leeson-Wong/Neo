/**
 * HistoryService — 历史记录持久化
 * BUSINESS_PHASE 服务，监听 'result:calculated' 自动保存
 */
import { Service, Observable, PreferenceRepository, eventBus, LogService } from 'neo'
import { QuizResult } from '../data/QuizModels'

export class HistoryService extends Service {
  private log = new LogService('HistoryService')
  private prefs: PreferenceRepository<QuizResult> | undefined
  private unsubs: (() => void)[] = []

  /** 历史记录 Observable */
  private historyObs = new Observable<QuizResult[]>([])

  getHistoryObservable(): Observable<QuizResult[]> { return this.historyObs }

  init() {
    this.log.info('HistoryService initialized')
  }

  async load(): Promise<boolean> {
    if (this.context) {
      this.prefs = new PreferenceRepository<QuizResult>('quiz_history', this.context)
      // 加载已有历史
      const all = await this.prefs.findAll()
      // 按时间倒序排列
      const sorted = all.sort((a, b) => b.timestamp - a.timestamp)
      this.historyObs.setValue(sorted)
    }

    // 监听结果计算完成事件，自动持久化
    const unsub = eventBus.on('result:calculated', (payload: Object) => {
      const result = payload as QuizResult
      this.saveResult(result)
    })
    this.unsubs.push(unsub)

    return true
  }

  async unload(): Promise<boolean> {
    this.unsubs.forEach(fn => fn())
    this.unsubs = []
    return true
  }

  /** 保存结果到持久化存储 */
  private async saveResult(result: QuizResult): Promise<void> {
    if (this.prefs) {
      await this.prefs.save(result.id, result)
      // 刷新列表
      const all = await this.prefs.findAll()
      const sorted = all.sort((a, b) => b.timestamp - a.timestamp)
      this.historyObs.setValue(sorted)
      this.log.info(`Result saved: ${result.type}`)
    }
  }

  /** 删除历史记录 */
  async deleteResult(id: string): Promise<void> {
    if (this.prefs) {
      await this.prefs.deleteById(id)
      const all = await this.prefs.findAll()
      const sorted = all.sort((a, b) => b.timestamp - a.timestamp)
      this.historyObs.setValue(sorted)
    }
  }

  /** 清空所有历史 */
  async clearAll(): Promise<void> {
    if (this.prefs) {
      await this.prefs.deleteAll()
      this.historyObs.setValue([])
    }
  }
}
