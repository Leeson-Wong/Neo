import { common } from '@kit.AbilityKit'
import { ServiceLifeCycle } from "./ServiceLifeCycle";
import { AppPropagation } from "./AppPropagation";
import { Scene } from "./Scene";
import { Phase, comparePhases } from "./PhaseConfig";
import { NeoModule } from "./NeoModule";

interface LifecycleWaiter {
  target: ServiceLifeCycle
  resolve: () => void
  /** 等太久时的提醒；等到了就取消 */
  timer: number
}

/**
 * 阶段场景集合
 * 用于按阶段管理服务节点
 */
interface PhaseScene {
  phase: Phase
  nodes: Set<AppPropagation>
}

function lifecycleName(lifecycle: ServiceLifeCycle): string {
  switch (lifecycle) {
    case ServiceLifeCycle.NONE:
      return 'NONE'
    case ServiceLifeCycle.INITIALIZED:
      return 'INITIALIZED'
    case ServiceLifeCycle.WORKING:
      return 'WORKING'
    default:
      return 'FAILED'
  }
}

/**
 * NOTE 尽量把这个类控制在infra，如果不得不往上移，说明项目在失控
 * 设计思路借鉴了Spring的BeanFactory，Scene事实上是依赖森林（最好是只是一棵树）
 *
 * 多阶段加载支持:
 * - 支持配置多个加载阶段
 * - 每个阶段可配置是否等待完成(串行/并行)
 * - 节点间依赖关系自动解析和等待
 */
class ServiceManager implements AppPropagation {
  tag: string = "BOOTSTRAP"
  context: common.Context | undefined
  depServices: AppPropagation[] = []
  /**
   * 等一个服务变状态超过这个毫秒数，就打一条 warning 指出卡在谁身上（<= 0 关闭）。
   * load() 一直不返回时框架没法替它失败，但至少要让人看得见。
   */
  slowWarningMs: number = 10000
  private phaseScenes: Map<string, PhaseScene> = new Map()  // 按阶段名称分组的场景集合
  private serviceMap: Map<string, AppPropagation> = new Map
  private serviceLoginMark: Map<string, ServiceLifeCycle> = new Map
  private dependentMap: Map<string, Set<string>> = new Map
  private lifecycleWaiters: Map<string, LifecycleWaiter[]> = new Map
  private loginInvoked: Set<string> = new Set
  private logoutInvoked: Set<string> = new Set
  private loginTriggerPromises: Map<string, Promise<void>> = new Map
  private loginWorkingPromises: Map<string, Promise<void>> = new Map
  private logoutPromises: Map<string, Promise<void>> = new Map
  private loginStack: string[] = []   // 正在同步展开依赖的服务：又走回自己 = 依赖成环
  private logoutStack: string[] = []  // 同上，卸载时沿「谁依赖我」展开

  public register = (cxt: common.Context): void => {
    this.context = cxt
    this.serviceMap.forEach(item => {
      item.register(this.context!)
    })
  }

  /**
   * 构建一棵树
   *
   * 1、待实现，不影响启动
   * 2、当前看起来可以直接从declareDeps开始递归，但是这里仍可以做一些其他事情（校验、日志），留下战术空间
   */
  public declareDeps = (svc: AppPropagation) => {
    if (!svc) {
      return
    }
    if (svc.depServices && svc.depServices.length > 0) {
      svc.depServices.forEach(item => {
        this.trackDependency(svc, item)
      })
    }
    if (this.serviceMap.has(svc.tag)) {
      return
    }
    this.serviceMap.set(svc.tag, svc)
    svc.register(this.context!)
    if (svc.depServices && svc.depServices.length > 0) {
      svc.depServices.forEach(item => {
        this.declareDeps(item)
      })
    }
  }

  /**
   * 加载场景配置
   * 按阶段组织服务节点,支持多阶段配置
   */
  public load = (scene: Scene) => {
    const phaseName = scene.phase.name

    // 如果该阶段不存在,创建新的阶段场景集合
    if (!this.phaseScenes.has(phaseName)) {
      this.phaseScenes.set(phaseName, {
        phase: scene.phase,
        nodes: new Set()
      })
    }

    // 将服务节点添加到对应阶段
    const phaseScene = this.phaseScenes.get(phaseName)!
    scene.sceneList.forEach((item: AppPropagation) => {
      this.declareDeps(item)
      phaseScene.nodes.add(item)
    })
  }

  /**
   * 加载模块（Koin 式声明）
   * 将 NeoModule 拆分为 Scene 并逐个加载
   */
  public loadModule = (module: NeoModule) => {
    module.load(this.context)
  }

