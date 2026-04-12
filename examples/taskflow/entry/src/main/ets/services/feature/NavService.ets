import { Service, NavigationService, Scope, scopeManager, LogService } from 'neo'

export class NavService extends Service {
  override tag = 'NavService'
  private log = new LogService('NavService')
  private navigationService: NavigationService = new NavigationService()
  private pageScopes: Map<string, Scope> = new Map()

  init(): void {
    // Register app routes
    this.navigationService.register('taskList')
    this.navigationService.register('taskDetail')
    this.navigationService.register('category')
    this.navigationService.register('stats')
    this.navigationService.register('settings')

    this.log.info('NavService initialized with routes')
  }

  override async load(): Promise<boolean> {
    return true
  }

  setNavStack(stack: Object): void {
    this.navigationService.setNavStack(stack as unknown as NavPathStack)
  }

  push(route: string, param?: Object): void {
    this.log.info(`Navigating to: ${route}`)

    // Create scope for page lifecycle
    const scope = scopeManager.createScope(`page_${route}_${Date.now()}`)
    this.pageScopes.set(route, scope)

    this.navigationService.push(route, param)
  }

  back(): void {
    this.navigationService.back()
  }

  // Close the scope associated with a page when it's destroyed
  async closePageScope(route: string): Promise<void> {
    const scope = this.pageScopes.get(route)
    if (scope) {
      await scope.close()
      this.pageScopes.delete(route)
    }
  }

  getCurrentRoute(): string | undefined {
    return this.navigationService.getCurrentRoute()
  }
}
