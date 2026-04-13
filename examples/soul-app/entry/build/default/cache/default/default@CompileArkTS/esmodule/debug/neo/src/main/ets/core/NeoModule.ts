import type { AppPropagation } from "./AppPropagation";
import type { Phase } from "./PhaseConfig";
import type { Scene } from "./Scene";
import { serviceManager } from "@normalized:N&&&neo/src/main/ets/core/ServiceManager&0.0.1";
/** Phase + Services 分组 */
interface PhaseServiceGroup {
    phase: Phase;
    services: AppPropagation[];
}
/**
 * 模块内服务声明
 * 借鉴 Koin 的 module { single { ... } } DSL 风格
 */
export interface ModuleDeclaration {
    tag: string; // 服务唯一标识
    phase: Phase; // 所属加载阶段
    factory: () => AppPropagation; // 服务工厂（替代直接传实例，支持延迟创建）
    dependencies?: string[]; // 依赖的其他服务 tag
}
/**
 * NeoModule — Koin 式可组合依赖模块
 *
 * 用法:
 *   const networkModule = new NeoModule('Network', [
 *     { tag: 'ApiService', phase: GLOBAL_PHASE, factory: () => new ApiService() },
 *     { tag: 'AuthService', phase: GLOBAL_PHASE, factory: () => new AuthService(), dependencies: ['ApiService'] },
 *   ])
 *
 *   const uiModule = new NeoModule('UI', [
 *     { tag: 'ThemeService', phase: BUSINESS_PHASE, factory: () => new ThemeService() },
 *   ])
 *
 *   // 模块组合
 *   const appModule = networkModule.merge(uiModule)
 *
 *   // 加载到 ServiceManager
 *   serviceManager.loadModule(appModule)
 */
export class NeoModule {
    readonly name: string;
    readonly declarations: ModuleDeclaration[];
    constructor(name: string, declarations: ModuleDeclaration[]) {
        this.name = name;
        this.declarations = declarations;
    }
    /**
     * 模块组合 — 合并两个模块为一个新的模块
     * 同名声明以当前模块优先
     */
    merge(other: NeoModule): NeoModule {
        const existingTags = new Set(this.declarations.map(d => d.tag));
        const merged = [...this.declarations];
        for (const decl of other.declarations) {
            if (!existingTags.has(decl.tag)) {
                merged.push(decl);
            }
        }
        return new NeoModule(`${this.name}+${other.name}`, merged);
    }
    /**
     * 校验模块完整性
     * 1. 检测缺失依赖（依赖的 tag 不在本模块内）
     * 2. 检测循环依赖
     * 返回错误列表，空数组表示校验通过
     */
    validate(): string[] {
        const errors: string[] = [];
        const tagSet = new Set(this.declarations.map(d => d.tag));
        // 检测缺失依赖
        for (const decl of this.declarations) {
            if (decl.dependencies) {
                for (const depTag of decl.dependencies) {
                    if (!tagSet.has(depTag)) {
                        errors.push(`[${this.name}] Service '${decl.tag}' depends on '${depTag}' which is not declared in this module`);
                    }
                }
            }
        }
        // 检测循环依赖（DFS）
        const depMap = new Map<string, string[]>();
        for (const decl of this.declarations) {
            depMap.set(decl.tag, decl.dependencies ?? []);
        }
        const visited = new Set<string>();
        const inStack = new Set<string>();
        const dfs = (tag: string): boolean => {
            if (inStack.has(tag)) {
                errors.push(`[${this.name}] Circular dependency detected involving '${tag}'`);
                return true;
            }
            if (visited.has(tag)) {
                return false;
            }
            visited.add(tag);
            inStack.add(tag);
            const deps = depMap.get(tag) ?? [];
            for (const dep of deps) {
                if (depMap.has(dep) && dfs(dep)) {
                    return true;
                }
            }
            inStack.delete(tag);
            return false;
        };
        for (const decl of this.declarations) {
            dfs(decl.tag);
        }
        return errors;
    }
    /**
     * 将模块加载到 ServiceManager
     * 自动按 Phase 分组创建 Scene，调用 serviceManager.load()
     */
    load(context?: Context): void {
        // 先校验
        const errors = this.validate();
        if (errors.length > 0) {
            console.error(`[NeoModule] Module '${this.name}' validation failed:`);
            errors.forEach(e => console.error(`  - ${e}`));
            return;
        }
        // 创建服务实例缓存
        const instanceCache = new Map<string, AppPropagation>();
        const getOrCreate = (tag: string): AppPropagation | undefined => {
            if (instanceCache.has(tag)) {
                return instanceCache.get(tag);
            }
            const decl = this.declarations.find(d => d.tag === tag);
            if (!decl) {
                return undefined;
            }
            const instance = decl.factory();
            instanceCache.set(tag, instance);
            return instance;
        };
        // 按 Phase 分组
        const phaseMap = new Map<string, PhaseServiceGroup>();
        for (const decl of this.declarations) {
            const phaseName = decl.phase.name;
            if (!phaseMap.has(phaseName)) {
                const group: PhaseServiceGroup = { phase: decl.phase, services: [] };
                phaseMap.set(phaseName, group);
            }
            const instance = getOrCreate(decl.tag);
            if (instance) {
                // 解析依赖，注入到 depServices
                if (decl.dependencies && decl.dependencies.length > 0) {
                    const deps: AppPropagation[] = [];
                    for (const depTag of decl.dependencies) {
                        const dep = getOrCreate(depTag);
                        if (dep) {
                            deps.push(dep);
                        }
                    }
                    instance.depServices = deps;
                }
                phaseMap.get(phaseName)!.services.push(instance);
            }
        }
        // 注册到 ServiceManager
        phaseMap.forEach((entry) => {
            const scene: Scene = {
                phase: entry.phase,
                sceneList: entry.services
            };
            serviceManager.load(scene);
        });
        console.info(`[NeoModule] Module '${this.name}' loaded (${this.declarations.length} services)`);
    }
}
