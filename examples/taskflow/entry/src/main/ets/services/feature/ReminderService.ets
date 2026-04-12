import {
  Service, SchedulerService, NotificationService, LogService
} from 'neo'
import type { Task } from '../../data/TaskModels'

export class ReminderService extends Service {
  override tag = 'ReminderService'
  private log = new LogService('ReminderService')
  private schedulerService: SchedulerService = new SchedulerService()
  private notificationService: NotificationService = new NotificationService()
  private scheduledReminders: Set<string> = new Set()

  init(): void {
    this.log.info('ReminderService initialized')
  }

  override async load(): Promise<boolean> {
    // Request notification permission
    const granted = await this.notificationService.requestPermission()
    this.log.info(`Notification permission: ${granted}`)
    return true
  }

  scheduleReminder(task: Task): void {
    if (task.dueDate <= 0 || task.completed) return

    const reminderId = `reminder_${task.id}`
    if (this.scheduledReminders.has(reminderId)) return

    const delay = task.dueDate - Date.now() - 3600000 // 1 hour before due
    if (delay <= 0) return

    this.schedulerService.scheduleOnce(reminderId, delay, async () => {
      await this.notificationService.show({
        title: 'Task Reminder',
        text: `"${task.title}" is due in 1 hour`,
        id: task.id.charCodeAt(task.id.length - 1)
      })
      this.scheduledReminders.delete(reminderId)
      this.log.info(`Reminder fired for task: ${task.title}`)
    })

    this.scheduledReminders.add(reminderId)
    this.log.info(`Reminder scheduled for task: ${task.title}`)
  }

  cancelReminder(taskId: string): void {
    const reminderId = `reminder_${taskId}`
    this.schedulerService.cancel(reminderId)
    this.scheduledReminders.delete(reminderId)
  }

  // Cleanup expired tasks periodically
  scheduleCleanup(): void {
    this.schedulerService.scheduleInterval('cleanup_expired', 86400000, () => {
      this.log.info('Running expired task cleanup...')
    })
  }

  override async unload(): Promise<boolean> {
    this.schedulerService.cancelAll()
    return true
  }
}
