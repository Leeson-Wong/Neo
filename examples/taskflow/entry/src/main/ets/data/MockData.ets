import { Priority, SyncStatus, createTask, createCategory } from './TaskModels'
import type { Task, Category } from './TaskModels'

export const MOCK_CATEGORIES: Category[] = [
  createCategory({ id: 'work', name: 'Work', color: '#3B82F6', icon: '💼' }),
  createCategory({ id: 'personal', name: 'Personal', color: '#10B981', icon: '🏠' }),
  createCategory({ id: 'health', name: 'Health', color: '#EF4444', icon: '💪' }),
  createCategory({ id: 'learning', name: 'Learning', color: '#F59E0B', icon: '📚' }),
  createCategory({ id: 'default', name: 'General', color: '#6B7280', icon: '📋' })
]

export const MOCK_TASKS: Task[] = [
  createTask({
    id: 'task_1', title: 'Design system architecture', description: 'Define the service layers and module boundaries',
    categoryId: 'work', priority: Priority.HIGH, dueDate: Date.now() + 86400000 * 2
  }),
  createTask({
    id: 'task_2', title: 'Weekly grocery shopping', description: 'Vegetables, fruits, dairy',
    categoryId: 'personal', priority: Priority.MEDIUM, dueDate: Date.now() + 86400000
  }),
  createTask({
    id: 'task_3', title: 'Morning run - 5K', description: 'Park route, target pace 6:00/km',
    categoryId: 'health', priority: Priority.LOW, completed: true, completedAt: Date.now() - 3600000
  }),
  createTask({
    id: 'task_4', title: 'Read ArkUI documentation', description: 'Focus on custom components and gestures',
    categoryId: 'learning', priority: Priority.MEDIUM, dueDate: Date.now() + 86400000 * 5
  }),
  createTask({
    id: 'task_5', title: 'Prepare sprint demo', description: 'Demo the new DI module integration',
    categoryId: 'work', priority: Priority.URGENT, dueDate: Date.now() + 86400000
  }),
  createTask({
    id: 'task_6', title: 'Book dentist appointment', description: 'Regular checkup',
    categoryId: 'health', priority: Priority.LOW
  })
]
