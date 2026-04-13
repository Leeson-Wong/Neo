// ========== LogService — GLOBAL_PHASE ==========
import { Service, InterceptorChain } from 'neo'

// Minimal interceptors for demo
class LogInterceptor {
  intercept(ctx: Record<string, Object>, next: () => Promise<Object>): Promise<Object> {
    console.info(`[Log] ${ctx['service'] ?? ''}.${ctx['method'] ?? ''} called`)
    return next()
  }
}

class PerfInterceptor {
  intercept(ctx: Record<string, Object>, next: () => Promise<Object>): Promise<Object> {
    const start = Date.now()
    return next().then(result => {
      console.info(`[Perf] ${ctx['service'] ?? ''}.${ctx['method'] ?? ''} took ${Date.now() - start}ms`)
      return result
    })
  }
}

class ErrorInterceptor {
  intercept(ctx: Record<string, Object>, next: () => Promise<Object>): Promise<Object> {
    return next().catch(err => {
      console.error(`[Error] ${ctx['service'] ?? ''}.${ctx['method'] ?? ''}: ${err}`)
      throw err
    })
  }
}

export class AppLogService extends Service {
  override tag = 'LogService'
  private chain: InterceptorChain = new InterceptorChain([])

  override init(): void {
    this.chain = new InterceptorChain([
      new LogInterceptor() as Object,
      new PerfInterceptor() as Object,
      new ErrorInterceptor() as Object,
    ] as Object[])
  }

  async load(): Promise<boolean> {
    return true
  }

  getChain(): InterceptorChain {
    return this.chain
  }

  info(msg: string): void {
    console.info(`[SoulApp] ${msg}`)
  }

  warn(msg: string): void {
    console.warn(`[SoulApp] ${msg}`)
  }

  error(msg: string): void {
    console.error(`[SoulApp] ${msg}`)
  }
}
