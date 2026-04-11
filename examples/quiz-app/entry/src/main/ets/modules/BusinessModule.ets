/**
 * BusinessModule — BUSINESS_PHASE 服务模块
 */
import { NeoModule, BUSINESS_PHASE } from 'neo'
import { QuizService } from '../services/QuizService'
import { ResultService } from '../services/ResultService'

export const businessModule = new NeoModule('Business', [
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
])
