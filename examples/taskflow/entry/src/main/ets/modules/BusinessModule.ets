import { NeoModule, BUSINESS_PHASE } from 'neo'
import { TaskService } from '../services/business/TaskService'
import { CategoryService } from '../services/business/CategoryService'
import { SyncService } from '../services/business/SyncService'

// BUSINESS phase — core logic depends on infrastructure
export const businessModule = new NeoModule('Business', [
  {
    tag: 'TaskService',
    phase: BUSINESS_PHASE,
    factory: () => new TaskService(),
    dependencies: ['DataStoreService', 'AppLogService']
  },
  {
    tag: 'CategoryService',
    phase: BUSINESS_PHASE,
    factory: () => new CategoryService(),
    dependencies: ['DataStoreService']
  },
  {
    tag: 'SyncService',
    phase: BUSINESS_PHASE,
    factory: () => new SyncService(),
    dependencies: ['TaskService', 'AppLogService']
  }
])
