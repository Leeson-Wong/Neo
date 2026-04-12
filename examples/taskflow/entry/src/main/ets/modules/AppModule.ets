import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE } from 'neo'
import { AppInitService } from '../services/infra/AppInitService'
import { AppLogService } from '../services/infra/AppLogService'
import { TaskService } from '../services/business/TaskService'
import { CategoryService } from '../services/business/CategoryService'
import { StatsService } from '../services/feature/StatsService'
import { ThemeService } from '../services/feature/ThemeService'

export const appModule = new NeoModule('TaskFlow', [
  // GLOBAL — infrastructure
  {
    tag: 'AppInitService',
    phase: GLOBAL_PHASE,
    factory: () => new AppInitService(),
  },
  {
    tag: 'AppLogService',
    phase: GLOBAL_PHASE,
    factory: () => new AppLogService(),
  },
  // BUSINESS — core logic
  {
    tag: 'TaskService',
    phase: BUSINESS_PHASE,
    factory: () => new TaskService(),
    dependencies: ['AppLogService'],
  },
  {
    tag: 'CategoryService',
    phase: BUSINESS_PHASE,
    factory: () => new CategoryService(),
  },
  // FEATURE — enhanced features
  {
    tag: 'StatsService',
    phase: FEATURE_PHASE,
    factory: () => new StatsService(),
    dependencies: ['TaskService'],
  },
  {
    tag: 'ThemeService',
    phase: FEATURE_PHASE,
    factory: () => new ThemeService(),
  },
])
