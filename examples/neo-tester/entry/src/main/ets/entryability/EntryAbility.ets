import { UIAbility, AbilityConstant, Want } from '@kit.AbilityKit'
import { window } from '@kit.ArkUI'
import { serviceManager } from 'neo'
import { appModule } from '../modules/AppModule'

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    console.info('[NeoTester] EntryAbility onCreate')

    serviceManager.register(this.context)
    serviceManager.loadModule(appModule)
    serviceManager.loginCallback()
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    console.info('[NeoTester] EntryAbility onWindowStageCreate')

    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        console.error('[NeoTester] Failed to load content: ' + JSON.stringify(err))
        return
      }
      console.info('[NeoTester] Content loaded successfully')
    })
  }

  onDestroy(): void {
    console.info('[NeoTester] EntryAbility onDestroy')
  }
}
