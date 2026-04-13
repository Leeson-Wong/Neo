// ========== PushService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { PushNotification } from '../../data/Models'
import { MOCK_NOTIFICATIONS } from '../../data/MockData'

export class PushService extends Service {
  override tag = 'PushService'
  private notificationsObs = new Observable<PushNotification[]>([])

  override init(): void {}

  async load(): Promise<boolean> {
    this.notificationsObs.setValue(MOCK_NOTIFICATIONS)
    return true
  }

  async getNotifications(): Promise<PushNotification[]> {
    return this.notificationsObs.getValue()
  }

  async markAsRead(notifId: string): Promise<void> {
    const notifs = this.notificationsObs.getValue().map(n =>
      n.id === notifId ? { ...n, isRead: true } : n
    )
    this.notificationsObs.setValue(notifs)
  }

  async markAllRead(): Promise<void> {
    this.notificationsObs.setValue(
      this.notificationsObs.getValue().map(n => ({ ...n, isRead: true }))
    )
  }

  getUnreadCount(): number {
    return this.notificationsObs.getValue().filter(n => !n.isRead).length
  }

  pushNotification(notif: PushNotification): void {
    const current = this.notificationsObs.getValue()
    this.notificationsObs.setValue([notif, ...current])
    eventBus.emit('notification:received', { notification: notif })
  }

  getNotificationsObservable(): Observable<PushNotification[]> {
    return this.notificationsObs
  }
}
