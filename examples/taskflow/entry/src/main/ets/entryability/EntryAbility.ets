import { UIAbility, AbilityConstant, Want } from '@kit.AbilityKit'
import { window } from '@kit.ArkUI'
import { serviceManager } from 'neo'
import { appModule } from '../modules/AppModule'

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    serviceManager.register(this.context)

    const issues = appModule.validate()
    if (issues.length > 0) {
      console.warn(`Module validation issues: ${issues.join(', ')}`)
    }

    serviceManager.loadModule(appModule)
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

  onDestroy(): void {
    serviceManager.logoutCallback()
  }
}
