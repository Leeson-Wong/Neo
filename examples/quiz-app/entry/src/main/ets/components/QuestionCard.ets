/**
 * QuestionCard — 题目 + 选项卡片组件
 */
import { Question, QuestionOption } from '../data/QuizModels'

@Component
export struct QuestionCard {
  @Prop question: Question | null
  @Prop selectedOptionId: string
  @Prop isDarkMode: boolean = false
  private onOptionSelect: (optionId: string) => void = () => {}
  private onSubmit: () => void = () => {}

  build() {
    Column() {
      if (this.question) {
        // 题目文字
        Text(this.question.text)
          .fontSize(18)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.isDarkMode ? '#F9FAFB' : '#111827')
          .margin({ bottom: 24 })

        // 选项列表
        ForEach(this.question.options, (option: QuestionOption) => {
          Row() {
            // 选中指示器
            Row() {
              if (this.selectedOptionId === option.id) {
                Circle()
                  .width(12)
                  .height(12)
                  .fill('#6366F1')
              } else {
                Circle()
                  .width(12)
                  .height(12)
                  .stroke(this.isDarkMode ? '#6B7280' : '#D1D5DB')
                  .strokeWidth(2)
                  .fill(Color.Transparent)
              }
            }
            .width(20)
            .height(20)
            .justifyContent(FlexAlign.Center)
            .margin({ right: 12 })

            Text(option.text)
              .fontSize(15)
              .fontColor(this.selectedOptionId === option.id
                ? '#6366F1'
                : (this.isDarkMode ? '#E5E7EB' : '#374151'))
              .layoutWeight(1)
          }
          .width('100%')
          .padding(14)
          .borderRadius(10)
          .backgroundColor(this.selectedOptionId === option.id
            ? (this.isDarkMode ? '#312E81' : '#EEF2FF')
            : (this.isDarkMode ? '#1F2937' : '#F9FAFB'))
          .border({
            width: this.selectedOptionId === option.id ? 2 : 1,
            color: this.selectedOptionId === option.id ? '#6366F1' : (this.isDarkMode ? '#374151' : '#E5E7EB'),
          })
          .margin({ bottom: 10 })
          .onClick(() => {
            this.onOptionSelect(option.id)
          })
        })

        // 提交按钮
        Button('下一题')
          .width('100%')
          .height(48)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .backgroundColor(this.selectedOptionId ? '#6366F1' : '#9CA3AF')
          .borderRadius(12)
          .margin({ top: 16 })
          .enabled(!!this.selectedOptionId)
          .onClick(() => {
            this.onSubmit()
          })
      }
    }
    .width('100%')
    .padding(20)
    .borderRadius(16)
    .backgroundColor(this.isDarkMode ? '#111827' : '#FFFFFF')
    .shadow({
      radius: 6,
      color: this.isDarkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)',
      offsetY: 3,
    })
  }
}
