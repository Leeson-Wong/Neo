/**
 * HistoryPage — 历史记录页
 * 绑定 HistoryService.historyObs → @State history
 */
import { serviceManager, StateBinder } from 'neo'
import { HistoryService } from '../services/HistoryService'
import { ThemeService } from '../services/ThemeService'
import { QuizResult } from '../data/QuizModels'
import { HistoryCard } from '../components/HistoryCard'

@Component
export struct HistoryPage {
  @State history: QuizResult[] = []
  @State isDarkMode: boolean = false
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const historyService = serviceManager.get<HistoryService>('HistoryService')!
    const themeService = serviceManager.get<ThemeService>('ThemeService')!

    this.isDarkMode = themeService.isDarkMode()

    this.unbind = StateBinder.bind(
      historyService.getHistoryObservable(),
      this as Record<string, Object>,
      'history'
    )
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column() {
      // 标题栏
      Row() {
        Text('\u{1F4CB}')
          .fontSize(28)

        Text('历史记录')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.isDarkMode ? '#F9FAFB' : '#111827')
          .margin({ left: 10 })

        Blank()

        if (this.history.length > 0) {
          Text('清空')
            .fontSize(14)
            .fontColor('#EF4444')
            .onClick(() => {
              const historyService = serviceManager.get<HistoryService>('HistoryService')!
              historyService.clearAll()
            })
        }
      }
      .width('100%')
      .padding({ left: 20, right: 20, top: 16, bottom: 16 })

      if (this.history.length > 0) {
        List() {
          ForEach(this.history, (result: QuizResult) => {
            ListItem() {
              HistoryCard({
                result: result,
                isDarkMode: this.isDarkMode,
                onTap: () => {
                  // 可以在此查看详情
                },
                onDelete: () => {
                  const historyService = serviceManager.get<HistoryService>('HistoryService')!
                  historyService.deleteResult(result.id)
                },
              })
            }
          })
        }
        .width('100%')
        .padding({ left: 16, right: 16 })
        .layoutWeight(1)
      } else {
        // 空状态
        Column() {
          Text('\u{1F4ED}')
            .fontSize(48)
            .margin({ bottom: 16 })

          Text('还没有测试记录')
            .fontSize(16)
            .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
            .margin({ bottom: 8 })

          Text('完成一个测试后，记录会出现在这里')
            .fontSize(13)
            .fontColor(this.isDarkMode ? '#6B7280' : '#9CA3AF')
        }
        .width('100%')
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor(this.isDarkMode ? '#0F172A' : '#F8FAFC')
  }
}
