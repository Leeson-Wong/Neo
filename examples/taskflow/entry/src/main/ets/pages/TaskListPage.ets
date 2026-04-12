import { serviceManager, StateBinder, Observable, eventBus } from 'neo'
import { TaskItem } from '../components/TaskItem'
import { EmptyState } from '../components/EmptyState'
import type { Task } from '../data/TaskModels'
import { SyncStatus } from '../data/TaskModels'

@Component
export struct TaskListPage {
  @State tasks: Task[] = []
  @State filter: string = 'all'
  @State isLoading: boolean = true
  private unbinds: (() => void)[] = []

  aboutToAppear() {
    const taskSvc = serviceManager.get<{
      getTasksObservable(): Observable<Task[]>
      getFilterObservable(): Observable<string>
      getFilteredTasks(): Task[]
      getAllTasks(): Task[]
    }>('TaskService')

    if (taskSvc) {
      // Bind reactive state via StateBinder
      const unbindTasks = StateBinder.bind<Task[]>(
        taskSvc.getTasksObservable(), this, 'tasks'
      )
      const unbindFilter = StateBinder.bind<string>(
        taskSvc.getFilterObservable(), this, 'filter'
      )
      this.unbinds.push(unbindTasks, unbindFilter)

      // Initial load
      this.tasks = taskSvc.getFilteredTasks()
      this.isLoading = false
    }

    // Listen for sync events via EventBus
    eventBus.on('sync:completed', (payload: Object) => {
      console.info(`Sync completed: ${JSON.stringify(payload)}`)
    })
  }

  aboutToDisappear() {
    this.unbinds.forEach(fn => fn())
    eventBus.offAll('sync:completed')
  }

  build() {
    Column() {
      // Filter bar
      Row() {
        ForEach(['all', 'active', 'completed'], (item: string) => {
          Button(item.charAt(0).toUpperCase() + item.slice(1))
            .fontSize(14)
            .backgroundColor(this.filter === item ? '#3B82F6' : '#E5E7EB')
            .fontColor(this.filter === item ? '#FFFFFF' : '#374151')
            .borderRadius(16)
            .padding({ left: 12, right: 12, top: 6, bottom: 6 })
            .onClick(() => {
              const taskSvc = serviceManager.get<{ setFilter(f: string): void }>('TaskService')
              taskSvc?.setFilter(item)
            })
        })
      }
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .padding(12)

      if (this.isLoading) {
        LoadingProgress()
          .width(48)
          .height(48)
          .color('#3B82F6')
      } else if (this.tasks.length === 0) {
        EmptyState({ message: 'No tasks yet. Tap + to create one!' })
      } else {
        List({ space: 8 }) {
          ForEach(this.tasks, (task: Task) => {
            ListItem() {
              TaskItem({
                task: task,
                onToggle: () => {
                  const taskSvc = serviceManager.get<{ toggleComplete(id: string): Promise<void> }>('TaskService')
                  taskSvc?.toggleComplete(task.id)
                },
                onDelete: () => {
                  const taskSvc = serviceManager.get<{ deleteTask(id: string): Promise<void> }>('TaskService')
                  taskSvc?.deleteTask(task.id)
                }
              })
            }
          }, (task: Task) => task.id)
        }
        .width('100%')
        .layoutWeight(1)
        .padding({ left: 16, right: 16 })
      }

      // FAB - Add task
      Button('+')
        .width(56)
        .height(56)
        .fontSize(28)
        .borderRadius(28)
        .backgroundColor('#3B82F6')
        .fontColor('#FFFFFF')
        .position({ x: '80%', y: '85%' })
        .onClick(() => {
          // Navigate to task detail for new task
          const navSvc = serviceManager.get<{ push(route: string): void }>('NavService')
          navSvc?.push('taskDetail')
        })
    }
    .width('100%')
    .height('100%')
  }
}
