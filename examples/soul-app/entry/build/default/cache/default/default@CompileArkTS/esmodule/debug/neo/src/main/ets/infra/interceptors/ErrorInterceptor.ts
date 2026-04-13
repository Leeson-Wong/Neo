import type { Interceptor, InterceptorContext } from "../../core/Interceptor";
/**
 * ErrorInterceptor — 错误处理拦截器
 * 统一捕获和记录异常，可选上报
 */
export class ErrorInterceptor implements Interceptor {
    readonly name = 'Error';
    private errorCount: number = 0;
    before(context: InterceptorContext): boolean {
        return true;
    }
    after(context: InterceptorContext, result: Object): void {
        // 成功则重置该上下文的错误计数
    }
    onError(context: InterceptorContext, error: Error): boolean {
        this.errorCount++;
        console.error(`[ErrorInterceptor] #${this.errorCount} ${context.serviceName}.${context.methodName}(): ${error.message}\n${error.stack ?? ''}`);
        // 不吞掉异常，继续抛出
        return true;
    }
    getErrorCount(): number {
        return this.errorCount;
    }
}
