/**
 * FeatureModule — FEATURE_PHASE 服务模块
 */
import { NeoModule, FEATURE_PHASE } from 'neo'
import { HistoryService } from '../services/HistoryService'
import { ProgressService } from '../services/ProgressService'

export const featureModule = new NeoModule('Feature', [
  {
    tag: 'HistoryService',
    phase: FEATURE_PHASE,
    factory: () => new HistoryService([]),
  },
  {
    tag: 'ProgressService',
    phase: FEATURE_PHASE,
    factory: () => new ProgressService([]),
  },
])
