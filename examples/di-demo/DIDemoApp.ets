/**
 * ark-layer DI 完整示例
 *
 * 展示：自定义 Service 依赖注入、Module 组合、Scope 页面生命周期
 */
import {
  Service, serviceManager, ArkLayerModule,
  GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE,
  Scope, scopeManager, StateBinder, ConfigService,
  eventBus, LogService
} from 'ark-layer'

// ========================
// 基础设施层 Services
// ========================

class DatabaseService extends Service {
  private log = new LogService('DatabaseService')

  init() { this.log.info('DB init') }

  async load(): Promise<boolean> {
    this.log.info('Connecting to database...')
    return true
  }

  async query(sql: string): Promise<Object[]> {
    this.log.info(`Query: ${sql}`)
    return []
  }
}

class AuthService extends Service {
  private log = new LogService('AuthService')
  private token: string = ''
  private tokenObs = new StateBinder.Observable<string>('')

  getTokenObservable() { return this.tokenObs }

  init() { this.log.info('Auth init') }

  async load(): Promise<boolean> {
    this.log.info('Checking auth...')
    this.token = 'mock-token-123'
    this.tokenObs.setValue(this.token)
    return true
  }

  getToken(): string { return this.token }
}

// ========================
// 业务层 Services（带依赖）
// ========================

class UserService extends Service {
  private log = new LogService('UserService')
  private db: DatabaseService | undefined
  private auth: AuthService | undefined

  constructor(services: Service[]) {
    super(services)
  }

  init() {
    // 从依赖中获取需要的服务
    this.db = this.depServices.find(s => s.tag === 'DatabaseService') as DatabaseService
    this.auth = this.depServices.find(s => s.tag === 'AuthService') as AuthService
  }

  async load(): Promise<boolean> {
    this.log.info('Loading users...')
    if (this.db) {
      await this.db.query('SELECT * FROM users')
    }
    return true
  }

  async getCurrentUser(): Promise<Object> {
    const token = this.auth?.getToken() ?? ''
    return { token, name: 'Demo User' }
  }
}

class AnalyticsService extends Service {
  private log = new LogService('AnalyticsService')

  init() { this.log.info('Analytics init') }

  async load(): Promise<boolean> {
    this.log.info('Analytics ready (non-blocking, FEATURE phase)')
    return true
  }
}

// ========================
// Module 声明与组合
// ========================

// 网络模块
const networkModule = new ArkLayerModule('Network', [
  { tag: 'DatabaseService', phase: GLOBAL_PHASE, factory: () => new DatabaseService([]) },
  { tag: 'AuthService', phase: GLOBAL_PHASE, factory: () => new AuthService([]) },
])

// 业务模块（依赖网络模块）
const businessModule = new ArkLayerModule('Business', [
  {
    tag: 'UserService',
    phase: BUSINESS_PHASE,
    factory: () => new UserService([]),
    dependencies: ['DatabaseService', 'AuthService'],
  },
])

// 功能模块（不阻塞启动）
const featureModule = new ArkLayerModule('Feature', [
  { tag: 'AnalyticsService', phase: FEATURE_PHASE, factory: () => new AnalyticsService([]) },
])

// 组合所有模块
const appModule = networkModule.merge(businessModule).merge(featureModule)

// ========================
// 页面 — 带 Scope 生命周期
// ========================

@Entry
@Component
struct ProfilePage {
  @State token: string = ''
  @State userInfo: string = ''
  private scope: Scope | undefined
  private unbind: (() => void) | undefined

  aboutToAppear() {
    // 创建页面级 Scope
    this.scope = scopeManager.createScope('ProfilePage')

    // 绑定 AuthService token 到 UI
    const authService = serviceManager.get<AuthService>('AuthService')!
    this.unbind = StateBinder.bind(authService.getTokenObservable(), this, 'token')

    // 加载用户信息
    this.loadUserInfo()
  }

  async loadUserInfo() {
    const userService = serviceManager.get<UserService>('UserService')!
    const user = await userService.getCurrentUser()
    this.userInfo = JSON.stringify(user)
  }

  aboutToDisappear() {
    // Scope 关闭 → 自动清理
    this.unbind?.()
    this.scope?.close()
  }

  build() {
    Column() {
      Text('Profile Page')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .margin({ bottom: 20 })

      Text(`Token: ${this.token}`)
        .fontSize(14)
        .margin({ bottom: 10 })

      Text(`User: ${this.userInfo}`)
        .fontSize(14)
    }
    .padding(20)
  }
}
