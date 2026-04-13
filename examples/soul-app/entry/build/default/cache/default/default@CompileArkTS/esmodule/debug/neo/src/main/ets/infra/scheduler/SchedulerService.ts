/**
 * SchedulerService — 定时任务调度
 *
 * 封装 HarmonyOS timer，提供间隔调度和一次性延迟执行。
 *
 * 用法:
 *   const scheduler = new SchedulerService()
 *
 *   // 每 5 分钟执行
 *   const jobId = scheduler.scheduleInterval('sync', 300000, () => syncData())
 *
 *   // 30 秒后执行一次
 *   scheduler.scheduleOnce('delayedInit', 30000, () => initHeavyModule())
 *
 *   // 取消任务
 *   scheduler.cancel('sync')
 *
 *   // 页面销毁时取消所有
 *   scheduler.cancelAll()
 */
export class SchedulerService {
    private jobs: Map<string, number> = new Map();
    private callbacks: Map<string, () => void> = new Map();
    /**
     * 间隔调度 — 每隔 intervalMs 毫秒执行一次
     * @returns job ID (same as name)
     */
    scheduleInterval(name: string, intervalMs: number, callback: () => void): string {
        this.cancelIfExists(name);
        const timerId = setInterval(() => {
            try {
                callback();
            }
            catch (e) {
                console.error(`[SchedulerService] Job '${name}' error:`, e);
            }
        }, intervalMs);
        this.jobs.set(name, timerId);
        this.callbacks.set(name, callback);
        return name;
    }
    /**
     * 一次性延迟执行
     */
    scheduleOnce(name: string, delayMs: number, callback: () => void): string {
        this.cancelIfExists(name);
        const timerId = setTimeout(() => {
            this.jobs.delete(name);
            this.callbacks.delete(name);
            try {
                callback();
            }
            catch (e) {
                console.error(`[SchedulerService] One-shot job '${name}' error:`, e);
            }
        }, delayMs);
        this.jobs.set(name, timerId);
        return name;
    }
    /**
     * 取消指定任务
     */
    cancel(name: string): boolean {
        const timerId = this.jobs.get(name);
        if (timerId !== undefined) {
            clearInterval(timerId);
            clearTimeout(timerId);
            this.jobs.delete(name);
            this.callbacks.delete(name);
            return true;
        }
        return false;
    }
    /**
     * 取消所有任务
     */
    cancelAll(): void {
        this.jobs.forEach((timerId) => {
            clearInterval(timerId);
            clearTimeout(timerId);
        });
        this.jobs.clear();
        this.callbacks.clear();
    }
    /**
     * 任务是否正在运行
     */
    isRunning(name: string): boolean {
        return this.jobs.has(name);
    }
    /**
     * 获取正在运行的任务数量
     */
    runningCount(): number {
        return this.jobs.size;
    }
    /**
     * 获取所有正在运行的任务名称
     */
    getRunningJobs(): string[] {
        return Array.from(this.jobs.keys());
    }
    /**
     * 如果任务已存在则取消
     */
    private cancelIfExists(name: string): void {
        const timerId = this.jobs.get(name);
        if (timerId !== undefined) {
            clearInterval(timerId);
            clearTimeout(timerId);
            this.jobs.delete(name);
            this.callbacks.delete(name);
        }
    }
}
