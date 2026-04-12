import { UIAbility, AbilityConstant, Want } from '@kit.AbilityKit'
import { window } from '@kit.ArkUI'
import { serviceManager } from 'neo'
import { appModule } from '../modules/AppModule'
import { LifecycleMonitor } from '../services/feature/LifecycleMonitor'

export default class EntryAbility extends UIAbility {
  private lifecycleMonitor: LifecycleMonitor | null = null

  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    // 1. Register application context with ServiceManager
    serviceManager.register(this.context)

    // 2. Validate module integrity
    const issues = appModule.validate()
    if (issues.length > 0) {
      console.warn(`Module validation issues: ${issues.join(', ')}`)
    }

    // 3. Load all modules (services initialize by phase)
    serviceManager.loadModule(appModule)

    // 4. Trigger startup lifecycle
    serviceManager.loginCallback()
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        console.error(`Failed to load content: ${JSON.stringify(err)}`)
        return
      }
    })
  }

  onForeground(): void {
    this.lifecycleMonitor = serviceManager.get<LifecycleMonitor>('LifecycleMonitor')
    this.lifecycleMonitor?.onForeground()
  }

  onBackground(): void {
    this.lifecycleMonitor?.onBackground()
  }

  onDestroy(): void {
    serviceManager.logoutCallback()
  }
}
