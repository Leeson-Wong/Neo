import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE } from 'neo'
import { CounterService } from '../services/CounterService'

export const appModule = new NeoModule('NeoTester', [
  {
    tag: 'CounterService',
    phase: GLOBAL_PHASE,
    factory: () => new CounterService(),
  },
])
