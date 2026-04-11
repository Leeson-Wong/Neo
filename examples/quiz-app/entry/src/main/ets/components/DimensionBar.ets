/**
 * DimensionBar — 维度得分条形图组件
 */
import { DimensionScore } from '../data/QuizModels'

@Component
export struct DimensionBar {
  @Prop dimension: DimensionScore
  @Prop isDarkMode: boolean = false

  build() {
    Column() {
      // 维度名称
      Text(this.dimension.name)
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .fontColor(this.isDarkMode ? '#E5E7EB' : '#374151')
        .margin({ bottom: 8 })

      // 左右标签 + 条形图
      Row() {
        Text(this.dimension.leftLabel)
          .fontSize(12)
          .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
          .width(80)
          .textAlign(TextAlign.End)

        // 条形图
        Row() {
          // 左侧（leftScore）
          Row()
            .width(this.getLeftPercent())
            .height('100%')
            .borderRadius({ topLeft: 6, bottomLeft: 6 })
            .backgroundColor('#818CF8')

          // 右侧（rightScore）
          Row()
            .width(this.getRightPercent())
            .height('100%')
            .borderRadius({ topRight: 6, bottomRight: 6 })
            .backgroundColor('#EC4899')
        }
        .width('100%')
        .height(24)
        .borderRadius(6)
        .margin({ left: 8, right: 8 })

        Text(this.dimension.rightLabel)
          .fontSize(12)
          .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
          .width(80)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
    }
    .width('100%')
    .padding({ left: 8, right: 8, top: 8, bottom: 8 })
  }

  private getLeftPercent(): string {
    const total = this.dimension.leftScore + this.dimension.rightScore
    if (total === 0) return '50%'
    return `${Math.round((this.dimension.leftScore / total) * 100)}%`
  }

  private getRightPercent(): string {
    const total = this.dimension.leftScore + this.dimension.rightScore
    if (total === 0) return '50%'
    return `${Math.round((this.dimension.rightScore / total) * 100)}%`
  }
}
