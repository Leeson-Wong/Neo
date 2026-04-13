import type { Interceptor, InterceptorContext } from "../../core/Interceptor";
/**
 * PerfInterceptor — 性能监控拦截器
 * 记录方法执行时间，超过阈值时输出警告
 */
export class PerfInterceptor implements Interceptor {
    readonly name = 'Perf';
    private warnThresholdMs: number;
    constructor(warnThresholdMs: number = 1000) {
        this.warnThresholdMs = warnThresholdMs;
    }
    before(context: InterceptorContext): boolean {
        return true;
    }
    after(context: InterceptorContext, result: Object): void {
        const elapsed = Date.now() - context.startTime;
        if (elapsed > this.warnThresholdMs) {
            console.warn(`[PerfInterceptor] ${context.serviceName}.${context.methodName}() took ${elapsed}ms (threshold: ${this.warnThresholdMs}ms)`);
        }
    }
    onError(context: InterceptorContext, error: Error): boolean {
        return true;
    }
}
