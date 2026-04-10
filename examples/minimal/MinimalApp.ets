/**
 * ark-layer 最小可用示例
 *
 * 展示：ServiceManager 初始化 → Module 加载 → StateBinder 绑定 → EventBus 通信
 */
import {
  Service, ServiceManager, serviceManager,
  ArkLayerModule, GLOBAL_PHASE, BUSINESS_PHASE,
  StateBinder, eventBus, Scope, scopeManager,
  LogService, CacheService
} from 'ark-layer'

// ========================
// 1. 定义 Service
// ========================

interface User {
  id: string
  name: string
}

class UserService extends Service {
  private log = new LogService('UserService')
  private users: User[] = []
  private userObs = new StateBinder.Observable<User[]>([])

  getUserObservable() { return this.userObs }

  init() {
    this.log.info('Initialized')
  }

  async load(): Promise<boolean> {
    this.log.info('Loading users...')
    // 模拟异步加载
    this.users = [
      { id: '1', name: 'Alice' },
      { id: '2', name: 'Bob' },
    ]
    this.userObs.setValue(this.users)
    eventBus.emit('users:loaded', { count: this.users.length } as Object)
    return true
  }

  async unload(): Promise<boolean> {
    this.users = []
    this.userObs.setValue([])
    return true
  }

  addUser(name: string): void {
    const user: User = { id: String(this.users.length + 1), name }
    this.users.push(user)
    this.userObs.setValue([...this.users])
    eventBus.emit('user:added', user as Object)
  }
}

// ========================
// 2. 声明 Module
// ========================

const appModule = new ArkLayerModule('MinimalApp', [
  {
    tag: 'UserService',
    phase: BUSINESS_PHASE,
    factory: () => new UserService([]),
  },
])

// ========================
// 3. 应用入口（在 EntryAbility.onCreate 中调用）
// ========================

class MinimalApp {
  static async init(context: Context): Promise<void> {
    // 注册上下文
    serviceManager.register(context)

    // 加载模块
    serviceManager.loadModule(appModule)

    // 监听事件
    eventBus.on('users:loaded', (payload) => {
      console.info(`[App] Users loaded!`)
    })

    // 触发启动流程
    await serviceManager.loginCallback()
  }
}

// ========================
// 4. 页面组件
// ========================

@Entry
@Component
struct MinimalPage {
  @State users: User[] = []
  @State message: string = 'Loading...'
  private unbind: (() => void) | undefined

  aboutToAppear() {
    // 获取 Service
    const userService = serviceManager.get<UserService>('UserService')!

    // 绑定 StateBinder：Service 数据变更 → 自动刷新 UI
    this.unbind = StateBinder.bind(
      userService.getUserObservable(),
      this,
      'users'
    )

    // 监听事件
    eventBus.on('user:added', (payload) => {
      this.message = 'New user added!'
    })

    this.message = 'Ready'
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column() {
      Text(this.message)
        .fontSize(20)
        .margin({ bottom: 20 })

      Button('Add User')
        .onClick(() => {
          const userService = serviceManager.get<UserService>('UserService')!
          userService.addUser(`User ${this.users.length + 1}`)
        })
        .margin({ bottom: 20 })

      List() {
        ForEach(this.users, (user: User) => {
          ListItem() {
            Text(`${user.id}: ${user.name}`)
              .fontSize(16)
              .padding(8)
          }
        })
      }
      .width('100%')
      .layoutWeight(1)
    }
    .padding(20)
  }
}
