import { Service, CacheService, createPhase, LogService } from 'neo'
import { MOCK_TASKS } from '../../data/MockData'
import type { Task } from '../../data/TaskModels'

// Custom phase for cache warming — runs between GLOBAL and BUSINESS
const CACHE_PHASE = createPhase({
  name: 'CACHE',
  priority: 15,
  waitForComplete: false,
  description: 'Cache pre-warming'
})

export { CACHE_PHASE }

export class CacheWarmService extends Service {
  override tag = 'CacheWarmService'
  private log = new LogService('CacheWarmService')
  private cacheService: CacheService = new CacheService(100, 600000)

  init(): void {
    this.log.info('CacheWarmService initializing')
  }

  override async load(): Promise<boolean> {
    // Warm cache with mock data
    for (const task of MOCK_TASKS) {
      this.cacheService.set<Task>(`task:${task.id}`, task, 600000)
    }
    this.log.info(`Cache warmed with ${MOCK_TASKS.length} tasks`)

    // Set general stats cache
    this.cacheService.set('stats:total', MOCK_TASKS.length, 300000)
    this.cacheService.set('stats:completed', MOCK_TASKS.filter(t => t.completed).length, 300000)

    return true
  }

  getCacheService(): CacheService {
    return this.cacheService
  }
}
