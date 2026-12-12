/**
 * core 测试公用的夹具。请用 `node scripts/test-core.mjs` 运行，它会把 core 源码准备好并设置 NEO_CORE_DIR。
 */
import { afterEach, beforeEach } from 'node:test'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/** 加载一份 core 源码（同一个名字永远拿到同一个模块实例，和真实运行时一致） */
export function loadCore(name) {
  if (!process.env.NEO_CORE_DIR) {
    throw new Error('请用 `node scripts/test-core.mjs` 运行 core 测试')
  }
  return import(pathToFileURL(join(process.env.NEO_CORE_DIR, `${name}.ts`)).href)
}

export const { Service } = await loadCore('Service')
export const { serviceManager } = await loadCore('ServiceManager')
export const { NeoModule } = await loadCore('NeoModule')
export const { GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE } = await loadCore('DefaultPhases')

/** 假的应用上下文。core 不调用它的任何成员，只要能认出是同一个对象 */
export const CONTEXT = { name: 'fake-context' }

/**
 * 测试用 Service。tag 显式给；load()/unload() 的行为由 hooks 决定，默认都返回 true。
 *
 *   new Fake('User', [auth], { load: async () => false, unload: async () => { throw new Error('x') } })
 */
export class Fake extends Service {
  constructor(tag, deps = [], hooks = {}) {
    super(deps)
    this.tag = tag
    this.hooks = hooks
    this.inits = 0
    this.loads = 0
    this.unloads = 0
  }

  init() {
    this.inits += 1
  }

  async load() {
    this.loads += 1
    return this.hooks.load ? this.hooks.load() : true
  }

  async unload() {
    this.unloads += 1
    return this.hooks.unload ? this.hooks.unload() : true
  }
}

/** 一个可以稍后再 resolve/reject 的 Promise */
export function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** 让事件循环转一会儿（ms 毫秒，默认 0），等微任务和定时器跑完 */
export const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))

const LOG_LEVELS = ['error', 'warn', 'log', 'info']

/**
 * 每个用例前后：清空 serviceManager、关掉慢加载提醒、接管 console。
 * 返回的对象里是当前用例收集到的日志（按级别），可以断言框架说了什么。
 */
export function useQuietManager() {
  const logs = { error: [], warn: [], log: [], info: [] }
  const original = {}
  beforeEach(() => {
    serviceManager.reset()
    serviceManager.slowWarningMs = 0
    for (const level of LOG_LEVELS) {
      original[level] = console[level]
      logs[level].length = 0
      console[level] = (...args) => {
        logs[level].push(args.map(String).join(' '))
      }
    }
  })
  afterEach(() => {
    for (const level of LOG_LEVELS) {
      console[level] = original[level]
    }
  })
  return logs
}
