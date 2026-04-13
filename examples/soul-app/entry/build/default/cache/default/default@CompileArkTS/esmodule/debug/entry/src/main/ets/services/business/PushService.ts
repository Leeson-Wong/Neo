import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { PushNotification } from '../../data/Models';
import { MOCK_NOTIFICATIONS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
export class PushService extends Service {
    override tag = 'PushService';
    constructor() { super([]); }
    private notificationsObs = new Observable<PushNotification[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.notificationsObs.setValue(MOCK_NOTIFICATIONS);
        return true;
    }
    async getNotifications(): Promise<PushNotification[]> {
        return this.notificationsObs.getValue();
    }
    async markAsRead(notifId: string): Promise<void> {
        const notifs = this.notificationsObs.getValue().map((n: PushNotification): PushNotification => {
            if (n.id === notifId) {
                const updated: PushNotification = {
                    id: n.id, title: n.title, body: n.body, type: n.type,
                    targetId: n.targetId, isRead: true, createdAt: n.createdAt,
                };
                return updated;
            }
            return n;
        });
        this.notificationsObs.setValue(notifs);
    }
    async markAllRead(): Promise<void> {
        this.notificationsObs.setValue(this.notificationsObs.getValue().map((n: PushNotification): PushNotification => {
            const updated: PushNotification = {
                id: n.id, title: n.title, body: n.body, type: n.type,
                targetId: n.targetId, isRead: true, createdAt: n.createdAt,
            };
            return updated;
        }));
    }
    getUnreadCount(): number {
        return this.notificationsObs.getValue().filter(n => !n.isRead).length;
    }
    pushNotification(notif: PushNotification): void {
        const current = this.notificationsObs.getValue();
        this.notificationsObs.setValue([notif, ...current]);
        const payload0 = new Map<string, Object>();
        payload0.set('notification', notif as Object);
        eventBus.emit('notification:received', payload0 as Object);
    }
    getNotificationsObservable(): Observable<PushNotification[]> {
        return this.notificationsObs;
    }
}
