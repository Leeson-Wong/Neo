import {
  serviceManager, StateBinder, Scope, scopeManager,
  eventBus, LogService
} from 'neo'
import type { Task } from '../data/TaskModels'
import { Priority, SyncStatus, createTask } from '../data/TaskModels'

@Entry
@Component
export struct TaskDetailPage {
  @State title: string = ''
  @State description: string = ''
  @State categoryId: string = 'default'
  @State priority: Priority = Priority.MEDIUM
  @State dueDate: string = ''
  @State errors: string[] = []
  @State isEdit: boolean = false
  @State taskId: string = ''

  private pageScope: Scope | null = null
  private unbinds: (() => void)[] = []
  private log = new LogService('TaskDetailPage')

  aboutToAppear() {
    // Create page-level scope for lifecycle management
    this.pageScope = scopeManager.createScope('taskDetail')

    // Listen for task events via EventBus within this scope
    const unsub = eventBus.on('task:updated', (payload: Object) => {
      this.log.info('Received task update event')
    })
    this.unbinds.push(unsub)
  }

  aboutToDisappear() {
    this.unbinds.forEach(fn => fn())
    this.pageScope?.close()
    scopeManager.removeScope('taskDetail')
  }

  private validate(): boolean {
    this.errors = []
    const validationMgr = serviceManager.get<{
      validateTask(data: Record<string, Object>): Object[]
    }>('ValidationMgr')

    if (validationMgr) {
      const results = validationMgr.validateTask({
        title: this.title,
        description: this.description,
        categoryId: this.categoryId,
        dueDate: this.dueDate ? new Date(this.dueDate).getTime() : 0
      })
      if (results.length > 0) {
        this.errors = results.map((e: Object) => (e as Record<string, string>)['message'] ?? 'Validation error')
        return false
      }
    }

    if (!this.title.trim()) {
      this.errors.push('Title is required')
      return false
    }
    return true
  }

  private async saveTask(): Promise<void> {
    if (!this.validate()) return

    const taskSvc = serviceManager.get<{
      addTask(p: Partial<Task>): Promise<Task>
      updateTask(t: Task): Promise<void>
      getTaskById(id: string): Task | undefined
    }>('TaskService')

    if (!taskSvc) return

    if (this.isEdit) {
      const existing = taskSvc.getTaskById(this.taskId)
      if (existing) {
        await taskSvc.updateTask({
          ...existing,
          title: this.title,
          description: this.description,
          categoryId: this.categoryId,
          priority: this.priority,
          dueDate: this.dueDate ? new Date(this.dueDate).getTime() : 0
        })
      }
    } else {
      await taskSvc.addTask({
        title: this.title,
        description: this.description,
        categoryId: this.categoryId,
        priority: this.priority,
        dueDate: this.dueDate ? new Date(this.dueDate).getTime() : 0,
        syncStatus: SyncStatus.LOCAL
      })
    }

    const navSvc = serviceManager.get<{ back(): void }>('NavService')
    navSvc?.back()
  }

  build() {
    Scroll() {
      Column({ space: 16 }) {
        Text(this.isEdit ? 'Edit Task' : 'New Task')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .margin({ top: 16 })

        // Validation errors
        if (this.errors.length > 0) {
          Column({ space: 4 }) {
            ForEach(this.errors, (err: string) => {
              Text(err)
                .fontSize(12)
                .fontColor('#EF4444')
            })
          }
          .width('100%')
          .padding(12)
          .borderRadius(8)
          .backgroundColor('#FEF2F2')
        }

        // Title input
        Column() {
          Text('Title')
            .fontSize(12)
            .fontColor('#6B7280')
          TextInput({ text: this.title, placeholder: 'Task title...' })
            .onChange((v: string) => { this.title = v })
            .width('100%')
            .borderRadius(8)
        }
        .alignItems(HorizontalAlign.Start)

        // Description input
        Column() {
          Text('Description')
            .fontSize(12)
            .fontColor('#6B7280')
          TextArea({ text: this.description, placeholder: 'Add details...' })
            .onChange((v: string) => { this.description = v })
            .width('100%')
            .height(80)
            .borderRadius(8)
        }
        .alignItems(HorizontalAlign.Start)

        // Priority selector
        Column() {
          Text('Priority')
            .fontSize(12)
            .fontColor('#6B7280')
          Row({ space: 8 }) {
            ForEach([Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.URGENT], (p: Priority) => {
              Button(this.priorityLabel(p))
                .fontSize(12)
                .backgroundColor(this.priority === p ? this.priorityColor(p) : '#E5E7EB')
                .fontColor(this.priority === p ? '#FFFFFF' : '#374151')
                .borderRadius(12)
                .padding({ left: 10, right: 10, top: 4, bottom: 4 })
                .onClick(() => { this.priority = p })
            })
          }
        }
        .alignItems(HorizontalAlign.Start)

        // Category selector
        Column() {
          Text('Category')
            .fontSize(12)
            .fontColor('#6B7280')
          TextInput({ text: this.categoryId, placeholder: 'Category ID' })
            .onChange((v: string) => { this.categoryId = v })
            .width('100%')
            .borderRadius(8)
        }
        .alignItems(HorizontalAlign.Start)

        // Save button
        Button(this.isEdit ? 'Update' : 'Create Task')
          .width('100%')
          .height(48)
          .backgroundColor('#3B82F6')
          .fontColor('#FFFFFF')
          .borderRadius(12)
          .onClick(() => this.saveTask())
      }
      .padding(16)
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#FFFFFF')
  }

  private priorityLabel(p: Priority): string {
    const labels = ['', 'Low', 'Medium', 'High', 'Urgent']
    return labels[p] ?? 'Medium'
  }

  private priorityColor(p: Priority): string {
    const colors: Record<number, string> = {
      [Priority.LOW]: '#10B981',
      [Priority.MEDIUM]: '#3B82F6',
      [Priority.HIGH]: '#F59E0B',
      [Priority.URGENT]: '#EF4444'
    }
    return colors[p] ?? '#3B82F6'
  }
}
