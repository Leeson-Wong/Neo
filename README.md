# neo

**鸿蒙生态的 Koin + Spring 精华** — 轻量 DI 框架 + 实用生态模块

基于 ArkTS 的鸿蒙应用开发框架，提供 IoC/DI、模块化、响应式状态绑定、数据访问、配置管理、事件总线等开箱即用的能力。

## 核心特性

| 特性 | 对标 | 说明 |
|------|------|------|
| ServiceManager + Service | Spring IoC | DI 容器 + 多阶段加载 + 依赖解析 |
| NeoModule | Koin Module | Koin 式可组合模块，`moduleA + moduleB` |
| Scope | Koin Scope | 页面级作用域，绑定 aboutToAppear/aboutDisappear |
| StateBinder | 鸿蒙独有 | Service 数据 → ArkUI @State 响应式桥 |
| DataRepository | Spring Repository | Preferences / RDB / 内存 统一 CRUD |
| ConfigService | Spring @Value | rawfile JSON 加载 + 点号路径访问 |
| ProfileManager | Spring Profiles | 多环境 dev/staging/prod 切换 |
| EventBus | Spring ApplicationEvent | 发布/订阅事件总线 |
| CacheService | Spring @Cacheable | 内存 LRU + TTL 缓存 |
| SchedulerService | Spring @Scheduled | 定时任务调度 |
| InterceptorChain | Spring AOP | 轻量拦截器链（日志/性能/错误） |
| ThemeManager | — | Design Token + 暗色模式 + 主题切换 |
| ValidationService | Spring Validator | 数据校验框架 |
| ConverterService | Spring ConversionService | 类型转换 |
| SerializationService | — | 统一序列化（支持 Date/Set/Map） |
| TestHarness | Spring TestContext | 测试工具集 |

## 快速开始

### 1. 安装

```bash
ohpm install neo
```

### 2. 定义 Service

```typescript
import { Service } from 'neo'

class UserService extends Service {
  private users: Map<string, UserInfo> = new Map()

  constructor(services: Service[]) {
    super(services)
  }

  init() {
    console.info('[UserService] initialized')
  }

  async load(): Promise<boolean> {
    // 加载数据
    return true
  }

  async unload(): Promise<boolean> {
    this.users.clear()
    return true
  }
}
```

### 3. 使用 Module 声明依赖

```typescript
import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE } from 'neo'

const networkModule = new NeoModule('Network', [
  { tag: 'ApiService', phase: GLOBAL_PHASE, factory: () => new ApiService([]) },
  { tag: 'AuthService', phase: GLOBAL_PHASE, factory: () => new AuthService([]) },
])

const userModule = new NeoModule('User', [
  { tag: 'UserService', phase: BUSINESS_PHASE, factory: () => new UserService([]),
    dependencies: ['AuthService'] },
])

// 模块组合
const appModule = networkModule.merge(userModule)
```

### 4. 启动应用

```typescript
import { serviceManager } from 'neo'

// 在 EntryAbility.onCreate 中:
serviceManager.register(context)
serviceManager.loadModule(appModule)
await serviceManager.loginCallback()
```

### 5. 在页面中使用

```typescript
import { serviceManager, StateBinder } from 'neo'

@Entry
@Component
struct Index {
  @State userList: UserInfo[] = []
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const userService = serviceManager.get<UserService>('UserService')!
    // 响应式绑定：Service 数据变更自动刷新 UI
    this.unbind = StateBinder.bind<UserInfo[]>(userService.getObservable(), this as Object, 'userList')
  }

  aboutToDisappear() {
    this.unbind?.()  // 清理绑定
  }

  build() {
    List() {
      ForEach(this.userList, (user: UserInfo) => {
        ListItem() { Text(user.name) }
      })
    }
  }
}
```

## API 文档

### Core — DI 容器

#### ServiceManager

| 方法 | 说明 |
|------|------|
| `register(context)` | 注册应用上下文 |
| `load(scene)` | 加载场景（传统方式） |
| `loadModule(module)` | 加载 NeoModule（推荐） |
| `loginCallback()` | 触发启动流程 |
| `logoutCallback()` | 触发卸载流程 |
| `get<T>(tag)` | 获取服务实例 |
| `ready(service)` | 判断服务是否就绪 |
| `reset()` | 重置所有状态 |

#### NeoModule

```typescript
const module = new NeoModule('Name', [
  { tag: 'Svc1', phase: GLOBAL_PHASE, factory: () => new Svc1([]) },
  { tag: 'Svc2', phase: BUSINESS_PHASE, factory: () => new Svc2([]),
    dependencies: ['Svc1'] },
])

module.validate()   // 校验完整性（循环依赖、缺失依赖）
module.merge(other)  // 组合模块
module.load()        // 加载到 ServiceManager
```

