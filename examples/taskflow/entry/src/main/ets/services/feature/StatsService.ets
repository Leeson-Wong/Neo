import {
  Service, AnalyticsService, consoleAnalyticsBackend,
  ConverterService, LogService
} from 'neo'
import type { Task } from '../../data/TaskModels'
import { Priority } from '../../data/TaskModels'

export class StatsService extends Service {
  override tag = 'StatsService'
  private log = new LogService('StatsService')

  private analyticsService: AnalyticsService = new AnalyticsService(50, 30000)
  private converterService: ConverterService = new ConverterService()

  init(): void {
    // Setup analytics with console backend
    this.analyticsService.addBackend(consoleAnalyticsBackend)
    this.analyticsService.startAutoFlush()

    // Register type converters for priority and dates
    this.converterService
      .registerBuiltins()
      .register('Priority', 'string', (value: Object) => {
        const p = value as Priority
        const names = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
        return names[p - 1] ?? 'UNKNOWN'
      })
      .register('string', 'Priority', (value: Object) => {
        const names = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
        const idx = names.indexOf(value as string)
        return idx >= 0 ? idx + 1 : Priority.MEDIUM
      })
      .register('number', 'dateString', (value: Object) => {
        return new Date(value as number).toLocaleDateString()
      })

    this.log.info('StatsService initialized')
  }

  override async load(): Promise<boolean> {
    this.analyticsService.newSession()
    return true
  }

  trackEvent(name: string, params?: Record<string, Object>): void {
    this.analyticsService.track(name, params)
  }

  trackTaskAction(action: string, task: Task): void {
    const priorityStr = this.converterService.convert(task.priority as Object, 'string')
    this.analyticsService.track(`task:${action}`, {
      taskId: task.id,
      category: task.categoryId,
      priority: priorityStr
    })
  }

  convertPriorityToString(priority: Priority): string {
    return this.converterService.convert(priority as Object, 'string') as string
  }

  convertTimestamp(timestamp: number): string {
    if (timestamp <= 0) return '—'
    return this.converterService.convert(timestamp as Object, 'dateString') as string
  }

  getStats(): Record<string, number> {
    const taskSvc = this.depServices.find(s => s.tag === 'TaskService')
    if (!taskSvc) return {}

    const tasks = (taskSvc as unknown as { getAllTasks(): Task[] }).getAllTasks()
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      active: tasks.filter(t => !t.completed).length,
      urgent: tasks.filter(t => t.priority === Priority.URGENT).length,
      high: tasks.filter(t => t.priority === Priority.HIGH).length,
      overdue: tasks.filter(t => !t.completed && t.dueDate > 0 && t.dueDate < Date.now()).length
    }
  }

  override async unload(): Promise<boolean> {
    await this.analyticsService.flush()
    this.analyticsService.stopAutoFlush()
    return true
  }
}
