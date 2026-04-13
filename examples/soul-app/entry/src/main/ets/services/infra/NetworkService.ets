// ========== NetworkService — GLOBAL_PHASE ==========
import { Service, Observable } from 'neo'
import { MockApi } from '../../data/MockApi'

export class NetworkService extends Service {
  override tag = 'NetworkService'
  private onlineObs = new Observable<boolean>(true)
  private latencyObs = new Observable<number>(0)
  private retryPolicy = { maxRetries: 3, baseDelay: 1000 }

  override init(): void {}

  async load(): Promise<boolean> {
    this.onlineObs.setValue(true)
    return true
  }

  isOnline(): boolean {
    return this.onlineObs.getValue()
  }

  setOnline(online: boolean): void {
    this.onlineObs.setValue(online)
  }

  getLatency(): number {
    return this.latencyObs.getValue()
  }

  async request<T>(url: string, mockData: T, options?: {
    delay?: number
    errorRate?: number
  }): Promise<T> {
    if (!this.onlineObs.getValue()) {
      throw new Error('Network offline')
    }
    const start = Date.now()
    const result = await MockApi.call(mockData, options)
    this.latencyObs.setValue(Date.now() - start)
    return result
  }

  async requestWithRetry<T>(url: string, mockData: T, retries?: number): Promise<T> {
    const maxRetries = retries ?? this.retryPolicy.maxRetries
    let lastError: Error = new Error('Unknown error')
    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await this.request(url, mockData, { errorRate: 0.1 })
      } catch (e) {
        lastError = e as Error
        if (i < maxRetries) {
          await new Promise(r => setTimeout(r, this.retryPolicy.baseDelay * (i + 1)))
        }
      }
    }
    throw lastError
  }

  getOnlineObservable(): Observable<boolean> {
    return this.onlineObs
  }
}
