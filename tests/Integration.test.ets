/**
 * ark-layer 集成测试
 *
 * 测试跨模块协作：
 * - Module → ServiceManager → Scope 生命周期
 * - ConfigService → ProfileManager 配置流
 * - EventBus 跨 Service 通信
 * - StateBinder 响应式更新
 */
import { describe, it, expect } from '@ohos/hypium'
import {
  Service, ServiceLifeCycle, ArkLayerModule,
  GLOBAL_PHASE, BUSINESS_PHASE,
  EventBus, MemoryRepository, CacheService,
  StateBinder, ConfigService, TestHarness
} from 'ark-layer'

// ========================
// Module → ServiceManager 集成
// ========================
export default function ModuleIntegrationTest() {
  describe('Module → ServiceManager Integration', () => {
    const harness = new TestHarness()

    it('should validate module dependencies', () => {
      const module = new ArkLayerModule('Test', [
        { tag: 'ServiceA', phase: GLOBAL_PHASE, factory: () => new Service([]) },
        {
          tag: 'ServiceB',
          phase: BUSINESS_PHASE,
          factory: () => new Service([]),
          dependencies: ['ServiceA'],
        },
      ])

      const errors = module.validate()
      expect(errors.length === 0).assertTrue()
    })

    it('should detect circular dependencies', () => {
      const module = new ArkLayerModule('Circular', [
        { tag: 'A', phase: GLOBAL_PHASE, factory: () => new Service([]), dependencies: ['B'] },
        { tag: 'B', phase: GLOBAL_PHASE, factory: () => new Service([]), dependencies: ['A'] },
      ])

      const errors = module.validate()
      expect(errors.length > 0).assertTrue()
    })

    it('should detect missing dependencies', () => {
      const module = new ArkLayerModule('Missing', [
        { tag: 'A', phase: GLOBAL_PHASE, factory: () => new Service([]), dependencies: ['NotFound'] },
      ])

      const errors = module.validate()
      expect(errors.length > 0).assertTrue()
    })

    it('should merge modules', () => {
      const moduleA = new ArkLayerModule('A', [
        { tag: 'Svc1', phase: GLOBAL_PHASE, factory: () => new Service([]) },
      ])
      const moduleB = new ArkLayerModule('B', [
        { tag: 'Svc2', phase: BUSINESS_PHASE, factory: () => new Service([]) },
      ])

      const merged = moduleA.merge(moduleB)
      expect(merged.declarations.length === 2).assertTrue()
      expect(merged.name === 'A+B').assertTrue()
    })
  })
}

// ========================
// StateBinder 集成测试
// ========================
export default function StateBinderIntegrationTest() {
  describe('StateBinder Integration', () => {
    it('should update bound state when observable changes', () => {
      const observable = new StateBinder.Observable<string>('initial')
      const component: Record<string, Object> = { value: '' }

      StateBinder.bind(observable, component, 'value')
      expect(component['value'] === 'initial').assertTrue()

      observable.setValue('updated')
      expect(component['value'] === 'updated').assertTrue()
    })

    it('should unbind correctly', () => {
      const observable = new StateBinder.Observable<string>('initial')
      const component: Record<string, Object> = { value: '' }

      const unbind = StateBinder.bind(observable, component, 'value')
      unbind()

      observable.setValue('after-unbind')
      expect(component['value'] === 'initial').assertTrue()  // should NOT update
    })

    it('should bind multiple observables', () => {
      const obs1 = new StateBinder.Observable<string>('a')
      const obs2 = new StateBinder.Observable<string>('b')
      const component: Record<string, Object> = { x: '', y: '' }

      const unbindAll = StateBinder.bindAll([
        { observable: obs1, component, stateKey: 'x' },
        { observable: obs2, component, stateKey: 'y' },
      ])

      obs1.setValue('updated-a')
      obs2.setValue('updated-b')
      expect(component['x'] === 'updated-a').assertTrue()
      expect(component['y'] === 'updated-b').assertTrue()

      unbindAll()
    })
  })
}

// ========================
// EventBus + Service 通信集成
// ========================
export default function EventServiceIntegrationTest() {
  describe('EventBus + Service Communication', () => {
    it('should relay events between services', () => {
      const bus = new EventBus()
      let received: string = ''

      // ServiceA 发布
      bus.on('data:ready', (payload) => {
        received = 'received'
      })

      // ServiceB 发布
      bus.emit('data:ready', { items: [1, 2, 3] } as Object)

      expect(received === 'received').assertTrue()
    })
  })
}

// ========================
// ConfigService + MemoryRepository 集成
// ========================
export default function ConfigDataIntegrationTest() {
  describe('ConfigService + DataRepository Integration', () => {
    it('should load config and use with repository', async () => {
      const config = new ConfigService({} as Context)
      config.loadFromObject({
        app: { name: 'TestApp', version: '1.0' },
        database: { name: 'test_db', port: 3306 },
      } as Record<string, Object>)

      expect(config.getString('app.name') === 'TestApp').assertTrue()
      expect(config.getNumber('database.port') === 3306).assertTrue()

      // 配置驱动 Repository
      const repo = new MemoryRepository<{ setting: string }>()
      await repo.save('theme', { setting: config.getString('app.name') })
      const data = await repo.findById('theme')
      expect(data?.setting === 'TestApp').assertTrue()
    })
  })
}
