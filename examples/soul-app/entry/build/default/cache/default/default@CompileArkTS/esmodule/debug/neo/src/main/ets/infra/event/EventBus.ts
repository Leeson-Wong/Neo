/**
 * EventBus — 全局发布/订阅事件总线
 *
 * 对标 Spring ApplicationEvent + @EventListener
 *
 * 用法:
 *   // 订阅
 *   const unsub = eventBus.on('user:login', (payload: UserPayload) => {
 *     console.log('User logged in:', payload.name)
 *   })
 *
 *   // 发布
 *   eventBus.emit('user:login', { name: 'Alice', id: 'u1' })
 *
 *   // 取消订阅
 *   unsub()
 *   // 或
 *   eventBus.off('user:login', callback)
 *
 * 注意：ArkTS 兼容，不使用泛型箭头函数
 */
type EventCallback = (payload: Object) => void;
/** 空事件载荷 */
class EmptyPayload {
}
export class EventBus {
    private listeners: Map<string, Set<EventCallback>> = new Map();
    private history: Map<string, Object> = new Map(); // 保留最近一次事件用于 late subscriber
    private maxHistoryPerEvent: number = 1;
    /**
     * 订阅事件
     * @returns 取消订阅的函数
     */
    on(event: string, callback: EventCallback): () => void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback);
        // 返回取消订阅函数
        return () => {
            this.off(event, callback);
        };
    }
    /**
     * 订阅事件（只触发一次后自动取消）
     */
    once(event: string, callback: EventCallback): () => void {
        const wrapper: EventCallback = (payload: Object) => {
            try {
                callback(payload);
            }
            finally {
                this.off(event, wrapper);
            }
        };
        return this.on(event, wrapper);
    }
    /**
     * 发布事件
     */
    emit(event: string, payload?: Object): void {
        // 记录历史
        if (payload !== undefined) {
            this.history.set(event, payload);
        }
        const callbacks = this.listeners.get(event);
        if (!callbacks || callbacks.size === 0) {
            return;
        }
        callbacks.forEach(fn => {
            try {
                fn(payload ?? new EmptyPayload());
            }
            catch (e) {
                console.error(`[EventBus] Error in handler for '${event}':`, e);
            }
        });
    }
    /**
     * 取消订阅
     */
    off(event: string, callback: EventCallback): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.delete(callback);
            if (callbacks.size === 0) {
                this.listeners.delete(event);
            }
        }
    }
    /**
     * 移除某个事件的所有订阅者
     */
    offAll(event: string): void {
        this.listeners.delete(event);
    }
    /**
     * 获取某个事件的订阅者数量
     */
    listenerCount(event: string): number {
        return this.listeners.get(event)?.size ?? 0;
    }
    /**
     * 获取最近一次事件的数据（用于 late subscriber 场景）
     */
    getLastEvent(event: string): Object | undefined {
        return this.history.get(event);
    }
    /**
     * 清除所有订阅和历史
     */
    clear(): void {
        this.listeners.clear();
        this.history.clear();
    }
}
/** 全局单例 */
export const eventBus = new EventBus();
