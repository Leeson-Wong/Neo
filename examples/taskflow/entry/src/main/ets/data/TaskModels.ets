// TaskFlow data models

export enum Priority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  URGENT = 4
}

export enum SyncStatus {
  LOCAL = 'local',
  SYNCING = 'syncing',
  SYNCED = 'synced',
  FAILED = 'failed'
}

export interface Task {
  id: string
  title: string
  description: string
  categoryId: string
  priority: Priority
  completed: boolean
  createdAt: number
  dueDate: number
  completedAt: number
  syncStatus: SyncStatus
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string
  taskCount: number
}

export function createTask(partial: Partial<Task>): Task {
  return {
    id: partial.id ?? `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title: partial.title ?? '',
    description: partial.description ?? '',
    categoryId: partial.categoryId ?? 'default',
    priority: partial.priority ?? Priority.MEDIUM,
    completed: partial.completed ?? false,
    createdAt: partial.createdAt ?? Date.now(),
    dueDate: partial.dueDate ?? 0,
    completedAt: partial.completedAt ?? 0,
    syncStatus: partial.syncStatus ?? SyncStatus.LOCAL
  }
}

export function createCategory(partial: Partial<Category>): Category {
  return {
    id: partial.id ?? `cat_${Date.now()}`,
    name: partial.name ?? '',
    color: partial.color ?? '#3B82F6',
    icon: partial.icon ?? '📋',
    taskCount: partial.taskCount ?? 0
  }
}
