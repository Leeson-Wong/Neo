/**
 * Interceptor — 服务拦截器接口
 * InterceptorChain — 拦截器链
 *
 * 对标 Spring AOP，但更轻量（装饰器模式而非字节码织入）
 *
 * 用法:
 *   const chain = new InterceptorChain([
 *     new LogInterceptor(),
 *     new PerfInterceptor(),
 *     new ErrorInterceptor(),
 *   ])
 *
 *   const result = await chain.execute('UserService', 'load', async () => {
 *     return await userService.load()
 *   })
 */
export interface Interceptor {
    /** 拦截器名称 */
    readonly name: string;
    /**
     * 前置拦截 — 在目标方法执行前调用
     * @returns true 继续执行, false 中止链
     */
    before(context: InterceptorContext): boolean;
    /**
     * 后置拦截 — 在目标方法成功执行后调用
     */
    after(context: InterceptorContext, result: Object): void;
    /**
     * 错误拦截 — 目标方法抛异常时调用
     * @returns true 继续抛出异常, false 吞掉异常
     */
    onError(context: InterceptorContext, error: Error): boolean;
}
/** 拦截器上下文 */
export interface InterceptorContext {
    serviceName: string;
    methodName: string;
    args: Object[];
    startTime: number;
    metadata: Record<string, Object>;
}
/**
 * 拦截器链 — 按顺序执行所有拦截器
 */
export class InterceptorChain {
    private interceptors: Interceptor[];
    constructor(interceptors: Interceptor[] = []) {
        this.interceptors = interceptors;
    }
    /**
     * 添加拦截器
     */
    add(interceptor: Interceptor): InterceptorChain {
        this.interceptors.push(interceptor);
        return this;
    }
    /**
     * 执行拦截器链 + 目标方法
     */
    async execute<T>(serviceName: string, methodName: string, target: () => Promise<T>, args: Object[] = []): Promise<T> {
        const metadata: Record<string, Object> = {};
        const context: InterceptorContext = {
            serviceName,
            methodName,
            args,
            startTime: Date.now(),
            metadata
        };
        // 前置拦截
        for (const interceptor of this.interceptors) {
            const shouldContinue = interceptor.before(context);
            if (!shouldContinue) {
                throw new Error(`Interceptor '${interceptor.name}' aborted execution of ${serviceName}.${methodName}`);
            }
        }
        // 执行目标
        let result: T;
        try {
            result = await target();
        }
        catch (e) {
            const error = e as Error;
            // 错误拦截
            let shouldRethrow = true;
            for (const interceptor of this.interceptors) {
                if (!interceptor.onError(context, error)) {
                    shouldRethrow = false;
                }
            }
            if (shouldRethrow) {
                throw error;
            }
            return undefined as T;
        }
        // 后置拦截
        for (const interceptor of this.interceptors) {
            interceptor.after(context, result as Object);
        }
        return result;
    }
    /**
     * 获取拦截器数量
     */
    size(): number {
        return this.interceptors.length;
    }
}
