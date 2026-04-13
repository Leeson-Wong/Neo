import { Service, InterceptorChain } from "@normalized:N&&&neo/Index&0.0.1";
import type { Interceptor, InterceptorContext } from "@normalized:N&&&neo/Index&0.0.1";
class LogInterceptorImpl implements Interceptor {
    readonly name: string = 'Log';
    before(ctx: InterceptorContext): boolean {
        console.info(`[Log] ${ctx.serviceName}.${ctx.methodName} called`);
        return true;
    }
    after(ctx: InterceptorContext, result: Object): void {
        console.info(`[Log] ${ctx.serviceName}.${ctx.methodName} returned`);
    }
    onError(ctx: InterceptorContext, error: Error): boolean {
        console.error(`[Log] ${ctx.serviceName}.${ctx.methodName} error: ${error.message}`);
        return true;
    }
}
class PerfInterceptorImpl implements Interceptor {
    readonly name: string = 'Perf';
    private starts: Map<string, number> = new Map();
    before(ctx: InterceptorContext): boolean {
        this.starts.set(ctx.methodName, Date.now());
        return true;
    }
    after(ctx: InterceptorContext, result: Object): void {
        const start = this.starts.get(ctx.methodName) ?? Date.now();
        console.info(`[Perf] ${ctx.serviceName}.${ctx.methodName} took ${Date.now() - start}ms`);
    }
    onError(ctx: InterceptorContext, error: Error): boolean {
        return true;
    }
}
class ErrorInterceptorImpl implements Interceptor {
    readonly name: string = 'Error';
    before(ctx: InterceptorContext): boolean { return true; }
    after(ctx: InterceptorContext, result: Object): void { }
    onError(ctx: InterceptorContext, error: Error): boolean {
        console.error(`[Error] ${ctx.serviceName}.${ctx.methodName}: ${error.message}`);
        return true;
    }
}
export class AppLogService extends Service {
    override tag = 'LogService';
    constructor() { super([]); }
    private chain: InterceptorChain = new InterceptorChain([]);
    override init(): void {
        const interceptors: Interceptor[] = [
            new LogInterceptorImpl(),
            new PerfInterceptorImpl(),
            new ErrorInterceptorImpl(),
        ];
        this.chain = new InterceptorChain(interceptors);
    }
    async load(): Promise<boolean> {
        return true;
    }
    getChain(): InterceptorChain {
        return this.chain;
    }
    info(msg: string): void {
        console.info(`[SoulApp] ${msg}`);
    }
    warn(msg: string): void {
        console.warn(`[SoulApp] ${msg}`);
    }
    error(msg: string): void {
        console.error(`[SoulApp] ${msg}`);
    }
}
