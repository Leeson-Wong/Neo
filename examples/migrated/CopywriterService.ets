/**
 * 迁移示例：文案 App → ark-layer v0.3
 *
 * 变更点：Service → ark-layer Service, StorageService → PreferenceRepository,
 *         添加 StateBinder 响应式, EventBus 通知
 */
import {
  Service, serviceManager, StateBinder, PreferenceRepository,
  BUSINESS_PHASE, ArkLayerModule, eventBus, LogService
} from 'ark-layer'

interface CopyItem {
  id: string
  title: string
  content: string
  category: string
  createdAt: number
}

export class CopywriterService extends Service {
  private log = new LogService('CopywriterService')
  private repo: PreferenceRepository<string> | undefined
  private history: CopyItem[] = []
  private historyObs = new StateBinder.Observable<CopyItem[]>([])

  getHistoryObservable() { return this.historyObs }

  constructor(services: Service[]) { super(services) }

  init() {
    this.repo = new PreferenceRepository<string>('copywriter', this.context!)
    this.log.info('Initialized')
  }

  async load(): Promise<boolean> {
    if (this.repo) {
      const json = await this.repo.findById('history')
      if (json) this.history = JSON.parse(json)
    }
    this.historyObs.setValue(this.history)
    return true
  }

  async unload(): Promise<boolean> {
    await this.saveHistory()
    return true
  }

  async addCopy(title: string, content: string, category: string): Promise<void> {
    const item: CopyItem = { id: String(Date.now()), title, content, category, createdAt: Date.now() }
    this.history.unshift(item)
    this.historyObs.setValue([...this.history])
    await this.saveHistory()
    eventBus.emit('copy:created', item as Object)
  }

  async deleteCopy(id: string): Promise<void> {
    this.history = this.history.filter(c => c.id !== id)
    this.historyObs.setValue([...this.history])
    await this.saveHistory()
  }

  getHistory(): CopyItem[] { return this.history }

  private async saveHistory(): Promise<void> {
    if (this.repo) {
      await this.repo.save('history', JSON.stringify(this.history))
    }
  }
}

export const copywriterModule = new ArkLayerModule('CopywriterApp', [
  { tag: 'CopywriterService', phase: BUSINESS_PHASE, factory: () => new CopywriterService([]) },
])
