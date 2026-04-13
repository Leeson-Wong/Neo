// ========== AnalyticsService — FEATURE_PHASE ==========
import { Service, Observable } from 'neo'
import { AnalyticsEvent } from '../../data/Models'
import { MockApi } from '../../data/MockApi'

export class AnalyticsService extends Service {
  override tag = 'AnalyticsService'
  private sessionId = MockApi.generateId()
  private eventQueue: AnalyticsEvent[] = []

  override init(): void {}

  async load(): Promise<boolean> {
    return true
  }

  track(name: string, params?: Record<string, string | number | boolean>): void {
    const event: AnalyticsEvent = {
      name,
      params: params ?? {},
      timestamp: Date.now(),
      sessionId: this.sessionId,
    }
    this.eventQueue.push(event)
    console.info(`[Analytics] ${name}`, JSON.stringify(params ?? {}))
  }

  async flush(): Promise<void> {
    // Mock: send batch to analytics backend
    const batch = [...this.eventQueue]
    this.eventQueue = []
    await MockApi.delay(100)
    console.info(`[Analytics] Flushed ${batch.length} events`)
  }

  getSessionId(): string {
    return this.sessionId
  }

  getPendingCount(): number {
    return this.eventQueue.length
  }
}
