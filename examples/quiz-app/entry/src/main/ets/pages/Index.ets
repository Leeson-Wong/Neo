/**
 * Index — Tab 导航宿主页面（首页 + 历史记录）
 */
import { router } from '@kit.ArkUI'
import { serviceManager, StateBinder } from 'neo'
import { ThemeService } from '../services/ThemeService'
import { QuizService } from '../services/QuizService'
import { HomePage } from './HomePage'
import { HistoryPage } from './HistoryPage'

@Entry
@Component
struct Index {
  @State currentTab: number = 0
  @State themeName: string = 'light'
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const themeService = serviceManager.get<ThemeService>('ThemeService')!
    this.unbind = StateBinder.bind<string>(
      themeService.getThemeNameObservable(),
      this as Object,
      'themeName'
    )
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Tabs({ index: this.currentTab }) {
      TabContent() {
        HomePage({
          onStartQuiz: (categoryId: string) => {
            const quizService = serviceManager.get<QuizService>('QuizService')!
            quizService.startQuiz(categoryId)
            router.pushUrl({ url: 'pages/QuizPage' })
          },
        })
      }
      .tabBar('首页')

      TabContent() {
        HistoryPage()
      }
      .tabBar('历史')
    }
    .width('100%')
    .height('100%')
    .barMode(BarMode.Fixed)
    .onChange((index: number) => {
      this.currentTab = index
    })
  }
}
