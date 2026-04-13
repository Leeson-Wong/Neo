import { serviceManager } from "@normalized:N&&&neo/src/main/ets/core/ServiceManager&0.0.1";
import { eventBus } from "@normalized:N&&&neo/src/main/ets/infra/event/EventBus&0.0.1";
/** 前台事件载荷 */
class ForegroundPayload {
    wasBackgroundDuration: number = 0;
}
/**
 * LifecycleService — 应用级生命周期管理
 *
 * 监听应用前后台切换，自动触发 ServiceManager 的 load/unload。
 * 通过 EventBus 广播生命周期事件。
 *
 * 用法:
 *   // 在 EntryAbility 中:
 *   const lifecycle = new LifecycleService()
 *
 *   onCreate() { lifecycle.onAppCreate(context) }
 *   onDestroy() { lifecycle.onAppDestroy() }
 *   onForeground() { lifecycle.onAppForeground() }
 *   onBackground() { lifecycle.onAppBackground() }
 */
export class LifecycleService {
    private isForeground: boolean = true;
    private lastForegroundTime: number = Date.now();
    /**
     * 应用创建 — 初始化 ServiceManager
     */
    async onAppCreate(context: Context): Promise<void> {
        serviceManager.register(context);
        eventBus.emit('lifecycle:create');
        console.info('[LifecycleService] App created');
    }
    /**
     * 应用前台 — 触发 loginCallback
     */
    async onAppForeground(): Promise<void> {
        this.isForeground = true;
        const wasBackgroundDuration = Date.now() - this.lastForegroundTime;
        const fgPayload = new ForegroundPayload();
        fgPayload.wasBackgroundDuration = wasBackgroundDuration;
        eventBus.emit('lifecycle:foreground', fgPayload as Object);
        try {
            await serviceManager.loginCallback();
        }
        catch (e) {
            console.error('[LifecycleService] Foreground load failed:', e);
        }
        console.info(`[LifecycleService] App foreground (was background ${wasBackgroundDuration}ms)`);
    }
    /**
     * 应用后台 — 触发 logoutCallback
     */
    async onAppBackground(): Promise<void> {
        this.isForeground = false;
        this.lastForegroundTime = Date.now();
        eventBus.emit('lifecycle:background');
        try {
            await serviceManager.logoutCallback();
        }
        catch (e) {
            console.error('[LifecycleService] Background unload failed:', e);
        }
        console.info('[LifecycleService] App background');
    }
    /**
     * 应用销毁 — 清理资源
     */
    async onAppDestroy(): Promise<void> {
        eventBus.emit('lifecycle:destroy');
        try {
            await serviceManager.logoutCallback();
        }
        catch (e) {
            console.error('[LifecycleService] Destroy cleanup failed:', e);
        }
        eventBus.clear();
        console.info('[LifecycleService] App destroyed');
    }
    /**
     * 是否在前台
     */
    isAppForeground(): boolean {
        return this.isForeground;
    }
    /**
     * 距上次前台的时间（ms）
     */
    getTimeSinceLastForeground(): number {
        if (this.isForeground)
            return 0;
        return Date.now() - this.lastForegroundTime;
    }
}
