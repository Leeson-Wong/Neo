# Neo

**轻量 DI 框架 + 实用生态模块** — 面向 HarmonyOS ArkTS

[English](README_EN.md)

## 核心概念

Neo 借鉴 Spring IoC / Koin 的设计思路，为鸿蒙应用提供依赖注入、模块化编排、响应式状态绑定、数据访问、事件总线等能力。

## 快速开始

### 安装

```bash
ohpm install neo
```

### 定义 Service

```typescript
import { Service } from 'neo'

class UserService extends Service {
  constructor(services: Service[]) { super(services) }

  init() { /* 初始化 */ }

  async load(): Promise<boolean> { return true }
  async unload(): Promise<boolean> { return true }
}
```

### 模块声明与启动

```typescript
import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, serviceManager } from 'neo'

const appModule = new NeoModule('App', [
  { tag: 'ApiService', phase: GLOBAL_PHASE, factory: () => new ApiService([]) },
  { tag: 'AuthService', phase: GLOBAL_PHASE, factory: () => new AuthService([]) },
  { tag: 'UserService', phase: BUSINESS_PHASE, factory: () => new UserService([]),
    dependencies: ['AuthService'] },
])

// EntryAbility.onCreate
serviceManager.register(context)
serviceManager.loadModule(appModule)
await serviceManager.loginCallback()
```

### 响应式状态绑定

```typescript
import { Observable, StateBinder, serviceManager } from 'neo'

// Service 端
class UserService extends Service {
  private userObs = new Observable<User[]>([])

  async loadUsers() {
    this.userObs.setValue(await fetchUsers())  // 自动通知 UI
  }
}

// 页面端
aboutToAppear() {
  const svc = serviceManager.get<UserService>('UserService')!
  this.unbind = StateBinder.bind<User[]>(svc.getObservable(), this as Object, 'userList')
}

aboutToDisappear() { this.unbind?.() }
```

## 内置模块

| 模块 | 说明 |
|------|------|
| ServiceManager | IoC 容器，多阶段加载，依赖解析 |
| NeoModule | Koin 式可组合模块 |
| Scope | 页面级作用域，绑定生命周期 |
| StateBinder + Observable | Service → ArkUI @State 响应式桥 |
| DataRepository | Preferences / RDB / 内存统一 CRUD |
| ConfigService | rawfile JSON 配置加载 |
| ProfileManager | 多环境 dev/staging/prod |
| EventBus | 发布/订阅事件总线 |
| CacheService | LRU + TTL 内存缓存 |
| SchedulerService | 定时任务调度 |
| InterceptorChain | 拦截器链（日志/性能/错误） |
| ThemeManager | Design Token + 暗色模式 |
| ValidationService | 数据校验 |
| ConverterService | 类型转换 |
| SerializationService | 统一序列化（Date/Set/Map） |
| TestHarness | 测试工具集 |

## 多阶段加载

| 阶段 | 优先级 | 策略 | 用途 |
|------|--------|------|------|
| GLOBAL | 10 | 串行 | 基础设施 |
| BUSINESS | 20 | 串行 | 核心业务 |
| FEATURE | 30 | 并行 | 功能服务 |
| LAZY | 40 | 并行 | 非关键服务 |

```typescript
import { createPhase } from 'neo'

const CACHE_PHASE = createPhase({
  name: 'CACHE', priority: 25, waitForComplete: false, description: '缓存预热'
})
```

## 示例

- **soul-app** — Soul 风格社交 App，27 个 Service、4 个阶段、10 个页面
- **quiz-app** — 简单问答 App，入门示例

通过根目录 `build-profile.json5` 的 `modules.srcPath` 切换示例。

## 设计思想

> 详见 [一种通用中小型基于ArkTS的鸿蒙应用开发框架](https://developer.huawei.com/consumer/cn/blog/topic/03202123323591269)

在中小型鸿蒙团队中，业务逻辑往往平铺在页面和组件中——层级浅、耦合高、内聚差。Neo 提出两种约束来对抗这种混乱：

**1. 四层结构化架构**

- **entry**：页面入口、路由、一多方案
- **features**：页面交互层，不处理数据逻辑
- **domains**：领域建模层，数据获取与跨功能服务
- **infra**：无状态基础设施，三方 SDK / 数据库 / 网络

**2. 模块化服务约束**

所有功能定义为 Service，聚合为 NeoModule，由 ServiceManager 按阶段和依赖关系编排启动。核心同步加载确保 UI 立即可用，非关键服务异步后台加载。

## License

MIT
