import { UIAbility, AbilityConstant, Want } from '@kit.AbilityKit'
import { window } from '@kit.ArkUI'
import { serviceManager } from 'neo'
import { appModule } from '../modules/AppModule'
import { LifecycleService } from '../services/infra/LifecycleService'

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    // Register context with ServiceManager
    serviceManager.register(this.context)

    // Validate module
    const issues = appModule.validate()
    if (issues.length > 0) {
      console.warn(`[SoulApp] Module validation issues: ${issues.join(', ')}`)
    }

    // Load the module — triggers phased service loading
    serviceManager.loadModule(appModule)

    // Start service lifecycle (loginCallback → init + load for each service)
    serviceManager.loginCallback()
  }

  onDestroy(): void {
    serviceManager.logoutCallback()
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        console.error(`[SoulApp] Failed to load content: ${JSON.stringify(err)}`)
        return
      }
      console.info('[SoulApp] Content loaded successfully')
    })
  }

  onWindowStageDestroy(): void {}

  onForeground(): void {
    const svc = serviceManager.get<LifecycleService>('LifecycleService')
    if (svc) { svc.setForeground(true) }
  }

  onBackground(): void {
    const svc = serviceManager.get<LifecycleService>('LifecycleService')
    if (svc) { svc.setForeground(false) }
  }
}
