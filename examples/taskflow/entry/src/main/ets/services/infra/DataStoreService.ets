import {
  Service, MemoryRepository, RdbRepository, PreferenceRepository,
  CompositeRepository, CacheService, LogService
} from 'neo'
import type { DataRepository } from 'neo'
import type { Task, Category } from '../../data/TaskModels'

export class DataStoreService extends Service {
  override tag = 'DataStoreService'
  private log = new LogService('DataStoreService')

  private taskMemoryRepo: MemoryRepository<Task> = new MemoryRepository<Task>()
  private taskRdbRepo: RdbRepository<Task> | null = null
  private categoryMemoryRepo: MemoryRepository<Category> = new MemoryRepository<Category>()
  private categoryPrefRepo: PreferenceRepository<Category> | null = null
  private cacheService: CacheService = new CacheService(200, 300000)

  // Composite repository: Memory → Rdb for tasks
  private taskCompositeRepo: CompositeRepository<Task> | null = null
  private categoryCompositeRepo: CompositeRepository<Category> | null = null

  init(): void {
    this.log.info('DataStoreService initializing')
  }

  override async load(): Promise<boolean> {
    if (!this.context) return false

    // Initialize RDB for tasks
    this.taskRdbRepo = new RdbRepository<Task>('tasks', this.context)

    // Initialize Preference for categories
    this.categoryPrefRepo = new PreferenceRepository<Category>('categories', this.context)

    // Build composite: Memory → Rdb for tasks
    this.taskCompositeRepo = new CompositeRepository<Task>([
      this.taskMemoryRepo,
      this.taskRdbRepo
    ])

    // Build composite: Memory → Preference for categories
    this.categoryCompositeRepo = new CompositeRepository<Category>([
      this.categoryMemoryRepo,
      this.categoryPrefRepo
    ])

    this.log.info('Data repositories initialized')
    return true
  }

  getTaskRepository(): DataRepository<Task> {
    return this.taskCompositeRepo ?? this.taskMemoryRepo
  }

  getCategoryRepository(): DataRepository<Category> {
    return this.categoryCompositeRepo ?? this.categoryMemoryRepo
  }

  getMemoryTaskRepo(): MemoryRepository<Task> {
    return this.taskMemoryRepo
  }

  getCacheService(): CacheService {
    return this.cacheService
  }
}
