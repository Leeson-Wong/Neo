/**
 * EntryAbility — 应用入口，初始化 Neo 框架
 */
import { UIAbility, AbilityConstant, Want } from '@kit.AbilityKit'
import { window } from '@kit.ArkUI'
import { serviceManager } from 'neo'
import { appModule } from '../modules/AppModule'

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    console.info('[QuizApp] EntryAbility onCreate')

    // 1. 注册上下文
    serviceManager.register(this.context)

    // 2. 加载合并后的根模块
    serviceManager.loadModule(appModule)

    // 3. 触发启动流程（按 Phase 分阶段加载所有服务）
    serviceManager.loginCallback()
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    console.info('[QuizApp] EntryAbility onWindowStageCreate')

    // 设置主窗口
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        console.error('[QuizApp] Failed to load content: ' + JSON.stringify(err))
        return
      }
      console.info('[QuizApp] Content loaded successfully')
    })
  }

  onDestroy(): void {
    console.info('[QuizApp] EntryAbility onDestroy')
  }
}
