import notificationManager from "@ohos:notificationManager";
import { eventBus } from "@normalized:N&&&neo/src/main/ets/infra/event/EventBus&0.0.1";
/**
 * NotificationService — 统一通知管理服务
 *
 * 封装 @ohos.notificationManager，集成 EventBus 实现应用内通知。
 *
 * 用法:
 *   const notify = new NotificationService()
 *   await notify.requestPermission()
 *
 *   // 发送本地通知
 *   notify.show({ title: '新消息', text: '您有一条新消息' })
 *
 *   // 监听应用内通知
 *   eventBus.on('notification:received', (payload) => { ... })
 */
export interface NotifyConfig {
    title: string;
    text: string;
    id?: number;
    channelId?: string;
}
/** 应用内通知事件载荷 */
class NotificationPayload {
    id: number = 0;
    title: string = '';
    text: string = '';
}
export class NotificationService {
    private permissionGranted: boolean = false;
    private notificationId: number = 0;
    /**
     * 请求通知权限
     */
    async requestPermission(): Promise<boolean> {
        try {
            await notificationManager.requestEnableNotification(undefined);
            this.permissionGranted = true;
            return true;
        }
        catch (e) {
            console.error('[NotificationService] Permission denied:', e);
            return false;
        }
    }
    /**
     * 检查通知权限
     */
    async isPermissionGranted(): Promise<boolean> {
        try {
            this.permissionGranted = await notificationManager.isNotificationEnabled();
            return this.permissionGranted;
        }
        catch (e) {
            return false;
        }
    }
    /**
     * 显示本地通知
     */
    async show(config: NotifyConfig): Promise<void> {
        if (!this.permissionGranted) {
            console.warn('[NotificationService] No permission, notification suppressed');
            return;
        }
        const id = config.id ?? this.notificationId++;
        const request: notificationManager.NotificationRequest = {
            id,
            content: {
                notificationContentType: notificationManager.ContentType.NOTIFICATION_CONTENT_BASIC_TEXT,
                normal: {
                    title: config.title,
                    text: config.text,
                },
            },
        };
        try {
            await notificationManager.publish(request);
            // 同时通过 EventBus 广播应用内通知
            const payload = new NotificationPayload();
            payload.id = id;
            payload.title = config.title;
            payload.text = config.text;
            eventBus.emit('notification:published', payload as Object);
        }
        catch (e) {
            console.error('[NotificationService] Publish failed:', e);
        }
    }
    /**
     * 取消指定通知
     */
    async cancel(id: number): Promise<void> {
        try {
            await notificationManager.cancel(id);
        }
        catch (e) {
            console.error('[NotificationService] Cancel failed:', e);
        }
    }
    /**
     * 取消所有通知
     */
    async cancelAll(): Promise<void> {
        try {
            await notificationManager.cancelAll();
        }
        catch (e) {
            console.error('[NotificationService] CancelAll failed:', e);
        }
    }
}
