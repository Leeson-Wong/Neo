/**
 * 多阶段加载系统使用示例
 *
 * 本文件展示如何使用新的多阶段加载系统配置服务加载流程
 */

import { serviceManager } from './ServiceManager'
import { createPhase, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE } from './DefaultPhases'
import { Service } from './Service'
import { PhaseConfig } from './PhaseConfig'

// ==================== 示例服务定义 ====================

/**
 * 示例: 配置服务 (全局核心阶段)
 */
class ConfigService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[ConfigService] Loading configuration...')
    // 模拟异步加载
    await this.delay(100)
    console.log('[ConfigService] Configuration loaded')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 数据库服务 (全局核心阶段)
 */
class DatabaseService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[DatabaseService] Connecting to database...')
    await this.delay(200)
    console.log('[DatabaseService] Database connected')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 用户服务 (业务核心阶段,依赖 DatabaseService)
 */
class UserService extends Service {
  constructor() {
    super([])  // 依赖在 load 中动态获取
  }

  async load(): Promise<boolean> {
    console.log('[UserService] Initializing user service...')
    // 等待依赖服务
    const db = serviceManager.get<DatabaseService>('DatabaseService')
    if (db) {
      await this.delay(150)
      console.log('[UserService] User service initialized')
    }
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 认证服务 (业务核心阶段)
 */
class AuthService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[AuthService] Initializing authentication...')
    await this.delay(100)
    console.log('[AuthService] Authentication service ready')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 统计服务 (功能阶段,并行加载)
 */
class AnalyticsService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[AnalyticsService] Starting analytics...')
    await this.delay(300)  // 模拟较慢的加载
    console.log('[AnalyticsService] Analytics service ready')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 通知服务 (功能阶段,并行加载)
 */
class NotificationService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[NotificationService] Setting up notifications...')
    await this.delay(200)
    console.log('[NotificationService] Notification service ready')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

/**
 * 示例: 日志服务 (延迟阶段)
 */
class LogService extends Service {
  constructor() {
    super([])
  }

  async load(): Promise<boolean> {
    console.log('[LogService] Initializing logging...')
    await this.delay(100)
    console.log('[LogService] Logging service ready')
    return true
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// ==================== 使用示例 ====================

/**
 * 示例 1: 使用预定义阶段
 */
export async function example1_PredefinedPhases() {
  console.log('========== Example 1: Using Predefined Phases ==========')

  // 阶段 1: 全局核心服务 (串行等待)
  serviceManager.load({
    phase: GLOBAL_PHASE,
    sceneList: [
      new ConfigService(),
      new DatabaseService()
    ]
  })

  // 阶段 2: 业务核心服务 (串行等待)
  serviceManager.load({
    phase: BUSINESS_PHASE,
    sceneList: [
      new UserService(),
      new AuthService()
    ]
  })

  // 阶段 3: 功能服务 (并行触发)
  serviceManager.load({
    phase: FEATURE_PHASE,
    sceneList: [
      new AnalyticsService(),
      new NotificationService()
    ]
  })

  // 阶段 4: 延迟加载服务 (并行触发)
  serviceManager.load({
    phase: LAZY_PHASE,
    sceneList: [
      new LogService()
    ]
  })

  // 触发登录流程(多阶段加载)
  await serviceManager.loginCallback()
  console.log('========== Example 1 Complete ==========\n')
}

/**
 * 示例 2: 创建自定义阶段
 */
export async function example2_CustomPhases() {
  console.log('========== Example 2: Using Custom Phases ==========')

  // 创建自定义阶段
  const CUSTOM_PHASE = createPhase({
    name: 'CUSTOM',
    priority: 25,  // 在 BUSINESS(20) 和 FEATURE(30) 之间
    waitForComplete: false,  // 并行触发
    description: '自定义阶段示例'
  })

  serviceManager.load({
    phase: GLOBAL_PHASE,
    sceneList: [
      new ConfigService()
    ]
  })

  serviceManager.load({
    phase: BUSINESS_PHASE,
    sceneList: [
      new DatabaseService()
    ]
  })

  // 使用自定义阶段
  serviceManager.load({
    phase: CUSTOM_PHASE,
    sceneList: [
      new AuthService(),
      new UserService()
    ]
  })

  serviceManager.load({
    phase: FEATURE_PHASE,
    sceneList: [
      new AnalyticsService()
    ]
  })

  await serviceManager.loginCallback()
  console.log('========== Example 2 Complete ==========\n')
}

/**
 * 示例 3: 混合使用预定义和自定义阶段
 */
export async function example3_MixedPhases() {
  console.log('========== Example 3: Mixed Predefined and Custom Phases ==========')

  // 定义多个自定义阶段
  const CACHED_PHASE = createPhase({
    name: 'CACHED',
    priority: 35,
    waitForComplete: false,
    description: '缓存服务阶段'
  })

  const REPORT_PHASE = createPhase({
    name: 'REPORT',
    priority: 45,
    waitForComplete: false,
    description: '报表服务阶段'
  })

  // 加载各个阶段
  serviceManager.load({
    phase: GLOBAL_PHASE,
    sceneList: [new ConfigService()]
  })

  serviceManager.load({
    phase: BUSINESS_PHASE,
    sceneList: [new DatabaseService(), new UserService()]
  })

  serviceManager.load({
    phase: FEATURE_PHASE,
    sceneList: [new AuthService(), new NotificationService()]
  })

  // 自定义阶段
  serviceManager.load({
    phase: CACHED_PHASE,
    sceneList: [new AnalyticsService()]
  })

  serviceManager.load({
    phase: REPORT_PHASE,
    sceneList: [new LogService()]
  })

  await serviceManager.loginCallback()
  console.log('========== Example 3 Complete ==========\n')
}

/**
 * 示例 4: 动态创建多个阶段
 */
export async function example4_DynamicPhases() {
  console.log('========== Example 4: Dynamically Creating Phases ==========')

  // 动态创建阶段配置
  const phaseConfigs = [
    { name: 'PHASE_1', priority: 10, waitForComplete: true, description: '' } as PhaseConfig,
    { name: 'PHASE_2', priority: 20, waitForComplete: true, description: '' } as PhaseConfig,
    { name: 'PHASE_3', priority: 30, waitForComplete: false, description: '' } as PhaseConfig,
    { name: 'PHASE_4', priority: 40, waitForComplete: false, description: '' } as PhaseConfig,
    { name: 'PHASE_5', priority: 50, waitForComplete: false, description: '' } as PhaseConfig
  ]

  // 为每个阶段加载服务
  phaseConfigs.forEach((config, index) => {
    const phase = createPhase({
      name: config.name,
      priority: config.priority,
      waitForComplete: config.waitForComplete,
      description: `动态阶段 ${index + 1}`
    })

    serviceManager.load({
      phase: phase,
      sceneList: [
        new LogService()  // 示例服务
      ]
    })
  })

  await serviceManager.loginCallback()
  console.log('========== Example 4 Complete ==========\n')
}

// ==================== 导出 ====================

export {
  // 示例服务
  ConfigService,
  DatabaseService,
  UserService,
  AuthService,
  AnalyticsService,
  NotificationService,
  LogService
}
