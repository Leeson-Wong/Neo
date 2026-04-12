import { NeoModule, FEATURE_PHASE, LAZY_PHASE } from 'neo'
import { ThemeService } from '../services/feature/ThemeService'
import { ReminderService } from '../services/feature/ReminderService'
import { StatsService } from '../services/feature/StatsService'
import { NavService } from '../services/feature/NavService'
import { I18nService } from '../services/feature/I18nService'
import { ValidationMgr } from '../services/feature/ValidationMgr'
import { LifecycleMonitor } from '../services/feature/LifecycleMonitor'
import { PermissionMgr } from '../services/feature/PermissionMgr'

// FEATURE phase — feature services that enhance the app
// LAZY phase — services that can be loaded on demand
export const featureModule = new NeoModule('Feature', [
  // FEATURE services
  {
    tag: 'ThemeService',
    phase: FEATURE_PHASE,
    factory: () => new ThemeService(),
    dependencies: ['DataStoreService']
  },
  {
    tag: 'NavService',
    phase: FEATURE_PHASE,
    factory: () => new NavService()
  },
  {
    tag: 'ValidationMgr',
    phase: FEATURE_PHASE,
    factory: () => new ValidationMgr()
  },
  {
    tag: 'LifecycleMonitor',
    phase: FEATURE_PHASE,
    factory: () => new LifecycleMonitor()
  },
  {
    tag: 'I18nService',
    phase: FEATURE_PHASE,
    factory: () => new I18nService()
  },
  // LAZY services — loaded after main UI is shown
  {
    tag: 'ReminderService',
    phase: LAZY_PHASE,
    factory: () => new ReminderService(),
    dependencies: ['PermissionMgr']
  },
  {
    tag: 'StatsService',
    phase: LAZY_PHASE,
    factory: () => new StatsService(),
    dependencies: ['TaskService']
  },
  {
    tag: 'PermissionMgr',
    phase: LAZY_PHASE,
    factory: () => new PermissionMgr()
  }
])
