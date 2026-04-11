/**
 * HistoryCard — 历史记录卡片组件
 */
import { QuizResult } from '../data/QuizModels'

@Component
export struct HistoryCard {
  @Prop result: QuizResult
  @Prop isDarkMode: boolean = false
  private onTap: () => void = () => {}
  private onDelete: () => void = () => {}

  build() {
    Row() {
      Column() {
        // 分类名 + 类型
        Row() {
          Text(this.result.categoryName)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(this.isDarkMode ? '#E5E7EB' : '#1F2937')

          Blank()

          Text(this.result.type)
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor('#6366F1')
        }
        .width('100%')

        // 时间
        Text(this.formatTime(this.result.timestamp))
          .fontSize(12)
          .fontColor(this.isDarkMode ? '#6B7280' : '#9CA3AF')
          .margin({ top: 4 })

        // 结果摘要（截断）
        Text(this.result.summary)
          .fontSize(13)
          .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .margin({ top: 4 })
      }
      .layoutWeight(1)

      // 删除按钮
      Text('\u{1F5D1}')
        .fontSize(18)
        .margin({ left: 12 })
        .onClick(() => {
          this.onDelete()
        })
    }
    .width('100%')
    .padding(14)
    .borderRadius(10)
    .backgroundColor(this.isDarkMode ? '#1F2937' : '#FFFFFF')
    .border({
      width: 1,
      color: this.isDarkMode ? '#374151' : '#E5E7EB',
    })
    .margin({ bottom: 8 })
    .onClick(() => {
      this.onTap()
    })
  }

  private formatTime(timestamp: number): string {
    const date = new Date(timestamp)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hour = date.getHours()
    const minute = date.getMinutes()
    return `${month}月${day}日 ${hour}:${minute < 10 ? '0' + minute : minute}`
  }
}
