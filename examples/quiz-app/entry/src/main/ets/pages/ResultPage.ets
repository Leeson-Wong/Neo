/**
 * ResultPage — 结果分析展示页
 * 绑定 ResultService.resultObs → @State result
 */
import { serviceManager, StateBinder } from 'neo'
import { ResultService } from '../services/ResultService'
import { ThemeService } from '../services/ThemeService'
import { QuizResult, DimensionScore } from '../data/QuizModels'
import { ResultHeader } from '../components/ResultHeader'
import { DimensionBar } from '../components/DimensionBar'

@Builder
function ResultPageBuilder() {
  ResultPage()
}

@Component
struct ResultPage {
  @State result: QuizResult | null = null
  @State isDarkMode: boolean = false
  private unbind: (() => void) | undefined
  private onBackHome: () => void = () => {}
  private onRetry: () => void = () => {}

  aboutToAppear() {
    const resultService = serviceManager.get<ResultService>('ResultService')!
    const themeService = serviceManager.get<ThemeService>('ThemeService')!

    this.isDarkMode = themeService.isDarkMode()

    this.unbind = StateBinder.bind(
      resultService.getResultObservable(),
      this as Record<string, Object>,
      'result'
    )
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column() {
      // 顶部导航
      Row() {
        Text('\u{2190}')
          .fontSize(24)
          .fontColor(this.isDarkMode ? '#E5E7EB' : '#374151')
          .onClick(() => {
            this.onBackHome()
          })

        Blank()

        Text('测试结果')
          .fontSize(17)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.isDarkMode ? '#F9FAFB' : '#111827')

        Blank()

        Text('  ')
          .fontSize(24)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 12 })

      if (this.result) {
        Scroll() {
          Column() {
            // 结果头部
            ResultHeader({
              result: this.result,
              isDarkMode: this.isDarkMode,
            })

            // 维度分析
            Column() {
              Text('维度分析')
                .fontSize(16)
                .fontWeight(FontWeight.Medium)
                .fontColor(this.isDarkMode ? '#E5E7EB' : '#1F2937')
                .margin({ bottom: 16 })

              ForEach(this.result.dimensions, (dim: DimensionScore) => {
                DimensionBar({
                  dimension: dim,
                  isDarkMode: this.isDarkMode,
                })
              })
            }
            .width('100%')
            .padding(16)
            .borderRadius(12)
            .backgroundColor(this.isDarkMode ? '#1F2937' : '#FFFFFF')
            .margin({ top: 16 })

            // 操作按钮
            Row() {
              Button('重新测试')
                .fontSize(15)
                .fontColor('#6366F1')
                .backgroundColor(this.isDarkMode ? '#1F2937' : '#EEF2FF')
                .borderRadius(12)
                .layoutWeight(1)
                .height(48)
                .onClick(() => {
                  this.onRetry()
                })

              Button('回到首页')
                .fontSize(15)
                .fontColor('#FFFFFF')
                .backgroundColor('#6366F1')
                .borderRadius(12)
                .layoutWeight(1)
                .height(48)
                .margin({ left: 12 })
                .onClick(() => {
                  this.onBackHome()
                })
            }
            .width('100%')
            .margin({ top: 24, bottom: 24 })
          }
          .padding({ left: 16, right: 16 })
        }
        .layoutWeight(1)
      } else {
        // 等待结果
        Column() {
          Text('\u{23F3}')
            .fontSize(48)
            .margin({ bottom: 16 })

          Text('正在计算结果...')
            .fontSize(16)
            .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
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

export { ResultPage }
