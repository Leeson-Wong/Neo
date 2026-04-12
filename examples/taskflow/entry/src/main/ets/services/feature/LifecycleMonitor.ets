import { Service, LifecycleService, eventBus, LogService } from 'neo'

export class LifecycleMonitor extends Service {
  override tag = 'LifecycleMonitor'
  private log = new LogService('LifecycleMonitor')
  private lifecycleService: LifecycleService = new LifecycleService()

  init(): void {
    this.log.info('LifecycleMonitor initialized')
  }

  override async load(): Promise<boolean> {
    if (!this.context) return false

    await this.lifecycleService.onAppCreate(this.context)
    this.log.info('App lifecycle monitoring started')
    return true
  }

  async onForeground(): Promise<void> {
    await this.lifecycleService.onAppForeground()
    eventBus.emit('app:foreground', {})
    this.log.info('App foreground')
  }

  async onBackground(): Promise<void> {
    await this.lifecycleService.onAppBackground()
    eventBus.emit('app:background', {})
    this.log.info('App background')
  }

  isForeground(): boolean {
    return this.lifecycleService.isAppForeground()
  }

  getTimeSinceLastForeground(): number {
    return this.lifecycleService.getTimeSinceLastForeground()
  }
}
