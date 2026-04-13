/**
 * AnalyticsService — 埋点分析服务
 *
 * 事件跟踪 + 批量上报 + 离线队列。
 * 可配置多个后端（控制台日志 / 远程上报）。
 *
 * 用法:
 *   const analytics = new AnalyticsService()
 *   analytics.addBackend(consoleBackend)
 *
 *   analytics.track('page_view', { page: 'Home', duration: 5000 })
 *   analytics.track('button_click', { button: 'submit' })
 */
export interface AnalyticsBackend {
    name: string;
    send(events: AnalyticsEvent[]): Promise<void>;
}
export interface AnalyticsEvent {
    name: string;
    params: Record<string, Object>;
    timestamp: number;
    sessionId: string;
}
/** 空参数 Record */
const EMPTY_PARAMS: Record<string, Object> = {};
export class AnalyticsService {
    private backends: AnalyticsBackend[] = [];
    private queue: AnalyticsEvent[] = [];
    private maxQueueSize: number;
    private flushInterval: number;
    private sessionId: string;
    private timerId: number | undefined;
    constructor(maxQueueSize: number = 50, flushInterval: number = 30000) {
        this.maxQueueSize = maxQueueSize;
        this.flushInterval = flushInterval;
        this.sessionId = this.generateSessionId();
    }
    /**
     * 添加分析后端
     */
    addBackend(backend: AnalyticsBackend): AnalyticsService {
        this.backends.push(backend);
        return this;
    }
    /**
     * 跟踪事件
     */
    track(name: string, params?: Record<string, Object>): void {
        const eventParams: Record<string, Object> = params ?? EMPTY_PARAMS;
        const event: AnalyticsEvent = {
            name,
            params: eventParams,
            timestamp: Date.now(),
            sessionId: this.sessionId,
        };
        this.queue.push(event);
        // 队列满时自动刷新
        if (this.queue.length >= this.maxQueueSize) {
            this.flush();
        }
    }
    /**
     * 手动刷新队列
     */
    async flush(): Promise<void> {
        if (this.queue.length === 0 || this.backends.length === 0)
            return;
        const events = [...this.queue];
        this.queue = [];
        for (const backend of this.backends) {
            try {
                await backend.send(events);
            }
            catch (e) {
                console.error(`[AnalyticsService] Backend '${backend.name}' flush failed:`, e);
                // 失败的事件重新入队
                this.queue = events.concat(this.queue);
            }
        }
    }
    /**
     * 开始定时自动刷新
     */
    startAutoFlush(): void {
        this.stopAutoFlush();
        this.timerId = setInterval(() => {
            this.flush();
        }, this.flushInterval) as number;
    }
    /**
     * 停止自动刷新
     */
    stopAutoFlush(): void {
        if (this.timerId !== undefined) {
            clearInterval(this.timerId);
            this.timerId = undefined;
        }
    }
    /**
     * 获取当前队列长度
     */
    queueSize(): number {
        return this.queue.length;
    }
    /**
     * 生成新的 Session ID
     */
    newSession(): string {
        this.sessionId = this.generateSessionId();
        return this.sessionId;
    }
    private generateSessionId(): string {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
}
/** 内置控制台后端 */
export class ConsoleAnalyticsBackend implements AnalyticsBackend {
    name: string = 'console';
    async send(events: AnalyticsEvent[]): Promise<void> {
        for (const event of events) {
            console.info(`[Analytics] ${event.name}`, JSON.stringify(event.params));
        }
    }
}
export const consoleAnalyticsBackend: AnalyticsBackend = new ConsoleAnalyticsBackend();