  /**
   * 多阶段登录回调
   * 按照阶段优先级依次加载:
   * - 如果阶段配置 waitForComplete=true,则等待该阶段所有节点完成
   * - 如果阶段配置 waitForComplete=false,则触发后立即进入下一阶段
   *
   * 注意: 节点间的依赖关系会自动处理,无论阶段配置如何
   *
   * 不会 reject,也不会一直挂起:
   * - load() 返回 false 或抛错的服务会被标成 FAILED 并打 error 日志,依赖它的服务不会被启动
   * - 「需要等待」的阶段里只要有服务没变成 WORKING,后面的阶段就不再触发
   * - 失败的服务可以用 getFailedTags() 查到
   */
  public loginCallback = async (): Promise<void> => {
    this.resetLoginFlowState()

    // 按优先级排序所有阶段
    const sortedPhases = Array.from(this.phaseScenes.values())
      .sort((a, b) => comparePhases(a.phase, b.phase))

    let blockedBy: string = ""
    // 依次处理每个阶段
    for (const phaseScene of sortedPhases) {
      const nodes = Array.from(phaseScene.nodes)
      const phaseName = phaseScene.phase.name

      if (blockedBy !== "") {
        console.error(`[ServiceManager] Phase [${phaseName}] is not started: phase [${blockedBy}] did not become ready`)
        continue
      }

      if (phaseScene.phase.waitForComplete) {
        // 串行模式: 等待该阶段所有节点完成
        console.log(`[ServiceManager] Phase [${phaseName}] loading sequentially (waiting for completion)`)
        await this.ensureNodesCompleted(nodes)
        const notReady = this.notReadyTags(nodes)
        if (notReady.length > 0) {
          console.error(`[ServiceManager] Phase [${phaseName}] did not become ready: ${notReady.join(', ')}`)
          blockedBy = phaseName
        }
      } else {
        // 并行模式: 触发后立即进入下一阶段,不等待完成
        console.log(`[ServiceManager] Phase [${phaseName}] triggered in parallel (not waiting)`)
        this.ensureNodesTriggered(nodes)
      }
    }
  }

  public logoutCallback = async () => {
    this.resetLogoutFlowState()
    await Promise.all(Array.from(this.serviceMap.values()).map(item => this.ensureLogout(item)))
    this.resetLoginFlowState()
  }

  refreshNode(node: AppPropagation, lifecycle: ServiceLifeCycle) {
    if (!this.serviceMap.has(node.tag)) {
      return
    }
    this.serviceLoginMark.set(node.tag, lifecycle)
    this.resolveLifecycleWaiters(node.tag, lifecycle)
  }

  ready(node: AppPropagation): boolean {
    if (!this.serviceMap.has(node.tag) || !this.serviceLoginMark.has(node.tag)) {
      return false
    }
    return this.serviceLoginMark.get(node.tag) === ServiceLifeCycle.WORKING
  }

  /**
   * 根据 tag 获取 Service
   * 类似 Spring 的 getBean() 方法
   */
  get<T extends AppPropagation>(tag: string): T | undefined {
    return this.serviceMap.get(tag) as T
  }

  /** 处于 FAILED 的服务 tag（load()/unload() 返回 false 或抛错） */
  getFailedTags(): string[] {
    const failed: string[] = []
    this.serviceLoginMark.forEach((lifecycle: ServiceLifeCycle, tag: string) => {
      if (lifecycle === ServiceLifeCycle.FAILED) {
        failed.push(tag)
      }
    })
    return failed
  }

  /**
   * 重置 ServiceManager 所有状态
   * 主要用于测试场景,生产环境慎用
   */
  reset(): void {
    this.clearLifecycleWaiters()
    this.phaseScenes.clear()
    this.serviceMap.clear()
    this.serviceLoginMark.clear()
    this.dependentMap.clear()
    this.resetLoginFlowState()
    this.resetLogoutFlowState()
  }

  private resetLoginFlowState() {
    this.loginTriggerPromises.clear()
    this.loginWorkingPromises.clear()
    this.loginInvoked.clear()
    this.loginStack = []
  }

  private resetLogoutFlowState() {
    this.logoutPromises.clear()
    this.logoutInvoked.clear()
    this.logoutStack = []
  }

  private trackDependency(parent: AppPropagation, dependency: AppPropagation) {
    if (!dependency) {
      return
    }
    if (!this.dependentMap.has(dependency.tag)) {
      this.dependentMap.set(dependency.tag, new Set)
    }
    this.dependentMap.get(dependency.tag)!.add(parent.tag)
  }

