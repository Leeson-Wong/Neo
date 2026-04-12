import {
  Service, Observable, eventBus, LogService,
  InterceptorChain, SerializationService
} from 'neo'
import type { Task } from '../../data/TaskModels'
import { createTask, SyncStatus } from '../../data/TaskModels'

export class TaskService extends Service {
  override tag = 'TaskService'
  private log = new LogService('TaskService')
  private serializer: SerializationService = new SerializationService().registerBuiltins()

  // Reactive state via Observable
  private tasksObs: Observable<Task[]> = new Observable<Task[]>([])
  private filterObs: Observable<string> = new Observable<string>('all')

  private interceptorChain: InterceptorChain | null = null

  init(): void {
    this.log.info('TaskService initialized')
  }

  override async load(): Promise<boolean> {
    // Get interceptor chain from AppLogService dependency
    const logSvc = this.depServices.find(s => s.tag === 'AppLogService')
    if (logSvc && typeof (logSvc as Record<string, Object>)['getInterceptorChain'] === 'function') {
      this.interceptorChain = (logSvc as unknown as { getInterceptorChain(): InterceptorChain }).getInterceptorChain()
    }

    // Load tasks from DataStoreService
    const dataStore = this.depServices.find(s => s.tag === 'DataStoreService')
    if (dataStore) {
      const repo = (dataStore as unknown as { getTaskRepository(): { findAll(): Promise<Task[]> } }).getTaskRepository()
      const tasks = await repo.findAll()
      if (tasks.length > 0) {
        this.tasksObs.setValue(tasks)
      }
    }

    this.log.info(`TaskService loaded with ${this.tasksObs.getValue().length} tasks`)
    return true
  }

  getTasksObservable(): Observable<Task[]> {
    return this.tasksObs
  }

  getFilterObservable(): Observable<string> {
    return this.filterObs
  }

  getAllTasks(): Task[] {
    return this.tasksObs.getValue()
  }

  setFilter(filter: string): void {
    this.filterObs.setValue(filter)
    eventBus.emit('task:filterChanged', { filter })
  }

  async addTask(partial: Partial<Task>): Promise<Task> {
    const task = createTask(partial)
    const execute = async (): Promise<Task> => {
      const tasks = [...this.tasksObs.getValue(), task]
      this.tasksObs.setValue(tasks)
      this.persistTasks()

      eventBus.emit('task:added', { task })
      eventBus.emit('task:countChanged', { count: tasks.length })

      this.log.info(`Task added: ${task.title}`)
      return task
    }

    if (this.interceptorChain) {
      return await this.interceptorChain.execute('TaskService', 'addTask', execute, [partial])
    }
    return await execute()
  }

  async updateTask(task: Task): Promise<void> {
    const execute = async (): Promise<void> => {
      const tasks = this.tasksObs.getValue().map(t => t.id === task.id ? task : t)
      this.tasksObs.setValue(tasks)
      this.persistTasks()

      eventBus.emit('task:updated', { task })
    }

    if (this.interceptorChain) {
      await this.interceptorChain.execute('TaskService', 'updateTask', execute, [task])
    } else {
      await execute()
    }
  }

  async toggleComplete(taskId: string): Promise<void> {
    const tasks = this.tasksObs.getValue()
    const task = tasks.find(t => t.id === taskId)
    if (!task) return

    const updated: Task = {
      ...task,
      completed: !task.completed,
      completedAt: !task.completed ? Date.now() : 0,
      syncStatus: SyncStatus.LOCAL
    }
    await this.updateTask(updated)

    eventBus.emit('task:completed', { task: updated, completed: updated.completed })
  }

  async deleteTask(taskId: string): Promise<void> {
    const execute = async (): Promise<void> => {
      const tasks = this.tasksObs.getValue().filter(t => t.id !== taskId)
      this.tasksObs.setValue(tasks)
      this.persistTasks()

      eventBus.emit('task:deleted', { taskId })
      eventBus.emit('task:countChanged', { count: tasks.length })
    }

    if (this.interceptorChain) {
      await this.interceptorChain.execute('TaskService', 'deleteTask', execute, [taskId])
    } else {
      await execute()
    }
  }

  getTaskById(id: string): Task | undefined {
    return this.tasksObs.getValue().find(t => t.id === id)
  }

  getFilteredTasks(): Task[] {
    const filter = this.filterObs.getValue()
    const tasks = this.tasksObs.getValue()
    if (filter === 'all') return tasks
    if (filter === 'completed') return tasks.filter(t => t.completed)
    if (filter === 'active') return tasks.filter(t => !t.completed)
    return tasks.filter(t => t.categoryId === filter)
  }

  // Serialize tasks for persistence
  serializeTasks(): string {
    return this.serializer.stringify(this.tasksObs.getValue())
  }

  private persistTasks(): void {
    const dataStore = this.depServices.find(s => s.tag === 'DataStoreService')
    if (!dataStore) return

    const repo = (dataStore as unknown as { getMemoryTaskRepo(): { saveAll(items: Object[]): Promise<void> } }).getMemoryTaskRepo()
    const items = this.tasksObs.getValue().map(t => ({ id: t.id, entity: t }))
    repo.saveAll(items)
  }
}