#### Scope

```typescript
import { scopeManager } from 'neo'

aboutToAppear() {
  const scope = scopeManager.createScope('SettingsPage')
  scope.bindTo(this)  // 自动绑定页面生命周期
}

// 页面销毁时自动 close scope，unload 所有服务
```

#### StateBinder

```typescript
// Service 端
import { Observable } from 'neo'

class UserService extends Service {
  private userObs = new Observable<User[]>([])

  getUserObservable() { return this.userObs }

  async loadUsers() {
    const users = await fetchUsers()
    this.userObs.setValue(users)  // 自动通知 UI
  }
}

// 页面端 — 需要显式泛型 + this as Object
StateBinder.bind<User[]>(service.getUserObservable(), this as Object, 'userList')
```

### Infra — 基础设施

#### DataRepository

```typescript
import { PreferenceRepository, MemoryRepository } from 'neo'

// Preferences KV 存储
const repo = new PreferenceRepository<User>('users', context)
await repo.save('u1', { name: 'Alice', age: 30 })
const user = await repo.findById('u1')

// 内存存储（测试用）
const memRepo = new MemoryRepository<User>()
```

#### ConfigService

```typescript
import { ConfigService } from 'neo'

const config = new ConfigService(context)
await config.load('config.json')
const host = config.getString('database.host', 'localhost')
const port = config.getNumber('database.port', 3306)
```

#### EventBus

```typescript
import { eventBus } from 'neo'

const unsub = eventBus.on('user:login', (payload) => {
  console.info('User logged in')
})

eventBus.emit('user:login', { userId: 'u1' })
unsub()  // 取消订阅
```

#### CacheService

```typescript
import { CacheService } from 'neo'

const cache = new CacheService(100, 300000)  // max 100 items, default TTL 5min
cache.set('user:u1', userData, 60000)
const user = cache.get<UserData>('user:u1')

// 带自动加载
const data = await cache.getOrLoad('expensive:key', async () => {
  return await fetchExpensiveData()
}, 120000)
```

#### ThemeManager

```typescript
import { themeManager } from 'neo'

const tokens = themeManager.current()
// tokens.colors.primary, tokens.typography.body.fontSize, tokens.spacing.md

themeManager.setDarkMode(true)    // 切换暗色
themeManager.applyTheme('brand')  // 应用自定义主题
```

#### InterceptorChain

```typescript
import { InterceptorChain, LogInterceptor, PerfInterceptor } from 'neo'

const chain = new InterceptorChain([
  new LogInterceptor(),
  new PerfInterceptor(500),
])

const result = await chain.execute('UserService', 'load', async () => {
  return await userService.load()
})
```

#### ValidationService

```typescript
import { ValidationService } from 'neo'

const validator = new ValidationService()
validator.addRules({
  name: { required: true, minLength: 2 },
  email: { required: true, pattern: /^.+@.+\..+$/ },
  age: { required: true, min: 0, max: 150 },
})

const errors = validator.validate({ name: 'A', email: 'bad', age: -1 })
```

## 多阶段加载

neo 提供 4 个预定义阶段，按优先级自动排序加载：

| 阶段 | 优先级 | 策略 | 用途 |
|------|--------|------|------|
| GLOBAL | 10 | 串行等待 | 基础设施（配置/数据库/网络） |
| BUSINESS | 20 | 串行等待 | 核心业务（用户/认证/订单） |
| FEATURE | 30 | 并行触发 | 功能服务（统计/通知/推荐） |
| LAZY | 40 | 并行触发 | 非关键服务（日志/分析） |

自定义阶段：
```typescript
import { createPhase } from 'neo'

const CACHE_PHASE = createPhase({
  name: 'CACHE',
  priority: 25,
  waitForComplete: false,
  description: '缓存预热'
})
```

## 项目结构

