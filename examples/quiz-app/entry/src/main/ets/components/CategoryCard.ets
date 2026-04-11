/**
 * CategoryCard — 测试分类卡片组件
 */
import { QuizCategory } from '../data/QuizModels'

@Component
export struct CategoryCard {
  @Prop category: QuizCategory
  @Prop isDarkMode: boolean = false
  private onTap: () => void = () => {}

  build() {
    Column() {
      // 图标
      Text(this.category.icon)
        .fontSize(36)
        .margin({ bottom: 8 })

      // 名称
      Text(this.category.name)
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor(this.isDarkMode ? '#E5E7EB' : '#1F2937')
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis })

      // 描述
      Text(this.category.description)
        .fontSize(12)
        .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
        .maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
        .margin({ top: 4 })

      // 题目数和时间
      if (this.category.questionCount > 0) {
        Row() {
          Text(`${this.category.questionCount} 题`)
            .fontSize(11)
            .fontColor('#FFFFFF')
            .backgroundColor(this.category.color)
            .borderRadius(8)
            .padding({ left: 6, right: 6, top: 2, bottom: 2 })

          Text(`约 ${this.category.estimatedMinutes} 分钟`)
            .fontSize(11)
            .fontColor(this.isDarkMode ? '#9CA3AF' : '#6B7280')
            .margin({ left: 8 })
        }
        .margin({ top: 8 })
      } else {
        Text('Coming Soon')
          .fontSize(11)
          .fontColor('#9CA3AF')
          .backgroundColor(this.isDarkMode ? '#374151' : '#F3F4F6')
          .borderRadius(8)
          .padding({ left: 8, right: 8, top: 2, bottom: 2 })
          .margin({ top: 8 })
      }
    }
    .width('100%')
    .padding(16)
    .borderRadius(12)
    .backgroundColor(this.isDarkMode ? '#1F2937' : '#FFFFFF')
    .alignItems(HorizontalAlign.Start)
    .shadow({
      radius: 4,
      color: this.isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.08)',
      offsetY: 2,
    })
    .onClick(() => {
      if (this.category.questionCount > 0) {
        this.onTap()
      }
    })
  }
}
