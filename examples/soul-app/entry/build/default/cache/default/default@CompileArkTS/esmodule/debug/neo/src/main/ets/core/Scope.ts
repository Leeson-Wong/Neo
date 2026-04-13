import type { AppPropagation } from "./AppPropagation";
import { serviceManager } from "@normalized:N&&&neo/src/main/ets/core/ServiceManager&0.0.1";
import { Service } from "@normalized:N&&&neo/src/main/ets/core/Service&0.0.1";
/**
 * Scope — 页面级作用域，绑定到 ArkUI 页面生命周期
 */
/** 页面生命周期接口 — bindTo() 参数 */
interface PageLifecycle {
    aboutToDisappear?: () => void;
}
/**
 * 作用域实例 — 管理一组页面级 Service 的生命周期
 */
export class Scope {
    readonly id: string;
    private services: Map<string, AppPropagation> = new Map();
    private active: boolean = true;
    constructor(id: string) {
        this.id = id;
    }
    /**
     * 注册服务到此作用域
     */
    register(service: AppPropagation): void {
        if (!this.active) {
            console.warn(`[Scope] Attempted to register service on closed scope '${this.id}'`);
            return;
        }
        this.services.set(service.tag, service);
    }
    /**
     * 从作用域获取服务
     * 优先从作用域内查找，找不到则回退到全局 ServiceManager
     */
    get<T extends AppPropagation>(tag: string): T | undefined {
        const scoped = this.services.get(tag);
        if (scoped) {
            return scoped as T;
        }
        // 回退到全局 ServiceManager
        return serviceManager.get<T>(tag);
    }
    /**
     * 获取全局 ServiceManager 中的服务（快捷方式）
     */
    getGlobal<T extends AppPropagation>(tag: string): T | undefined {
        return serviceManager.get<T>(tag);
    }
    /**
     * 作用域是否活跃
     */
    isActive(): boolean {
        return this.active;
    }
    /**
     * 关闭作用域 — unload 所有服务并清理
     * 应在 aboutToDisappear 中调用
     */
    async close(): Promise<void> {
        if (!this.active) {
            return;
        }
        this.active = false;
        // 并行 unload 所有作用域内的服务
        const unloadTasks: Promise<boolean>[] = [];
        this.services.forEach(service => {
            if (service instanceof Service) {
                unloadTasks.push(service.unload());
            }
        });
        if (unloadTasks.length > 0) {
            await Promise.all(unloadTasks);
        }
        this.services.clear();
        console.info(`[Scope] Scope '${this.id}' closed and cleaned up`);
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
        const originalDisappear = page.aboutToDisappear;
        const scopeRef = this;
        page.aboutToDisappear = () => {
            scopeRef.close();
            if (originalDisappear) {
                originalDisappear();
            }
        };
    }
}
/**
 * ScopeManager — 管理所有页面级作用域
 */
export class ScopeManager {
    private scopes: Map<string, Scope> = new Map();
    /**
     * 创建新的页面作用域
     * 如果同名作用域已存在且仍活跃，先关闭旧的再创建新的
     */
    createScope(id: string): Scope {
        const existing = this.scopes.get(id);
        if (existing && existing.isActive()) {
            console.warn(`[ScopeManager] Scope '${id}' already exists, closing previous instance`);
            existing.close();
        }
        const scope = new Scope(id);
        this.scopes.set(id, scope);
        console.info(`[ScopeManager] Scope '${id}' created`);
        return scope;
    }
    /**
     * 获取已有作用域
     */
    getScope(id: string): Scope | undefined {
        return this.scopes.get(id);
    }
    /**
     * 关闭并移除作用域
     */
    async removeScope(id: string): Promise<void> {
        const scope = this.scopes.get(id);
        if (scope) {
            await scope.close();
            this.scopes.delete(id);
        }
    }
    /**
     * 清理所有已关闭的作用域
     */
    cleanup(): void {
        const toRemove: string[] = [];
        this.scopes.forEach((scope, id) => {
            if (!scope.isActive()) {
                toRemove.push(id);
            }
        });
        toRemove.forEach(id => this.scopes.delete(id));
    }
    /**
     * 获取活跃作用域数量
     */
    activeCount(): number {
        let count = 0;
        this.scopes.forEach(scope => {
            if (scope.isActive()) {
                count++;
            }
        });
        return count;
    }
    /**
     * 关闭并移除所有作用域
     */
    async removeAllScopes(): Promise<void> {
        const ids: string[] = [];
        this.scopes.forEach((_, id) => {
            ids.push(id);
        });
        for (const id of ids) {
            await this.removeScope(id);
        }
    }
}
/**
 * 全局 ScopeManager 单例
 */
export const scopeManager = new ScopeManager();
