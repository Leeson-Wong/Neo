import type { AppPropagation } from "../../core/AppPropagation";
import { ServiceLifeCycle } from "@normalized:N&&&neo/src/main/ets/core/ServiceLifeCycle&0.0.1";
/**
 * TestHarness — 测试工具集
 *
 * 提供 MockServiceManager、测试上下文、生命周期断言等。
 *
 * 用法:
 *   const harness = new TestHarness()
 *   const mockManager = harness.createMockServiceManager()
 *
 *   // 注册 mock 服务
 *   harness.registerMock('UserService', mockUserService)
 *
 *   // 断言服务状态
 *   harness.assertLifecycle('UserService', ServiceLifeCycle.WORKING)
 */
/** Mock ResourceManager — 测试用空实现 */
class MockResourceManager {
}
/** Mock 上下文 — 测试用，无需真实 AbilityContext */
export class MockContext {
    resourceManager: Object = new MockResourceManager();
    filesDir: string = '/tmp/test';
    cacheDir: string = '/tmp/test/cache';
    tempDir: string = '/tmp/test/temp';
}
/** Mock ServiceManager — 测试用 */
export class MockServiceManager {
    private services: Map<string, AppPropagation> = new Map();
    private lifecycles: Map<string, ServiceLifeCycle> = new Map();
    register(tag: string, service: AppPropagation): void {
        this.services.set(tag, service);
        this.lifecycles.set(tag, ServiceLifeCycle.NONE);
    }
    get<T extends AppPropagation>(tag: string): T | undefined {
        return this.services.get(tag) as T | undefined;
    }
    setLifecycle(tag: string, lifecycle: ServiceLifeCycle): void {
        this.lifecycles.set(tag, lifecycle);
    }
    getLifecycle(tag: string): ServiceLifeCycle {
        return this.lifecycles.get(tag) ?? ServiceLifeCycle.NONE;
    }
    has(tag: string): boolean {
        return this.services.has(tag);
    }
    clear(): void {
        this.services.clear();
        this.lifecycles.clear();
    }
}
export class TestHarness {
    private mockManager: MockServiceManager = new MockServiceManager();
    private mockContext: MockContext = new MockContext();
    /**
     * 获取 MockServiceManager
     */
    getMockManager(): MockServiceManager {
        return this.mockManager;
    }
    /**
     * 获取 MockContext
     */
    getMockContext(): MockContext {
        return this.mockContext;
    }
    /**
     * 注册 mock 服务
     */
    registerMock(tag: string, service: AppPropagation): void {
        this.mockManager.register(tag, service);
    }
    /**
     * 断言服务生命周期状态
     */
    assertLifecycle(tag: string, expected: ServiceLifeCycle): boolean {
        const actual = this.mockManager.getLifecycle(tag);
        if (actual !== expected) {
            console.error(`[TestHarness] Lifecycle assertion failed for '${tag}': expected ${expected}, got ${actual}`);
            return false;
        }
        return true;
    }
    /**
     * 断言服务已注册
     */
    assertRegistered(tag: string): boolean {
        if (!this.mockManager.has(tag)) {
            console.error(`[TestHarness] Service '${tag}' is not registered`);
            return false;
        }
        return true;
    }
    /**
     * 重置所有 mock 状态
     */
    reset(): void {
        this.mockManager.clear();
    }
}
