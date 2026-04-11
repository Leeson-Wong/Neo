/**
 * InfraModule — GLOBAL_PHASE 服务模块
 */
import { NeoModule, GLOBAL_PHASE } from 'neo'
import { QuizDataService } from '../services/QuizDataService'
import { ThemeService } from '../services/ThemeService'

export const infraModule = new NeoModule('Infra', [
  {
    tag: 'QuizDataService',
    phase: GLOBAL_PHASE,
    factory: () => new QuizDataService([]),
  },
  {
    tag: 'ThemeService',
    phase: GLOBAL_PHASE,
    factory: () => new ThemeService([]),
  },
])
