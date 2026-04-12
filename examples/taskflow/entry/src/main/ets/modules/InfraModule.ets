import { NeoModule, GLOBAL_PHASE } from 'neo'
import { AppInitService } from '../services/infra/AppInitService'
import { DataStoreService } from '../services/infra/DataStoreService'
import { CacheWarmService } from '../services/infra/CacheWarmService'
import { AppLogService } from '../services/infra/AppLogService'

// GLOBAL phase — infrastructure loads first
export const infraModule = new NeoModule('Infra', [
  {
    tag: 'AppInitService',
    phase: GLOBAL_PHASE,
    factory: () => new AppInitService()
  },
  {
    tag: 'DataStoreService',
    phase: GLOBAL_PHASE,
    factory: () => new DataStoreService(),
    dependencies: ['AppInitService']
  },
  {
    tag: 'CacheWarmService',
    phase: GLOBAL_PHASE,
    factory: () => new CacheWarmService(),
    dependencies: ['DataStoreService']
  },
  {
    tag: 'AppLogService',
    phase: GLOBAL_PHASE,
    factory: () => new AppLogService()
  }
])
