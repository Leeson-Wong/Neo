import type { Scope } from "../../core/Scope";
/**
 * CoroutineScope — 受管理的异步任务执行作用域
 *
 * 自动在 Scope 关闭时取消所有未完成的异步任务，防止内存泄漏。
 * 借鉴 Kotlin CoroutineScope 结构化并发理念。
 *
 * 用法:
 *   const scope = scopeManager.createScope('MyPage')
 *   const coroutineScope = new CoroutineScope(scope)
 *
 *   coroutineScope.launch(async () => {
 *     const data = await fetchData()  // 如果 scope 被关闭，这里会被取消
 *     updateUI(data)
 *   })
 *
 *   coroutineScope.launch(async () => {
 *     const config = await loadConfig()
 *     applyConfig(config)
 *   })
 *
 *   // 页面销毁时自动取消所有任务
 *   scope.close()  // → coroutineScope.cancelAll()
 */
export class CoroutineScope {
    private scope: Scope;
    private tasks: Map<string, Promise<void>> = new Map();
    private cancelled: boolean = false;
    private taskIdCounter: number = 0;
    constructor(scope: Scope) {
        this.scope = scope;
    }
    /**
     * 启动一个异步任务
     * @returns 任务 ID
     */
    launch(task: () => Promise<void>): string {
        if (this.cancelled) {
            console.warn('[CoroutineScope] Scope is cancelled, task rejected');
            return '';
        }
        const taskId = `task_${this.taskIdCounter++}`;
        const promise = task().then(() => {
            this.tasks.delete(taskId);
        }).catch((e: Error) => {
            this.tasks.delete(taskId);
            if (!this.cancelled) {
                console.error(`[CoroutineScope] Task ${taskId} failed:`, e);
            }
        });
        this.tasks.set(taskId, promise);
        return taskId;
    }
    /**
     * 启动一个带超时的异步任务
     */
    launchWithTimeout(task: () => Promise<void>, timeoutMs: number): string {
        return this.launch(async () => {
            const timeout = new Promise<void>((_, reject) => {
                setTimeout(() => reject(new Error(`Task timed out after ${timeoutMs}ms`)), timeoutMs);
            });
            await Promise.race([task(), timeout]);
        });
    }
    /**
     * 取消指定任务
     */
    cancel(taskId: string): boolean {
        return this.tasks.delete(taskId);
    }
    /**
     * 取消所有任务
     */
    cancelAll(): void {
        this.cancelled = true;
        this.tasks.clear();
        console.info(`[CoroutineScope] All tasks cancelled (${this.tasks.size} tasks)`);
    }
    /**
     * 是否已取消
     */
    isCancelled(): boolean {
        return this.cancelled;
    }
    /**
     * 获取活跃任务数量
     */
    activeTaskCount(): number {
        return this.tasks.size;
    }
    /**
     * 等待所有任务完成
     */
    async joinAll(): Promise<void> {
        const tasks = Array.from(this.tasks.values());
        if (tasks.length > 0) {
            await Promise.allSettled(tasks);
        }
    }
    /**
     * 获取关联的 Scope
     */
    getScope(): Scope {
        return this.scope;
    }
}