```
neo/
├── Index.ets                    # Barrel export
├── oh-package.json5             # OHPM 包配置
├── core/                        # DI 核心
│   ├── Service.ets              #   服务基类
│   ├── ServiceManager.ets       #   IoC 容器
│   ├── PhaseConfig.ets          #   Phase 定义
│   ├── DefaultPhases.ets        #   预定义阶段
│   ├── Scene.ets                #   场景接口
│   ├── AppPropagation.ets       #   核心接口
│   ├── ServiceLifeCycle.ets     #   生命周期枚举
│   ├── NeoModule.ets       #   可组合模块
│   ├── Scope.ets                #   页面级作用域
│   ├── StateBinder.ets          #   响应式状态绑定
│   └── Interceptor.ets          #   拦截器接口 + 链
├── infra/                       # 基础设施
│   ├── data/                    #   数据访问层
│   ├── config/                  #   配置管理
│   ├── event/                   #   事件总线
│   ├── cache/                   #   缓存服务
│   ├── scheduler/               #   定时任务
│   ├── log/                     #   日志服务
│   ├── interceptors/            #   内置拦截器
│   ├── validation/              #   数据校验
│   ├── converter/               #   类型转换
│   ├── serialization/           #   序列化
│   └── test/                    #   测试工具
├── theme/                       # 设计系统
│   ├── Theme.ets                #   Design Token
│   └── ThemeManager.ets         #   主题管理
└── examples/                    # 示例应用
    ├── soul-app/                #   Soul 风格社交 App (27 services, 10 pages)
    │   └── entry/
    │       └── src/main/ets/
    │           ├── services/    #     8 infra + 12 business + 5 feature + 2 lazy
    │           ├── pages/       #     Index, Chat, Explore, Match, Profile, ...
    │           ├── components/  #     Avatar, MatchCard, MomentCard, ...
    │           ├── data/        #     Models, MockData, MockApi
    │           └── modules/     #     AppModule (NeoModule 注册)
    └── quiz-app/                #   简单问答 App (入门示例)
```

通过修改根目录 `build-profile.json5` 的 `modules.srcPath` 即可切换示例应用。

## 设计思想

> 原文：[一种通用中小型基于ArkTS的鸿蒙应用开发框架](https://developer.huawei.com/consumer/cn/blog/topic/03202123323591269)

### 背景

软件工程不仅仅是编码和设计，在鸿蒙应用开发工作过程中，很容易接触到软件工程的其他方面，即项目管理、测试、部署。一般来说组织沟通方式会通过系统设计表达出来（康威定律），大部分系统是没有明确设计的，尤其是客户端。这些软件系统功能基本是平铺开发，整体结构不超过三层，层层耦合，处处不内聚，看似有面向对象，其实都是面向过程，补丁叠补丁都是常态。

按照 Martin Fowler 的观点（《企业应用架构模式》2.1 抉择），随着领域逻辑的复杂程度的提升，领域建模程度较低的软件项目增加的工作量是近似指数级的。

由此得到三个客观情况：

1. 紧迫的任务与受限的预算
2. 开发团队较低的组织程度和建模意识
3. 随着项目不断平铺功能和补丁，增加的工作量越来越不受控制

面对以上问题，提出两种约束：

1. **相对完整的结构化设计**，在满足业务系统开发的基础上有较好的拓展性和约束，同时不能有过高的理解成本
2. **功能模块的约束**，可以给一种规范的定义，并在此基础上得到功能基础单位，如有必要编排层次性的启动顺序

### 关键设计一：结构化设计

项目架构分为四层：

- **应用入口（entry）**：功能聚集层，入口页面与一多方案等，既是所有页面、功能的门面，也是构建的集合
- **features**：功能模块页面层，通过领域建模获取数据，自身只处理页面交互逻辑，自身不处理服务器、硬盘的数据
- **domains / business**：领域建模层。培训整个团队领域驱动建模的概念和流程的成本很高，在中小型开发团队中基本是不可能的
- **infra**：基础设施层，最简单的理解就是当做二方和三方，尽可能按照可迁移到其他项目的思路设计

企业的最初和最终的目的都是**盈利**，项目最初和最终的定位都是**工具**。各层之间的设计都应考虑层级**边界渗透**的情况。

### 关键设计二：模块约束与渐进式启动

使用结构化架构方案的应用，假设存在一个 IM 软件，实际上有全局配置、请求、鉴权、消息、通话、文件等功能。功能编排有**两个问题**要解决：

1. 确定哪些功能是启动时同步加载，哪些可以放到后台异步加载
2. 加载某个功能模块时，其所有依赖的模块保证均已加载完成

解决方案：所有领域建模被命名为 XXXService，实现 Service 接口类，多个 Service 聚合为 NeoModule，ServiceManager 管理 Module 和 Service。通过 Phase（阶段）配置控制同步/异步加载策略和优先级。

### 总结

这种概念明显借鉴了 JavaBean 和 IOC。后续也很容易在这种结构上拓展日志、埋点、状态监控等功能。适配该架构的应用，对功能模块的掌控、隔离能力很强，即满足了软件工程的最初也是最终目的——**对抗需求变更对软件体系的冲击**。

十万行以上的代码或生命周期在三年以上的中小型项目，可以借鉴该设计思路。结构化不是为了"炫技"，而是为业务服务的工程手段。一个高内聚、低耦合的前端架构，能更从容地应对产品快速迭代、多端适配、性能优化等现实挑战。

## License

MIT
