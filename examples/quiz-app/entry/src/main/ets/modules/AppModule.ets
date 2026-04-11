/**
 * AppModule — 合并后的根模块
 */
import { infraModule } from './InfraModule'
import { businessModule } from './BusinessModule'
import { featureModule } from './FeatureModule'

/** 合并所有模块为一个根模块 */
export const appModule = infraModule.merge(businessModule).merge(featureModule)