  /**
   * 确保多个节点完成(等待状态变为 WORKING)
   * 用于串行阶段,需要等待所有节点完成。不会 reject:没启动起来的节点在这里打日志
   */
  private async ensureNodesCompleted(nodes: AppPropagation[]): Promise<void> {
    const tasks: Promise<void>[] = nodes.map(node =>
      this.ensureNodeWorking(node).catch((error: Error) => {
        console.error(`[ServiceManager] Service '${node.tag}' was not started: ${error.message}`)
      })
    )
    await Promise.all(tasks)
  }

  /**
   * 触发多个节点(不等待完成)
   * 用于并行阶段,触发后立即返回
   * 注意: 即使是并行触发,节点间的依赖关系仍会自动等待
   */
  private ensureNodesTriggered(nodes: AppPropagation[]): void {
    nodes.forEach(node => {
      this.ensureNodeTriggered(node).catch((error: Error) => {
        console.error(`[ServiceManager] Service '${node.tag}' was not started: ${error.message}`)
      })
    })
  }

  private ensureNodeTriggered(node: AppPropagation): Promise<void> {
    const memo = this.loginTriggerPromises.get(node.tag)
    if (memo !== undefined) {
      return memo
    }
    // 展开依赖是在同步段里递归进行的，走回自己说明依赖成环；
    // 不拦的话会无限递归直到栈溢出
    const cycleAt = this.loginStack.indexOf(node.tag)
    if (cycleAt >= 0) {
      return Promise.reject(new Error(`Circular dependency detected: ${this.cyclePath(this.loginStack, cycleAt, node.tag)}`))
    }
    const promise = this.triggerNode(node)
    this.loginTriggerPromises.set(node.tag, promise)
    return promise
  }

  /** 等依赖都 WORKING 之后再触发 loginCallback() */
  private async triggerNode(node: AppPropagation): Promise<void> {
    const deps = node.depServices ?? []
    const missing = deps.find(dep => !this.serviceMap.has(dep.tag))
    if (missing !== undefined) {
      throw new Error(`Service '${node.tag}' depends on '${missing.tag}', which is not registered`)
    }
    let depTasks: Promise<void>[] = []
    this.loginStack.push(node.tag)
    try {
      depTasks = deps.map(dep => this.ensureNodeWorking(dep))
    } finally {
      this.loginStack.pop()
    }
    if (depTasks.length > 0) {
      await Promise.all(depTasks)
      // 依赖自己加载失败时 ensureNodeWorking 不会 reject，所以再看一眼标记
      const failedDep = deps.find(dep => this.serviceLoginMark.get(dep.tag) !== ServiceLifeCycle.WORKING)
      if (failedDep !== undefined) {
        throw new Error(`Service '${failedDep.tag}' failed to load`)
      }
    }
    this.invokeLogin(node)
  }

  private ensureNodeWorking(node: AppPropagation): Promise<void> {
    const memo = this.loginWorkingPromises.get(node.tag)
    if (memo !== undefined) {
      return memo
    }
    const promise = this.workNode(node)
    this.loginWorkingPromises.set(node.tag, promise)
    return promise
  }

  /**
   * 让节点变成 WORKING。
   * 节点自己的 load() 失败时不会 reject（结果看 serviceLoginMark）；
   * 只有它依赖的服务更深处失败、或依赖成环时才 reject。
   */
  private async workNode(node: AppPropagation): Promise<void> {
    await this.ensureNodeTriggered(node)
    await this.waitForLifecycle(node.tag, ServiceLifeCycle.WORKING)
  }

  private ensureLogout(node: AppPropagation): Promise<void> {
    const memo = this.logoutPromises.get(node.tag)
    if (memo !== undefined) {
      return memo
    }
    const cycleAt = this.logoutStack.indexOf(node.tag)
    if (cycleAt >= 0) {
      // 卸载是尽量而为：成环的每个服务照样各卸载一次，只是不再沿环递归
      console.error(`[ServiceManager] Circular dependency detected (unloading anyway): ${this.cyclePath(this.logoutStack, cycleAt, node.tag)}`)
      return Promise.resolve()
    }
    const promise = this.logoutNode(node)
    this.logoutPromises.set(node.tag, promise)
    return promise
  }

  /**
   * 依赖它的服务先卸载，再卸载自己。
   * 不会 reject：谁卸载失败只打日志，不挡别的服务释放资源。
   */
  private async logoutNode(node: AppPropagation): Promise<void> {
    const dependents = this.getDependents(node.tag)
    let depTasks: Promise<void>[] = []
    this.logoutStack.push(node.tag)
    try {
      depTasks = dependents.map(item => this.ensureLogout(item))
    } finally {
      this.logoutStack.pop()
    }
    if (depTasks.length > 0) {
      await Promise.all(depTasks)
    }
    // 先登记等待、再触发卸载：加载失败过的服务标记是 FAILED，
    // 晚登记的话会被当成「已经卸载完」直接放行
    const settled = this.serviceLoginMark.get(node.tag) === ServiceLifeCycle.INITIALIZED
      ? Promise.resolve()
      : this.registerWaiter(node.tag, ServiceLifeCycle.INITIALIZED)
    this.invokeLogout(node)
    await settled
  }

