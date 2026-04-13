import type { Interceptor, InterceptorContext } from "../../core/Interceptor";
/**
 * LogInterceptor — 日志拦截器
 * 记录 Service 方法的调用和结果
 */
export class LogInterceptor implements Interceptor {
    readonly name = 'Log';
    before(context: InterceptorContext): boolean {
        console.info(`[LogInterceptor] → ${context.serviceName}.${context.methodName}()`);
        return true;
    }
    after(context: InterceptorContext, result: Object): void {
        const elapsed = Date.now() - context.startTime;
        console.info(`[LogInterceptor] ← ${context.serviceName}.${context.methodName}() (${elapsed}ms)`);
    }
    onError(context: InterceptorContext, error: Error): boolean {
        const elapsed = Date.now() - context.startTime;
        console.error(`[LogInterceptor] ✗ ${context.serviceName}.${context.methodName}() failed (${elapsed}ms): ${error.message}`);
        return true;
    }
}
