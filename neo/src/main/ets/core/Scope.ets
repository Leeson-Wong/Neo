import { AppPropagation } from "./AppPropagation"
import { ServiceLifeCycle } from "./ServiceLifeCycle"
import { serviceManager } from "./ServiceManager"
import { Service } from "./Service"

/**
 * Scope — 页面级作用域，绑定到 ArkUI 页面生命周期
 */

/** 页面生命周期接口 — bindTo() 参数 */
interface PageLifecycle {
  aboutToDisappear?: () => void
}

/**
 * 作用域实例 — 管理一组页面级 Service 的生命周期
 */
export class Scope {
  readonly id: string
  private services: Map<string, AppPropagation> = new Map()
  private active: boolean = true

  constructor(id: string) {
    this.id = id
  }

  /**
   * 注册服务到此作用域
   * 服务还没有上下文时，在这里用 ServiceManager 的上下文完成注册（init() 就是在这一步执行）
   */
  register(service: AppPropagation): void {
    if (!this.active) {
      console.warn(`[Scope] Attempted to register service on closed scope '${this.id}'`)
      return
    }
    if (service.context === undefined) {
      const context = serviceManager.context
      if (context !== undefined) {
        service.register(context)
      } else {
        console.warn(`[Scope] No context for '${service.tag}': call serviceManager.register(context) before creating scoped services`)
      }
    }
    this.services.set(service.tag, service)
  }

  /**
   * 从作用域获取服务
   * 优先从作用域内查找，找不到则回退到全局 ServiceManager
   */
  get<T extends AppPropagation>(tag: string): T | undefined {
    const scoped = this.services.get(tag)
    if (scoped) {
      return scoped as T
    }
    // 回退到全局 ServiceManager
    return serviceManager.get<T>(tag)
  }

  /**
   * 获取全局 ServiceManager 中的服务（快捷方式）
   */
  getGlobal<T extends AppPropagation>(tag: string): T | undefined {
    return serviceManager.get<T>(tag)
  }

  /**
   * 作用域是否活跃
   */
  isActive(): boolean {
    return this.active
  }

  /**
   * 关闭作用域 — unload 所有服务并清理
   * 应在 aboutToDisappear 中调用
   * 走的是 logoutCallback()，服务的生命周期标记会跟着回到 INITIALIZED（卸载失败则是 FAILED）
   */
  async close(): Promise<void> {
    if (!this.active) {
      return
    }
    this.active = false

    // 并行 unload 所有作用域内的服务
    const unloadTasks: Promise<void>[] = []
    this.services.forEach(service => {
      if (service instanceof Service) {
        unloadTasks.push(service.logoutCallback())
      }
    })

    if (unloadTasks.length > 0) {
      await Promise.all(unloadTasks)
    }

    this.services.clear()
    console.info(`[Scope] Scope '${this.id}' closed and cleaned up`)
  }

  /**
   * 绑定到页面生命周期
   * 调用后，当页面 aboutToDisappear 时自动调用 scope.close()
   *
   * 使用方式（在页面组件中）:
   *   aboutToAppear() {
   *     this.scope = scopeManager.createScope('MyPage')
   *     this.scope.bindTo(this)
   *   }
   */
  bindTo(page: PageLifecycle): void {
    if (!this.active) {
      console.warn(`[Scope] Attempted to bind closed scope '${this.id}'`)
      return
    }
    const scopeRef = this
    const originalDisappear = page.aboutToDisappear

    page.aboutToDisappear = () => {
      // 先把页面原来的 aboutToDisappear 放回去，再通过页面对象去调它。
      // 不能直接调存下来的那个函数：那样会丢掉 this，页面自己的清理逻辑一碰 this 就报错。
      // 放回去之后这个钩子也就只生效一次。
      page.aboutToDisappear = originalDisappear
      scopeRef.close()
      page.aboutToDisappear?.()
    }
  }
}

/**
 * ScopeManager — 管理所有页面级作用域
 */
export class ScopeManager {
  private scopes: Map<string, Scope> = new Map()

  /**
   * 创建新的页面作用域
   * 如果同名作用域已存在且仍活跃，先关闭旧的再创建新的
   */
  createScope(id: string): Scope {
    const existing = this.scopes.get(id)
    if (existing && existing.isActive()) {
      console.warn(`[ScopeManager] Scope '${id}' already exists, closing previous instance`)
      existing.close()
    }

    const scope = new Scope(id)
    this.scopes.set(id, scope)
    console.info(`[ScopeManager] Scope '${id}' created`)
    return scope
  }

  /**
   * 获取已有作用域
   */
  getScope(id: string): Scope | undefined {
    return this.scopes.get(id)
  }

  /**
   * 关闭并移除作用域
   */
  async removeScope(id: string): Promise<void> {
    const scope = this.scopes.get(id)
    if (scope) {
      await scope.close()
      this.scopes.delete(id)
    }
  }

  /**
   * 清理所有已关闭的作用域
   */
  cleanup(): void {
    const toRemove: string[] = []
    this.scopes.forEach((scope, id) => {
      if (!scope.isActive()) {
        toRemove.push(id)
      }
    })
    toRemove.forEach(id => this.scopes.delete(id))
  }

  /**
   * 获取活跃作用域数量
   */
  activeCount(): number {
    let count = 0
    this.scopes.forEach(scope => {
      if (scope.isActive()) {
        count++
      }
    })
    return count
  }

  /**
   * 关闭并移除所有作用域
   */
  async removeAllScopes(): Promise<void> {
    const ids: string[] = []
    this.scopes.forEach((_, id) => {
      ids.push(id)
    })
    for (const id of ids) {
      await this.removeScope(id)
    }
  }
}

/**
 * 全局 ScopeManager 单例
 */
export const scopeManager = new ScopeManager()
