import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE } from 'neo'
import { QuizDataService } from '../services/QuizDataService'
import { ThemeService } from '../services/ThemeService'
import { QuizService } from '../services/QuizService'
import { ResultService } from '../services/ResultService'
import { HistoryService } from '../services/HistoryService'

export const appModule = new NeoModule('QuizApp', [
  // GLOBAL_PHASE — infra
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
  // BUSINESS_PHASE — core logic
  {
    tag: 'QuizService',
    phase: BUSINESS_PHASE,
    factory: () => new QuizService([]),
    dependencies: ['QuizDataService'],
  },
  {
    tag: 'ResultService',
    phase: BUSINESS_PHASE,
    factory: () => new ResultService([]),
    dependencies: ['QuizDataService'],
  },
  // FEATURE_PHASE — features
  {
    tag: 'HistoryService',
    phase: FEATURE_PHASE,
    factory: () => new HistoryService([]),
  },
])
