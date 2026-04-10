/**
 * ark-layer 单元测试 — 核心模块
 *
 * 注意：这些测试用 HarmonyOS 测试框架风格编写
 * 运行方式：在 DevEco Studio 中执行，或通过 ohosTest 运行
 */
import { describe, it, expect } from '@ohos/hypium'
import {
  EventBus, CacheService, MemoryRepository, ValidationService,
  ConverterService, SerializationService, TestHarness,
  ServiceLifeCycle, SchedulerService
} from 'ark-layer'

// ========================
// EventBus 测试
// ========================
export default function EventBusTest() {
  describe('EventBus', () => {
    const bus = new EventBus()

    it('should emit and receive events', () => {
      let received: Object | undefined
      bus.on('test', (payload) => { received = payload })
      bus.emit('test', { value: 42 } as Object)
      expect(received !== undefined).assertTrue()
    })

    it('should unsubscribe correctly', () => {
      let count = 0
      const unsub = bus.on('unsub', () => { count++ })
      bus.emit('unsub')
      expect(count === 1).assertTrue()
      unsub()
      bus.emit('unsub')
      expect(count === 1).assertTrue()  // should NOT increment
    })

    it('should handle once correctly', () => {
      let count = 0
      bus.once('once', () => { count++ })
      bus.emit('once')
      bus.emit('once')
      expect(count === 1).assertTrue()
    })

    it('should report correct listener count', () => {
      bus.on('count', () => {})
      bus.on('count', () => {})
      expect(bus.listenerCount('count') === 2).assertTrue()
      bus.offAll('count')
      expect(bus.listenerCount('count') === 0).assertTrue()
    })
  })
}

// ========================
// CacheService 测试
// ========================
export default function CacheServiceTest() {
  describe('CacheService', () => {
    const cache = new CacheService(3, 1000)

    it('should set and get values', () => {
      cache.set('key1', 'value1')
      expect(cache.get<string>('key1') === 'value1').assertTrue()
    })

    it('should return undefined for missing keys', () => {
      expect(cache.get('nonexistent') === undefined).assertTrue()
    })

    it('should evict LRU when over max size', () => {
      cache.clear()
      cache.set('a', 1)
      cache.set('b', 2)
      cache.set('c', 3)
      cache.set('d', 4)  // should evict 'a'
      expect(cache.get('a') === undefined).assertTrue()
      expect(cache.get('d') === 4).assertTrue()
    })

    it('should expire entries by TTL', async () => {
      const ttlCache = new CacheService(100, 50)  // 50ms TTL
      ttlCache.set('temp', 'data', 50)
      expect(ttlCache.get('temp') === 'data').assertTrue()
      await new Promise(resolve => setTimeout(resolve, 100))
      expect(ttlCache.get('temp') === undefined).assertTrue()
    })
  })
}

// ========================
// MemoryRepository 测试
// ========================
export default function MemoryRepositoryTest() {
  describe('MemoryRepository', () => {
    const repo = new MemoryRepository<{ name: string }>()

    it('should save and find by id', async () => {
      await repo.save('u1', { name: 'Alice' })
      const user = await repo.findById('u1')
      expect(user !== undefined).assertTrue()
      expect(user?.name === 'Alice').assertTrue()
    })

    it('should find all', async () => {
      await repo.save('u1', { name: 'Alice' })
      await repo.save('u2', { name: 'Bob' })
      const all = await repo.findAll()
      expect(all.length === 2).assertTrue()
    })

    it('should delete by id', async () => {
      await repo.save('u1', { name: 'Alice' })
      await repo.deleteById('u1')
      const user = await repo.findById('u1')
      expect(user === undefined).assertTrue()
    })

    it('should count correctly', async () => {
      await repo.deleteAll()
      await repo.save('u1', { name: 'Alice' })
      await repo.save('u2', { name: 'Bob' })
      const count = await repo.count()
      expect(count === 2).assertTrue()
    })

    it('should check exists', async () => {
      await repo.save('u1', { name: 'Alice' })
      expect(await repo.existsById('u1')).assertTrue()
      expect(await repo.existsById('u99')).assertFalse()
    })
  })
}

// ========================
// ValidationService 测试
// ========================
export default function ValidationServiceTest() {
  describe('ValidationService', () => {
    const validator = new ValidationService()

    it('should validate required fields', () => {
      validator.addRule('name', { required: true })
      const errors = validator.validate({ name: '' })
      expect(errors.length === 1).assertTrue()
    })

    it('should validate min/max length', () => {
      validator.addRule('name', { minLength: 2, maxLength: 10 })
      const errors = validator.validate({ name: 'A' })
      expect(errors.length > 0).assertTrue()
    })

    it('should validate min/max number', () => {
      validator.addRule('age', { min: 0, max: 150 })
      const errors = validator.validate({ age: -1 })
      expect(errors.length > 0).assertTrue()
    })

    it('should validate pattern', () => {
      validator.addRule('email', { pattern: /^.+@.+\..+$/ })
      const errors = validator.validate({ email: 'bad' })
      expect(errors.length > 0).assertTrue()
    })

    it('should pass valid data', () => {
      const errors = validator.validate({ name: 'Alice', age: 25, email: 'a@b.com' })
      expect(errors.length === 0).assertTrue()
    })
  })
}

// ========================
// TestHarness 测试
// ========================
export default function TestHarnessTest() {
  describe('TestHarness', () => {
    const harness = new TestHarness()

    it('should register and retrieve mock services', () => {
      const mock = { tag: 'MockSvc', context: undefined, depServices: [], register: () => {}, loginCallback: () => {}, logoutCallback: () => {} }
      harness.registerMock('MockSvc', mock)
      expect(harness.assertRegistered('MockSvc')).assertTrue()
    })

    it('should assert lifecycle states', () => {
      harness.getMockManager().setLifecycle('MockSvc', ServiceLifeCycle.WORKING)
      expect(harness.assertLifecycle('MockSvc', ServiceLifeCycle.WORKING)).assertTrue()
    })
  })
}
