/**
 * HomePage — 测试分类列表页
 * 绑定 QuizDataService.categoriesObs → @State categories
 */
import { serviceManager, StateBinder } from 'neo'
import { QuizDataService } from '../services/QuizDataService'
import { ThemeService } from '../services/ThemeService'
import { QuizCategory } from '../data/QuizModels'
import { CategoryCard } from '../components/CategoryCard'

@Component
export struct HomePage {
  @State categories: QuizCategory[] = []
  @State isDarkMode: boolean = false
  @State currentTabIndex: number = 0
  private unbind: (() => void) | undefined
  private onStartQuiz: (categoryId: string) => void = () => {}

  aboutToAppear() {
    const dataService = serviceManager.get<QuizDataService>('QuizDataService')!
    const themeService = serviceManager.get<ThemeService>('ThemeService')!

    this.isDarkMode = themeService.isDarkMode()

    this.unbind = StateBinder.bindAll([
      { observable: dataService.getCategoriesObservable(), component: this as Record<string, Object>, stateKey: 'categories' },
    ])
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column() {
      // 标题栏
      Row() {
        Text('\u{1F9EC}')
          .fontSize(28)

        Column() {
          Text('测测')
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.isDarkMode ? '#F9FAFB' : '#111827')

          Text('发现你的隐藏属性')
            .fontSize(12)
            .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
        }
        .alignItems(HorizontalAlign.Start)
        .margin({ left: 10 })

        Blank()

        // 主题切换按钮
        Text(this.isDarkMode ? '\u{1F319}' : '\u{2600}')
          .fontSize(24)
          .onClick(() => {
            const themeService = serviceManager.get<ThemeService>('ThemeService')!
            themeService.toggleDarkMode()
            this.isDarkMode = themeService.isDarkMode()
          })
      }
      .width('100%')
      .padding({ left: 20, right: 20, top: 16, bottom: 16 })

      // 分类列表
      List() {
        ForEach(this.categories, (category: QuizCategory) => {
          ListItem() {
            CategoryCard({
              category: category,
              isDarkMode: this.isDarkMode,
              onTap: () => {
                this.onStartQuiz(category.id)
              },
            })
          }
          .margin({ bottom: 12 })
        })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })
      .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.isDarkMode ? '#0F172A' : '#F8FAFC')
  }
}