  private getDependents(tag: string): AppPropagation[] {
    const dependents = this.dependentMap.get(tag)
    if (!dependents || dependents.size === 0) {
      return []
    }
    const result: AppPropagation[] = []
    dependents.forEach(depTag => {
      const svc = this.serviceMap.get(depTag)
      if (svc) {
        result.push(svc)
      }
    })
    return result
  }

  private invokeLogin(node: AppPropagation) {
    if (this.loginInvoked.has(node.tag)) {
      return
    }
    this.loginInvoked.add(node.tag)
    try {
      node.loginCallback()
    } catch (error) {
      console.error(`[ServiceManager] loginCallback error: ${node.tag}`, error)
      // 同步抛错的服务不会再变状态了，标成 FAILED 才能唤醒在等它的服务
      this.refreshNode(node, ServiceLifeCycle.FAILED)
    }
  }

  private invokeLogout(node: AppPropagation) {
    if (this.logoutInvoked.has(node.tag)) {
      return
    }
    this.logoutInvoked.add(node.tag)
    try {
      node.logoutCallback()
    } catch (error) {
      console.error(`[ServiceManager] logoutCallback error: ${node.tag}`, error)
      this.refreshNode(node, ServiceLifeCycle.FAILED)
    }
  }

  /**
   * 等服务变成 target；服务变成 FAILED 也算等到（由调用方去看标记），失败的服务不会把启动卡死。
   */
  private waitForLifecycle(tag: string, target: ServiceLifeCycle): Promise<void> {
    const current = this.serviceLoginMark.get(tag)
    if (current === target || current === ServiceLifeCycle.FAILED) {
      return Promise.resolve()
    }
    return this.registerWaiter(tag, target)
  }

  /** 无条件登记一个等待，不看当前标记 */
  private registerWaiter(tag: string, target: ServiceLifeCycle): Promise<void> {
    return new Promise<void>((resolve) => {
      const waiter: LifecycleWaiter = {
        target: target,
        resolve: resolve,
        timer: this.armSlowWarning(tag, target)
      }
      const waiters = this.lifecycleWaiters.get(tag) ?? []
      waiters.push(waiter)
      this.lifecycleWaiters.set(tag, waiters)
    })
  }

  private armSlowWarning(tag: string, target: ServiceLifeCycle): number {
    if (this.slowWarningMs <= 0) {
      return -1
    }
    const ms = this.slowWarningMs
    return setTimeout(() => {
      const now = lifecycleName(this.serviceLoginMark.get(tag) ?? ServiceLifeCycle.NONE)
      console.warn(`[ServiceManager] '${tag}' is still ${now} after ${ms}ms, waiting for it to become ${lifecycleName(target)}. Its load()/unload() may never settle.`)
    }, ms)
  }

  private dismiss(waiter: LifecycleWaiter): void {
    if (waiter.timer >= 0) {
      clearTimeout(waiter.timer)
    }
  }

  private resolveLifecycleWaiters(tag: string, lifecycle: ServiceLifeCycle): void {
    const waiters = this.lifecycleWaiters.get(tag)
    if (!waiters || waiters.length === 0) {
      return
    }
    const remaining: LifecycleWaiter[] = []
    waiters.forEach(waiter => {
      if (waiter.target === lifecycle || lifecycle === ServiceLifeCycle.FAILED) {
        this.dismiss(waiter)
        waiter.resolve()
      } else {
        remaining.push(waiter)
      }
    })
    if (remaining.length === 0) {
      this.lifecycleWaiters.delete(tag)
    } else {
      this.lifecycleWaiters.set(tag, remaining)
    }
  }

  private clearLifecycleWaiters(): void {
    this.lifecycleWaiters.forEach(waiters => {
      waiters.forEach(waiter => this.dismiss(waiter))
    })
    this.lifecycleWaiters.clear()
  }

  private notReadyTags(nodes: AppPropagation[]): string[] {
    return nodes
      .filter(node => this.serviceLoginMark.get(node.tag) !== ServiceLifeCycle.WORKING)
      .map(node => node.tag)
  }

  private cyclePath(stack: string[], from: number, tag: string): string {
    const path: string[] = stack.slice(from)
    path.push(tag)
    return path.join(' -> ')
  }
}

export { ServiceManager }
export const serviceManager = new ServiceManager
