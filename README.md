# ark-layer
基于一种通用中小型基于ArkTS的鸿蒙应用开发框架的架构约束

## 快速开始

### 项目简介

**ark-layer** 是一个基于 ArkTS 的轻量级鸿蒙应用开发框架，提供结构化的分层架构和服务管理能力，基于[一种通用中小型基于ArkTS的鸿蒙应用开发框架](https://developer.huawei.com/consumer/cn/blog/topic/03202123323591269)指导开发。
通过控制反转(IoC)和多阶段加载机制，帮助开发者构建可维护、可扩展的鸿蒙应用。除整体、局部结构外，其他部分不做约束根据实际业务细节调整。

### 核心特性

- **分层架构**：清晰的 `domain`(业务层)、`infra`(基础设施层)、`pages`(视图层) 三层分离
- **服务管理**：基于 ServiceManager 的依赖注入和生命周期管理
- **多阶段加载**：支持 GLOBAL/BUSINESS/FEATURE/LAZY 四个预定义阶段，可自定义扩展
- **Agent 辅助**：内置 ark-layer Skill，智能检查代码规范、生成模板

### 基础使用

#### 1. 引入核心模块

```typescript
// 导入核心服务管理器
import { serviceManager } from './core/ServiceManager'
import { GLOBAL_PHASE, BUSINESS_PHASE } from './core/DefaultPhases'
import { Service } from './core/Service'
```

#### 2. 创建业务服务

```typescript
// src/main/ets/domain/user/UserService.ets
import { Service } from '../../core/Service'

export class UserService extends Service {
  private users: Map<string, UserInfo> = new Map()

  constructor(depServices: Service[] = []) {
    super(depServices, 'UserService')
  }

  // 初始化阶段（同步）
  init(): void {
    console.log('[UserService] 初始化')
  }

  // 加载阶段（异步）
  async load(): Promise<void> {
    console.log('[UserService] 加载数据')
    // 从数据库或网络加载用户数据
  }

  // 获取用户信息
  getUserInfo(userId: string): UserInfo | undefined {
    return this.users.get(userId)
  }

  // 清理阶段
  unload(): void {
    this.users.clear()
    console.log('[UserService] 清理完成')
  }
}
```

#### 3. 初始化应用服务

```typescript
// entry/src/main/ets/XXXApp.ets
import { serviceManager } from '../core/ServiceManager'
import { GLOBAL_PHASE, BUSINESS_PHASE } from '../core/DefaultPhases'
import { StorageService } from '../infra/storage/StorageService'
import { UserService } from '../domain/user/UserService'

export class XXXApp {
  static async init(context: Context): Promise<void> {
    // 1. 注册应用上下文
    serviceManager.register(context)

    // 2. 加载全局核心服务（串行等待完成）
    serviceManager.load({
      phase: GLOBAL_PHASE,
      sceneList: [
        new StorageService([])
      ]
    })

    // 3. 加载业务服务（串行等待完成）
    serviceManager.load({
      phase: BUSINESS_PHASE,
      sceneList: [
        new UserService([
          serviceManager.get<StorageService>('StorageService')
        ])
      ]
    })

    // 4. 触发登录流程
    await serviceManager.loginCallback()
  }
}
```

#### 4. 在页面中使用服务

```typescript
// entry/src/main/ets/pages/Index.ets
import { serviceManager } from '../core/ServiceManager'
import { UserService } from '../domain/user/UserService'

@Entry
@Component
struct Index {
  @State message: string = 'Hello World'
  private userService: UserService = serviceManager.get<UserService>('UserService')!

  aboutToAppear(): void {
    const userInfo = this.userService.getUserInfo('user123')
    if (userInfo) {
      this.message = `Welcome, ${userInfo.name}!`
    }
  }

  build() {
    Row() {
      Column() {
        Text(this.message)
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
      }
      .width('100%')
    }
    .height('100%')
  }
}
```

### 使用 Agent 辅助开发

ark-layer 提供了内置的 Agent Skill，帮助你快速生成符合规范的代码。

#### 调用方式

```
/ark-layer
```

#### 常用场景

**1. 检查 Service 是否符合规范**
```
/ark-layer 检查 UserService 是否符合规范
```

**2. 创建新的 Service**
```
/ark-layer 创建一个 UserProfileService，依赖 StorageService
```

**3. 验证分层架构**
```
/ark-layer 检查项目是否符合分层规范
```

**4. 检测循环依赖**
```
/ark-layer 检查项目中是否存在循环依赖
```

**5. 生成完整示例**
```
/ark-layer 生成一个完整的订单管理 Service 示例
```

### 项目结构建议

```
entry/src/main/ets/
├── XXXApp.ets          # 应用层服务编排
├── core/                   # ark-layer 核心模块
│   ├── Service.ets
│   ├── ServiceManager.ets
│   ├── DefaultPhases.ets
│   └── ...
├── infra/                  # 基础设施层
│   ├── storage/           # 数据存储
│   ├── network/           # 网络请求
│   └── audio/             # 音频播放
├── domain/                 # 业务领域层
│   ├── user/              # 用户模块
│   ├── focus/             # 专注模块
│   └── achievement/       # 成就模块
└── pages/                  # 视图层
    ├── Index.ets
    └── ...
```

### 进阶学习

- **多阶段加载系统**：查看下方[多阶段加载系统使用指南](#多阶段加载系统使用指南)
- **完整架构规范**：参考 [Agent.md](./Agent.md) 了解详细的架构设计原则
- **最佳实践**：使用 `/ark-layer` Agent 获取实时的代码规范检查和建议

## 多阶段加载系统使用指南

### 概述

ServiceManager 已从[原文章方案](https://developer.huawei.com/consumer/cn/blog/topic/03202123323591269)硬编码的两阶段加载(GLOBAL/BUSINESS)升级为可配置的多阶段加载系统,支持:
- 灵活定义多个加载阶段
- 每个阶段可配置是否等待完成(串行/并行)
- 节点间依赖关系自动解析和等待

### 核心概念

#### Phase (阶段)

阶段是服务加载的逻辑分组,每个阶段包含:
- **name**: 阶段名称(唯一标识)
- **priority**: 优先级(数字越小越先加载)
- **waitForComplete**: 是否等待该阶段所有节点完成
- **description**: 阶段描述(可选)

#### 预定义阶段

系统提供了 4 个预定义阶段(位于 `DefaultPhases.ets`):

```typescript
// 1. GLOBAL (优先级 10) - 全局核心服务,串行等待
GLOBAL_PHASE

// 2. BUSINESS (优先级 20) - 业务核心服务,串行等待
BUSINESS_PHASE

// 3. FEATURE (优先级 30) - 功能服务,并行触发
FEATURE_PHASE

// 4. LAZY (优先级 40) - 延迟加载服务,并行触发
LAZY_PHASE
```

### 使用方式

#### 方式一: 使用预定义阶段

```typescript
import { serviceManager } from './infra/baseservice/ServiceManager'
import { GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE } from './infra/baseservice/DefaultPhases'
import { MyService } from './services/MyService'

// 场景 1: 全局核心服务(串行等待)
serviceManager.load({
  phase: GLOBAL_PHASE,
  sceneList: [
    new ConfigService([]),
    new DatabaseService([]),
    new NetworkService([])
  ]
})

// 场景 2: 业务核心服务(串行等待)
serviceManager.load({
  phase: BUSINESS_PHASE,
  sceneList: [
    new UserService([]),
    new AuthService([])
  ]
})

// 场景 3: 功能服务(并行触发)
serviceManager.load({
  phase: FEATURE_PHASE,
  sceneList: [
    new AnalyticsService([]),
    new NotificationService([])
  ]
})
```

#### 方式二: 创建自定义阶段

```typescript
import { createPhase } from './infra/baseservice/DefaultPhases'

// 创建自定义阶段
const CUSTOM_PHASE = createPhase({
  name: 'CUSTOM',
  priority: 25,           // 在 BUSINESS(20) 和 FEATURE(30) 之间
  waitForComplete: false, // 并行触发,不等待完成
  description: '自定义阶段'
})

// 使用自定义阶段
serviceManager.load({
  phase: CUSTOM_PHASE,
  sceneList: [
    new MyCustomService([])
  ]
})
```

#### 方式三: 混合使用预定义和自定义阶段

```typescript
import { GLOBAL_PHASE } from './infra/baseservice/DefaultPhases'
import { createPhase } from './infra/baseservice/DefaultPhases'

// 定义额外的阶段
const CACHED_PHASE = createPhase({
  name: 'CACHED',
  priority: 35, // 在 FEATURE(30) 之后
  waitForComplete: false,
  description: '缓存服务,并行加载'
})

// 加载多个阶段
serviceManager.load({
  phase: GLOBAL_PHASE,
  sceneList: [coreServices]
})

serviceManager.load({
  phase: BUSINESS_PHASE,
  sceneList: [businessServices]
})

serviceManager.load({
  phase: CACHED_PHASE,
  sceneList: [cacheServices]
})
```

### 加载行为说明

#### 串行等待 (waitForComplete: true)

```typescript
const SERIAL_PHASE = createPhase({
  name: 'SERIAL',
  priority: 10,
  waitForComplete: true, // 串行等待
  description: '串行阶段'
})

// 行为:
// 1. 触发该阶段所有服务
// 2. 等待所有服务依赖解析
// 3. 等待所有服务加载完成(状态变为 WORKING)
// 4. 才会进入下一阶段
```

#### 并行触发 (waitForComplete: false)

```typescript
const PARALLEL_PHASE = createPhase({
  name: 'PARALLEL',
  priority: 20,
  waitForComplete: false, // 并行触发
  description: '并行阶段'
})

// 行为:
// 1. 触发该阶段所有服务
// 2. 立即进入下一阶段(不等待完成)
// 3. 服务在后台继续加载
```

#### 依赖关系等待

**重要**: 即使是并行触发,节点间的依赖关系仍会自动等待

```typescript
// 示例: UserService 依赖 AuthService
const authSvc = new AuthService([])
const userSvc = new UserService([authSvc])

serviceManager.load({
  phase: PARALLEL_PHASE,
  sceneList: [authSvc, userSvc]
})

// 即使 PARALLEL_PHASE 是并行触发:
// - userSvc 也会等待 authSvc 完成后才开始加载
// - 这是通过 depServices 依赖声明自动实现的
```

### 最佳实践

#### 1. 阶段划分建议

```typescript
// ✅ 推荐: 4 层阶段架构
1. GLOBAL (priority: 10)   - 基础设施(配置、数据库、网络)
2. BUSINESS (priority: 20) - 业务核心(用户、认证、订单)
3. FEATURE (priority: 30)  - 功能服务(统计、通知、推荐)
4. LAZY (priority: 40)     - 延迟服务(日志、分析、上报)
```

#### 2. 优先级设置建议

```typescript
// ✅ 推荐: 使用 10 的倍数,方便插入新阶段
GLOBAL: 10
BUSINESS: 20
FEATURE: 30
LAZY: 40

// 如果需要插入新阶段,可以:
CACHED: 25  // 在 BUSINESS 和 FEATURE 之间
```

#### 3. 等待策略选择

```typescript
// ✅ 推荐: 关键服务串行等待
waitForComplete: true  // 基础设施、核心业务

// ✅ 推荐: 次要服务并行触发
waitForComplete: false // 功能服务、辅助工具
```

#### 4. 依赖声明示例

```typescript
// ✅ 推荐: 明确声明依赖
class UserService extends Service {
  constructor() {
    super([
      serviceManager.get<AuthService>('AuthService'),
      serviceManager.get<DatabaseService>('DatabaseService')
    ])
  }
}

// ❌ 避免: 隐式依赖
class UserService extends Service {
  constructor() {
    super([]) // 依赖关系不明确
  }

  async load() {
    // 如果在这里直接使用其他服务,可能会导致未初始化错误
    const user = await authService.getUser() // ❌ 危险
  }
}
```

### 完整示例

```typescript
// entry/src/main/ets/XXXApp.ets
import { serviceManager } from './infra/baseservice/ServiceManager'
import { GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, createPhase } from './infra/baseservice/DefaultPhases'
import { ConfigService } from './services/ConfigService'
import { DatabaseService } from './services/DatabaseService'
import { UserService } from './services/UserService'
import { AnalyticsService } from './services/AnalyticsService'

export class XXXApp {
  static async init(context: Context) {
    // 1. 注册上下文
    serviceManager.register(context)

    // 2. 加载全局核心服务(串行等待)
    serviceManager.load({
      phase: GLOBAL_PHASE,
      sceneList: [
        new ConfigService([]),
        new DatabaseService([])
      ]
    })

    // 3. 加载业务核心服务(串行等待)
    serviceManager.load({
      phase: BUSINESS_PHASE,
      sceneList: [
        new UserService([
          serviceManager.get<DatabaseService>('DatabaseService')
        ])
      ]
    })

    // 4. 加载功能服务(并行触发)
    serviceManager.load({
      phase: FEATURE_PHASE,
      sceneList: [
        new AnalyticsService([
          serviceManager.get<UserService>('UserService')
        ])
      ]
    })

    // 5. 触发登录流程(多阶段自动加载)
    await serviceManager.loginCallback()
  }
}
```

### 常见问题

#### Q1: 如何确定服务的加载顺序?

A: 服务加载顺序由两个因素决定:
1. **阶段优先级 (priority)**: 数字越小越先加载
2. **节点依赖 (depServices)**: 依赖关系会自动等待

#### Q2: 并行阶段的服务会不会乱序?

A: 不会。即使并行触发,依赖关系仍会保证:
- UserService 依赖 AuthService,则 UserService 会等待 AuthService 完成后才开始

#### Q3: 如何调试服务加载过程?

A: 查看 console 日志,ServiceManager 会输出每个阶段的加载信息:
```typescript
[ServiceManager] Phase [GLOBAL] loading sequentially (waiting for completion)
[ServiceManager] Phase [BUSINESS] loading sequentially (waiting for completion)
[ServiceManager] Phase [FEATURE] triggered in parallel (not waiting)
```

#### Q4: 如何添加新的阶段?

A: 使用 `createPhase` 函数:
```typescript
const MY_PHASE = createPhase({
  name: 'MY_PHASE',
  priority: 25, // 根据需要设置
  waitForComplete: true, // 根据需要设置
  description: '我的阶段'
})
```
