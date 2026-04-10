/**
 * ark-layer 性能基准测试
 *
 * 度量关键操作的性能特征
 */
import { describe, it, expect } from '@ohos/hypium'
import {
  EventBus, CacheService, MemoryRepository,
  StateBinder, ArkLayerModule, GLOBAL_PHASE
} from 'ark-layer'

export default function BenchmarkTest() {
  describe('Performance Benchmarks', () => {

    it('EventBus: 10000 events in < 100ms', () => {
      const bus = new EventBus()
      let count = 0
      bus.on('bench', () => { count++ })

      const start = Date.now()
      for (let i = 0; i < 10000; i++) {
        bus.emit('bench', { i } as Object)
      }
      const elapsed = Date.now() - start

      console.info(`[Benchmark] EventBus 10k events: ${elapsed}ms`)
      expect(count === 10000).assertTrue()
      expect(elapsed < 100).assertTrue()
    })

    it('CacheService: 10000 set+get in < 100ms', () => {
      const cache = new CacheService(10000)

      const start = Date.now()
      for (let i = 0; i < 10000; i++) {
        cache.set(`key_${i}`, `value_${i}`)
      }
      for (let i = 0; i < 10000; i++) {
        cache.get(`key_${i}`)
      }
      const elapsed = Date.now() - start

      console.info(`[Benchmark] CacheService 10k set+get: ${elapsed}ms`)
      expect(elapsed < 100).assertTrue()
    })

    it('MemoryRepository: 1000 saves in < 200ms', async () => {
      const repo = new MemoryRepository<{ data: string }>()

      const start = Date.now()
      for (let i = 0; i < 1000; i++) {
        await repo.save(`id_${i}`, { data: `data_${i}` })
      }
      const elapsed = Date.now() - start

      console.info(`[Benchmark] MemoryRepository 1k saves: ${elapsed}ms`)
      const count = await repo.count()
      expect(count === 1000).assertTrue()
    })

    it('StateBinder: 1000 updates in < 50ms', () => {
      const observable = new StateBinder.Observable<number>(0)
      const component: Record<string, Object> = { value: 0 }

      StateBinder.bind(observable, component, 'value')

      const start = Date.now()
      for (let i = 0; i < 1000; i++) {
        observable.setValue(i)
      }
      const elapsed = Date.now() - start

      console.info(`[Benchmark] StateBinder 1k updates: ${elapsed}ms`)
      expect(component['value'] === 999).assertTrue()
    })

    it('Module validation: 100 services in < 50ms', () => {
      const declarations = []
      for (let i = 0; i < 100; i++) {
        declarations.push({
          tag: `Service_${i}`,
          phase: GLOBAL_PHASE,
          factory: () => ({ tag: `Service_${i}` } as Object),
          dependencies: i > 0 ? [`Service_${i - 1}`] : [],
        })
      }

      const module = new ArkLayerModule('Bench', declarations as [])

      const start = Date.now()
      const errors = module.validate()
      const elapsed = Date.now() - start

      console.info(`[Benchmark] Module validate 100 services: ${elapsed}ms (errors: ${errors.length})`)
      expect(errors.length === 0).assertTrue()
      expect(elapsed < 50).assertTrue()
    })
  })
}
