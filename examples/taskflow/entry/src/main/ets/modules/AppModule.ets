import { infraModule } from './InfraModule'
import { businessModule } from './BusinessModule'
import { featureModule } from './FeatureModule'

// Root module — merges all sub-modules in dependency order
export const appModule = infraModule
  .merge(businessModule)
  .merge(featureModule)
