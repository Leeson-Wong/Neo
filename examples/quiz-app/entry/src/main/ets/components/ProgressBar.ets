/**
 * ProgressBar — 答题进度条组件
 */
import { QuizProgress } from '../data/QuizModels'

@Component
export struct ProgressBar {
  @Prop progress: QuizProgress
  @Prop isDarkMode: boolean = false

  build() {
    Column() {
      // 进度文字
      Row() {
        Text(`第 ${this.progress.currentIndex + 1} 题 / 共 ${this.progress.totalQuestions} 题`)
          .fontSize(13)
          .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')

        Blank()

        Text(`${this.progress.percent}%`)
          .fontSize(13)
          .fontWeight(FontWeight.Medium)
          .fontColor('#6366F1')
      }
      .width('100%')
      .margin({ bottom: 6 })

      // 进度条
      Row() {
        Row()
          .width(`${this.progress.percent}%`)
          .height('100%')
          .borderRadius(4)
          .linearGradient({
            direction: GradientDirection.Right,
            colors: [['#818CF8', 0], ['#6366F1', 1]],
          })
      }
      .width('100%')
      .height(8)
      .borderRadius(4)
      .backgroundColor(this.isDarkMode ? '#374151' : '#E5E7EB')
    }
    .width('100%')
  }
}
