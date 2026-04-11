import { Scope, scopeManager } from "../../core/Scope"

/**
 * NavigationService — 声明式路由服务，集成 Scope 生命周期
 *
 * 用法:
 *   const nav = new NavigationService()
 *   nav.register('Home', HomePage)
 *   nav.register('Settings', SettingsPage)
 *
 *   // 带 Scope 的导航（自动创建/关闭页面作用域）
 *   nav.push('Settings', { userId: 'u1' })
 *
 *   nav.back()
 */
export class NavigationService {
  private routes: Map<string, NavRouteConfig> = new Map()
  private navStack: NavPathStack | undefined

  /**
   * 设置导航栈
   */
  setNavStack(stack: NavPathStack): void {
    this.navStack = stack
  }

  /**
   * 注册路由
   */
  register(name: string, config?: NavRouteConfig): void {
    this.routes.set(name, config ?? {})
  }

  /**
   * 导航到指定页面（带 Scope 自动管理）
   */
  push(name: string, param?: Object): void {
    if (!this.navStack) {
      console.error('[NavigationService] NavStack not set')
      return
    }

    // 创建页面 Scope
    scopeManager.createScope(name)

    this.navStack.pushPathByName(name, param)
  }

  /**
   * 返回上一页（自动关闭 Scope）
   */
  back(): void {
    if (!this.navStack) return

    // 关闭当前页面的 Scope
    const top = this.navStack.getParent()
    if (top) {
      scopeManager.removeScope(top.name)
    }

    this.navStack.pop()
  }

  /**
   * 替换当前页面
   */
  replace(name: string, param?: Object): void {
    if (!this.navStack) return

    // 关闭当前 Scope，创建新的
    scopeManager.removeScope(name)
    scopeManager.createScope(name)

    this.navStack.replacePathByName(name, param)
  }

  /**
   * 清空导航栈
   */
  clear(): void {
    scopeManager.scopes?.forEach((_, id) => scopeManager.removeScope(id))
    this.navStack?.clear()
  }

  /**
   * 获取当前页面名称
   */
  getCurrentRoute(): string | undefined {
    // NavPathStack 没有直接暴露当前路由名，需要从 Scope 推断
    return undefined
  }

  /**
   * 路由是否已注册
   */
  hasRoute(name: string): boolean {
    return this.routes.has(name)
  }
}

interface NavRouteConfig {
  scope?: boolean        // 是否自动创建 Scope（默认 true）
  animated?: boolean     // 是否有转场动画
}
