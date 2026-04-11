/**
 * ResultHeader — 结果展示头部组件
 */
import { QuizResult } from '../data/QuizModels'

@Component
export struct ResultHeader {
  @Prop result: QuizResult | null
  @Prop isDarkMode: boolean = false

  build() {
    Column() {
      if (this.result) {
        // 类型标识
        Text(this.result.type)
          .fontSize(40)
          .fontWeight(FontWeight.Bold)
          .fontColor('#6366F1')
          .margin({ bottom: 8 })

        // 分类名称
        Text(this.result.categoryName)
          .fontSize(14)
          .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
          .margin({ bottom: 16 })

        // 结果描述
        Text(this.result.summary)
          .fontSize(15)
          .fontColor(this.isDarkMode ? '#D1D5DB' : '#4B5563')
          .lineHeight(24)
          .textAlign(TextAlign.Center)
      }
    }
    .width('100%')
    .padding(24)
    .alignItems(HorizontalAlign.Center)
  }
}
