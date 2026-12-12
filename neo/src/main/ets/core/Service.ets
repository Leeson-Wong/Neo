import { common } from '@kit.AbilityKit'
import { AppPropagation } from "./AppPropagation"
import { serviceManager } from "./ServiceManager"
import { ServiceLifeCycle } from "./ServiceLifeCycle"

/**
 * Service
 * 构造函数中不能使用上下文
 * init中可安全获取上下文
 * loginCallback登录时会被触发
 * logoutCallback登出时会被触发
 *
 * 生命周期:
 *   NONE → INITIALIZED（register）→ WORKING（load 返回 true）→ INITIALIZED（unload 返回 true）
 *   load() / unload() 返回 false 或抛错 → FAILED：打 error 日志、唤醒在等它的服务，不会卡住启动
 */
export abstract class Service implements AppPropagation {
  private lifecycle: ServiceLifeCycle = ServiceLifeCycle.NONE
  context: common.Context | undefined
  depServices: AppPropagation[] = []
  /**
   * 服务唯一标识，默认取类名。
   * 类改名（或开了混淆、类名被改写）时它跟着变，serviceManager.get(tag) 和 dependencies 就会对不上，
   * 正式项目里建议显式写死：override tag = 'UserService'
   */
  tag: string = this.constructor.name

  constructor(services: Service[]) {
    this.depServices = services
  }

  /**
   * 将自己注册到整个应用中，统一上下文并完成初始化
   *
   * @param cxt 应用上下文
   */
  register = (cxt: common.Context): void => {
    this.context = cxt
    try {
      this.init()
    } catch (error) {
      console.error(`[Service] '${this.tag}' init() threw an error`, error)
      throw error as Error
    }
    this.lifecycle = ServiceLifeCycle.INITIALIZED
  }

  /**
   * 加载。返回的 Promise 在 load() 结束时 resolve，不会 reject：
   * load() 返回 false 或抛错都算失败，会被标成 FAILED。
   */
  loginCallback = async (): Promise<void> => {
    // 先撤掉就绪标记再加载：重复登录时上一个标记还是 WORKING，不撤的话等它的服务会立刻放行
    this.setLifecycle(ServiceLifeCycle.INITIALIZED)
    try {
      const loaded = await this.load()
      if (loaded) {
        this.setLifecycle(ServiceLifeCycle.WORKING)
      } else {
        this.fail('load()', undefined)
      }
    } catch (error) {
      this.fail('load()', error as Error)
    }
  }

  /**
   * 卸载。和 loginCallback 一样不会 reject，unload() 返回 false 或抛错会被标成 FAILED。
   */
  logoutCallback = async (): Promise<void> => {
    try {
      const unloaded = await this.unload()
      if (unloaded) {
        this.setLifecycle(ServiceLifeCycle.INITIALIZED)
      } else {
        this.fail('unload()', undefined)
      }
    } catch (error) {
      this.fail('unload()', error as Error)
    }
  }

  /**
   * NOTE ！！！不可以在这里使用网络IO！！！ 主要是为了初始化成员属性，初始化完成的并不能直接使用
   */
  init() {}

  // 数据齐备开始初始化，完成后即可转换状态到WORKING；返回 false 表示加载失败
  async load(): Promise<boolean> { return true }

  // 必须是异步的；返回 false 表示卸载失败
  async unload(): Promise<boolean> { return true }

  /**
   * 切换企业状态时重新加载：先卸载再加载，两步都结束才 resolve。
   * 卸载失败（FAILED）时不再加载。
   */
  reload = async (): Promise<void> => {
    await this.logoutCallback()
    if (this.lifecycle === ServiceLifeCycle.FAILED) {
      return
    }
    await this.loginCallback()
  }

  /** 加载/卸载失败：打日志、标成 FAILED，并唤醒所有在等它的服务 */
  private fail(action: string, error: Error | undefined): void {
    if (error === undefined) {
      console.error(`[Service] '${this.tag}' ${action} returned false`)
    } else {
      console.error(`[Service] '${this.tag}' ${action} threw an error`, error)
    }
    this.setLifecycle(ServiceLifeCycle.FAILED)
  }

  private setLifecycle(lifecycle: ServiceLifeCycle): void {
    this.lifecycle = lifecycle
    serviceManager.refreshNode(this, lifecycle)
  }
}
