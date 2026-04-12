import { Service, PermissionService, LogService } from 'neo'

export class PermissionMgr extends Service {
  override tag = 'PermissionMgr'
  private log = new LogService('PermissionMgr')
  private permissionService: PermissionService | null = null

  init(): void {
    this.log.info('PermissionMgr initialized')
  }

  override async load(): Promise<boolean> {
    if (!this.context) return false
    this.permissionService = new PermissionService(this.context)
    return true
  }

  async checkNotificationPermission(): Promise<boolean> {
    if (!this.permissionService) return false
    return await this.permissionService.check('ohos.permission.NOTIFICATION_CONTROLLER')
  }

  async requestNotificationPermission(): Promise<boolean> {
    if (!this.permissionService) return false
    return await this.permissionService.request('ohos.permission.NOTIFICATION_CONTROLLER')
  }

  async requestAll(permissions: string[]): Promise<Record<string, boolean>> {
    if (!this.permissionService) return {}
    return await this.permissionService.requestAll(permissions)
  }
}
