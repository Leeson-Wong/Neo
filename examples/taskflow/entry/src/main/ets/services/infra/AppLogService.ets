import {
  Service, LogService, InterceptorChain,
  LogInterceptor, PerfInterceptor, ErrorInterceptor
} from 'neo'

export class AppLogService extends Service {
  override tag = 'AppLogService'
  private log = new LogService('AppLogService')

  // Shared interceptor chain for AOP-style cross-cutting concerns
  private interceptorChain: InterceptorChain = new InterceptorChain([
    new LogInterceptor(),
    new PerfInterceptor(500),
    new ErrorInterceptor()
  ])

  init(): void {
    this.log.info('AppLogService initializing')
  }

  override async load(): Promise<boolean> {
    this.log.info(`Interceptor chain ready with ${this.interceptorChain.size()} interceptors`)
    return true
  }

  getInterceptorChain(): InterceptorChain {
    return this.interceptorChain
  }
}
