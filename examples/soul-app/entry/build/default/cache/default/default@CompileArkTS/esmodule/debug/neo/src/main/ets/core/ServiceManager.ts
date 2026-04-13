import { ServiceLifeCycle } from "@normalized:N&&&neo/src/main/ets/core/ServiceLifeCycle&0.0.1";
import type { AppPropagation } from "./AppPropagation";
import type { Scene } from "./Scene";
import { comparePhases } from "@normalized:N&&&neo/src/main/ets/core/PhaseConfig&0.0.1";
import type { Phase } from "@normalized:N&&&neo/src/main/ets/core/PhaseConfig&0.0.1";
import type { NeoModule } from "./NeoModule";
import type { BusinessError } from "@ohos:base";
interface LifecycleWaiter {
    target: ServiceLifeCycle;
    resolve: () => void;
}
/**
 * 阶段场景集合
 * 用于按阶段管理服务节点
 */
interface PhaseScene {
    phase: Phase;
    nodes: Set<AppPropagation>;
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
    tag: string = "BOOTSTRAP";
    context: Context | undefined;
    depServices: AppPropagation[] = [];
    private phaseScenes: Map<string, PhaseScene> = new Map(); // 按阶段名称分组的场景集合
    private serviceMap: Map<string, AppPropagation> = new Map;
    private serviceLoginMark: Map<string, ServiceLifeCycle> = new Map;
    private dependentMap: Map<string, Set<string>> = new Map;
    private lifecycleWaiters: Map<string, LifecycleWaiter[]> = new Map;
    private loginInvoked: Set<string> = new Set;
    private logoutInvoked: Set<string> = new Set;
    private loginTriggerPromises: Map<string, Promise<void>> = new Map;
    private loginWorkingPromises: Map<string, Promise<void>> = new Map;
    private logoutPromises: Map<string, Promise<void>> = new Map;
    public register = (cxt: Context) => {
        this.context = cxt;
        this.serviceMap.forEach(item => {
            item.register(this.context!);
        });
    };
    /**
     * 构建一棵树
     *
     * 1、待实现，不影响启动
     * 2、当前看起来可以直接从declareDeps开始递归，但是这里仍可以做一些其他事情（校验、日志），留下战术空间
     */
    public declareDeps = (svc: AppPropagation) => {
        if (!svc) {
            return;
        }
        if (svc.depServices && svc.depServices.length > 0) {
            svc.depServices.forEach(item => {
                this.trackDependency(svc, item);
            });
        }
        if (this.serviceMap.has(svc.tag)) {
            return;
        }
        this.serviceMap.set(svc.tag, svc);
        svc.register(this.context!);
        if (svc.depServices && svc.depServices.length > 0) {
            svc.depServices.forEach(item => {
                this.declareDeps(item);
            });
        }
    };
    /**
     * 加载场景配置
     * 按阶段组织服务节点,支持多阶段配置
     */
    public load = (scene: Scene) => {
        const phaseName = scene.phase.name;
        // 如果该阶段不存在,创建新的阶段场景集合
        if (!this.phaseScenes.has(phaseName)) {
            this.phaseScenes.set(phaseName, {
                phase: scene.phase,
                nodes: new Set()
            });
        }
        // 将服务节点添加到对应阶段
        const phaseScene = this.phaseScenes.get(phaseName)!;
        scene.sceneList.forEach((item: AppPropagation) => {
            this.declareDeps(item);
            phaseScene.nodes.add(item);
        });
    };
    /**
     * 加载模块（Koin 式声明）
     * 将 NeoModule 拆分为 Scene 并逐个加载
     */
    public loadModule = (module: NeoModule) => {
        module.load(this.context);
    };
    /**
     * 多阶段登录回调
     * 按照阶段优先级依次加载:
     * - 如果阶段配置 waitForComplete=true,则等待该阶段所有节点完成
     * - 如果阶段配置 waitForComplete=false,则触发后立即进入下一阶段
     *
     * 注意: 节点间的依赖关系会自动处理,无论阶段配置如何
     */
    public loginCallback = async () => {
        this.resetLoginFlowState();
        // 按优先级排序所有阶段
        const sortedPhases = Array.from(this.phaseScenes.values())
            .sort((a, b) => comparePhases(a.phase, b.phase));
        // 依次处理每个阶段
        for (const phaseScene of sortedPhases) {
            const nodes = Array.from(phaseScene.nodes);
            if (phaseScene.phase.waitForComplete) {
                // 串行模式: 等待该阶段所有节点完成
                console.log(`[ServiceManager] Phase [${phaseScene.phase.name}] loading sequentially (waiting for completion)`);
                await this.ensureNodesCompleted(nodes);
            }
            else {
                // 并行模式: 触发后立即进入下一阶段,不等待完成
                console.log(`[ServiceManager] Phase [${phaseScene.phase.name}] triggered in parallel (not waiting)`);
                this.ensureNodesTriggered(nodes);
            }
        }
    };
    public logoutCallback = async () => {
        this.resetLogoutFlowState();
        await Promise.all(Array.from(this.serviceMap.values()).map(item => this.ensureLogout(item)));
        this.resetLoginFlowState();
    };
    refreshNode(node: AppPropagation, lifecycle: ServiceLifeCycle) {
        if (!this.serviceMap.has(node.tag)) {
            return;
        }
        this.serviceLoginMark.set(node.tag, lifecycle);
        this.resolveLifecycleWaiters(node.tag, lifecycle);
    }
    ready(node: AppPropagation): boolean {
        if (!this.serviceMap.has(node.tag) || !this.serviceLoginMark.has(node.tag)) {
            return false;
        }
        return this.serviceLoginMark.get(node.tag) === ServiceLifeCycle.WORKING;
    }
    /**
     * 根据 tag 获取 Service
     * 类似 Spring 的 getBean() 方法
     */
    get<T extends AppPropagation>(tag: string): T | undefined {
        return this.serviceMap.get(tag) as T;
    }
    /**
     * 重置 ServiceManager 所有状态
     * 主要用于测试场景,生产环境慎用
     */
    reset(): void {
        this.phaseScenes.clear();
        this.serviceMap.clear();
        this.serviceLoginMark.clear();
        this.dependentMap.clear();
        this.lifecycleWaiters.clear();
        this.resetLoginFlowState();
        this.resetLogoutFlowState();
    }
    private resetLoginFlowState() {
        this.loginTriggerPromises.clear();
        this.loginWorkingPromises.clear();
        this.loginInvoked.clear();
    }
    private resetLogoutFlowState() {
        this.logoutPromises.clear();
        this.logoutInvoked.clear();
    }
    private trackDependency(parent: AppPropagation, dependency: AppPropagation) {
        if (!dependency) {
            return;
        }
        if (!this.dependentMap.has(dependency.tag)) {
            this.dependentMap.set(dependency.tag, new Set);
        }
        this.dependentMap.get(dependency.tag)!.add(parent.tag);
    }
    /**
     * 确保多个节点完成(等待状态变为 WORKING)
     * 用于串行阶段,需要等待所有节点完成
     */
    private async ensureNodesCompleted(nodes: AppPropagation[]): Promise<void> {
        const tasks = nodes.map(node => this.ensureNodeWorking(node));
        await Promise.all(tasks);
    }
    /**
     * 触发多个节点(不等待完成)
     * 用于并行阶段,触发后立即返回
     * 注意: 即使是并行触发,节点间的依赖关系仍会自动等待
     */
    private ensureNodesTriggered(nodes: AppPropagation[]): void {
        nodes.forEach(node => {
            this.ensureNodeTriggered(node).catch((error: BusinessError) => {
                console.error(`[ServiceManager] Node trigger error: ${node.tag}`, error);
            });
        });
    }
    private ensureNodeTriggered(node: AppPropagation): Promise<void> {
        if (this.loginTriggerPromises.has(node.tag)) {
            return this.loginTriggerPromises.get(node.tag)!;
        }
        const promise = (async () => {
            const deps = node.depServices ?? [];
            if (deps.length > 0) {
                await Promise.all(deps.map(dep => this.ensureNodeWorking(dep)));
            }
            this.invokeLogin(node);
        })();
        this.loginTriggerPromises.set(node.tag, promise);
        return promise;
    }
    private ensureNodeWorking(node: AppPropagation): Promise<void> {
        if (this.loginWorkingPromises.has(node.tag)) {
            return this.loginWorkingPromises.get(node.tag)!;
        }
        const promise = (async () => {
            await this.ensureNodeTriggered(node);
            await this.waitForLifecycle(node.tag, ServiceLifeCycle.WORKING);
        })();
        this.loginWorkingPromises.set(node.tag, promise);
        return promise;
    }
    private ensureLogout(node: AppPropagation): Promise<void> {
        if (this.logoutPromises.has(node.tag)) {
            return this.logoutPromises.get(node.tag)!;
        }
        const promise = (async () => {
            const dependents = this.getDependents(node.tag);
            if (dependents.length > 0) {
                await Promise.all(dependents.map(item => this.ensureLogout(item)));
            }
            this.invokeLogout(node);
            await this.waitForLifecycle(node.tag, ServiceLifeCycle.INITIALIZED);
        })();
        this.logoutPromises.set(node.tag, promise);
        return promise;
    }
    private getDependents(tag: string): AppPropagation[] {
        const dependents = this.dependentMap.get(tag);
        if (!dependents || dependents.size === 0) {
            return [];
        }
        const result: AppPropagation[] = [];
        dependents.forEach(depTag => {
            const svc = this.serviceMap.get(depTag);
            if (svc) {
                result.push(svc);
            }
        });
        return result;
    }
    private invokeLogin(node: AppPropagation) {
        if (this.loginInvoked.has(node.tag)) {
            return;
        }
        this.loginInvoked.add(node.tag);
        try {
            node.loginCallback();
        }
        catch (error) {
            console.error(`[ServiceManager] loginCallback error: ${node.tag}`, error);
        }
    }
    private invokeLogout(node: AppPropagation) {
        if (this.logoutInvoked.has(node.tag)) {
            return;
        }
        this.logoutInvoked.add(node.tag);
        try {
            node.logoutCallback();
        }
        catch (error) {
            console.error(`[ServiceManager] logoutCallback error: ${node.tag}`, error);
        }
    }
    private waitForLifecycle(tag: string, target: ServiceLifeCycle): Promise<void> {
        if (this.serviceLoginMark.get(tag) === target) {
            return Promise.resolve();
        }
        return new Promise(resolve => {
            const waiters = this.lifecycleWaiters.get(tag) ?? [];
            waiters.push({ target, resolve });
            this.lifecycleWaiters.set(tag, waiters);
        });
    }
    private resolveLifecycleWaiters(tag: string, lifecycle: ServiceLifeCycle) {
        const waiters = this.lifecycleWaiters.get(tag);
        if (!waiters || waiters.length === 0) {
            return;
        }
        const remaining: LifecycleWaiter[] = [];
        waiters.forEach(waiter => {
            if (waiter.target === lifecycle) {
                waiter.resolve();
            }
            else {
                remaining.push(waiter);
            }
        });
        if (remaining.length === 0) {
            this.lifecycleWaiters.delete(tag);
        }
        else {
            this.lifecycleWaiters.set(tag, remaining);
        }
    }
}
export { ServiceManager };
export const serviceManager = new ServiceManager;
