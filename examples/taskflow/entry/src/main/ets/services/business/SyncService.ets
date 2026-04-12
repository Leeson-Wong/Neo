import {
  Service, RetryPolicy, CircuitState, CoroutineScope,
  Scope, scopeManager, LogService, eventBus
} from 'neo'
import type { Task } from '../../data/TaskModels'
import { SyncStatus } from '../../data/TaskModels'

export class SyncService extends Service {
  override tag = 'SyncService'
  private log = new LogService('SyncService')

  private retryPolicy: RetryPolicy = new RetryPolicy({
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
    retryableErrors: ['NETWORK_ERROR', 'TIMEOUT', 'SERVER_ERROR'],
    circuitThreshold: 5,
    circuitResetTime: 30000
  })

  private coroutineScope: CoroutineScope | null = null
  private syncInterval: string = ''

  init(): void {
    this.log.info('SyncService initialized')
  }

  override async load(): Promise<boolean> {
    // Create a scope for async task management
    const scope = scopeManager.createScope('SyncScope')
    this.coroutineScope = new CoroutineScope(scope)

    // Schedule periodic sync (every 5 minutes)
    const schedulerSvc = this.depServices.find(s => s.tag === 'SchedulerService')
    if (schedulerSvc) {
      this.syncInterval = (schedulerSvc as unknown as {
        scheduleInterval(name: string, ms: number, cb: () => void): string
      }).scheduleInterval('sync', 300000, () => {
        this.syncAll()
      })
    }

    this.log.info('SyncService loaded with retry policy and coroutine scope')
    return true
  }

  override async unload(): Promise<boolean> {
    if (this.syncInterval) {
      const schedulerSvc = this.depServices.find(s => s.tag === 'SchedulerService')
      if (schedulerSvc) {
        (schedulerSvc as unknown as { cancel(name: string): boolean }).cancel(this.syncInterval)
      }
    }
    this.coroutineScope?.cancelAll()
    await scopeManager.removeScope('SyncScope')
    return true
  }

  async syncTask(task: Task): Promise<boolean> {
    try {
      return await this.retryPolicy.execute<boolean>(async () => {
        // Simulate network sync
        this.log.info(`Syncing task: ${task.id}`)
        await this.simulateNetworkCall()

        eventBus.emit('sync:taskSynced', { taskId: task.id, status: SyncStatus.SYNCED })
        return true
      })
    } catch (err) {
      this.log.error(`Sync failed for task ${task.id}: ${err}`)
      eventBus.emit('sync:taskFailed', { taskId: task.id, error: String(err) })
      return false
    }
  }

  async syncAll(): Promise<number> {
    const taskSvc = this.depServices.find(s => s.tag === 'TaskService')
    if (!taskSvc) return 0

    const tasks = (taskSvc as unknown as { getAllTasks(): Task[] }).getAllTasks()
    const pendingTasks = tasks.filter(t => t.syncStatus !== SyncStatus.SYNCED)
    let syncedCount = 0

    if (this.coroutineScope) {
      // Use CoroutineScope for concurrent sync
      for (const task of pendingTasks) {
        this.coroutineScope.launch(async () => {
          const success = await this.syncTask(task)
          if (success) syncedCount++
        })
      }
      await this.coroutineScope.joinAll()
    }

    eventBus.emit('sync:completed', { synced: syncedCount, total: pendingTasks.length })
    this.log.info(`Sync completed: ${syncedCount}/${pendingTasks.length}`)
    return syncedCount
  }

  getCircuitState(): CircuitState {
    return this.retryPolicy.getState()
  }

  getConsecutiveFailures(): number {
    return this.retryPolicy.getConsecutiveFailures()
  }

  resetCircuit(): void {
    this.retryPolicy.reset()
  }

  private async simulateNetworkCall(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      // Simulate occasional failures for demo
      const shouldFail = Math.random() < 0.2
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error('NETWORK_ERROR'))
        } else {
          resolve()
        }
      }, 200)
    })
  }
}
