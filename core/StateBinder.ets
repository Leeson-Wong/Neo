/**
 * StateBinder — Service 数据 → ArkUI @State 响应式桥
 *
 * 这是 ark-layer 的核心差异化功能：
 * Service 层数据变更时，自动触发 ArkUI 的 @State 刷新。
 *
 * 原理：
 * - Service 内部维护可观察的数据源（StateBinder.Observable）
 * - bind() 将 Observable 映射到 ArkUI 组件的 @State 属性
 * - 当 Service 调用 observable.setValue() 时，自动触发组件刷新
 *
 * 用法:
 *   // Service 端:
 *   class UserService extends Service {
 *     private userObs = new StateBinder.Observable<User | null>(null)
 *
 *     getUserObservable() { return this.userObs }
 *
 *     async loadUser() {
 *       const user = await fetchUser()
 *       this.userObs.setValue(user)  // 自动通知所有绑定的 UI
 *     }
 *   }
 *
 *   // ArkUI 页面端:
 *   @State userList: User[] = []
 *
 *   aboutToAppear() {
 *     const userService = serviceManager.get<UserService>('UserService')!
 *     StateBinder.bind(userService.getUserObservable(), this, 'userList')
 *   }
 */
export class StateBinder {
  /**
   * 可观察数据源 — Service 持有，UI 监听
   */
  static Observable = class<T> {
    private value_: T
    private listeners: Set<(value: T) => void> = new Set()

    constructor(initialValue: T) {
      this.value_ = initialValue
    }

    getValue(): T {
      return this.value_
    }

    setValue(newValue: T): void {
      if (this.value_ === newValue) {
        return
      }
      this.value_ = newValue
      this.notify()
    }

    onChange(listener: (value: T) => void): () => void {
      this.listeners.add(listener)
      return () => {
        this.listeners.delete(listener)
      }
    }

    private notify(): void {
      this.listeners.forEach(fn => {
        try {
          fn(this.value_)
        } catch (e) {
          console.error('[StateBinder.Observable] Listener error', e)
        }
      })
    }
  }

  /**
   * 将 Service 的 Observable 绑定到 ArkUI 组件的 @State 属性
   *
   * @param observable  Service 持有的可观察数据源
   * @param component   ArkUI 组件实例（this）
   * @param stateKey    @State 属性名
   * @returns 取消绑定的函数
   */
  static bind<T>(
    observable: InstanceType<typeof StateBinder.Observable>,
    component: Record<string, Object>,
    stateKey: string
  ): () => void {
    // 初始化：把当前值写入 @State
    try {
      (component as Record<string, Object>)[stateKey] = observable.getValue() as Object
    } catch (e) {
      console.error(`[StateBinder] Initial value set failed for '${stateKey}'`, e)
    }

    // 监听变更
    const unlisten = observable.onChange((newValue: T) => {
      try {
        (component as Record<string, Object>)[stateKey] = newValue as Object
      } catch (e) {
        console.error(`[StateBinder] Update failed for '${stateKey}'`, e)
      }
    })

    return unlisten
  }

  /**
   * 批量绑定多个 Observable → @State
   *
   * @param bindings  [{ observable, component, stateKey }, ...]
   * @returns 取消所有绑定的函数
   */
  static bindAll(bindings: Array<{
    observable: InstanceType<typeof StateBinder.Observable>,
    component: Record<string, Object>,
    stateKey: string
  }>): () => void {
    const unbindFns = bindings.map(b => StateBinder.bind(b.observable, b.component, b.stateKey))
    return () => {
      unbindFns.forEach(fn => fn())
    }
  }
}
