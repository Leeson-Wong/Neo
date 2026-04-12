import { Priority } from '../data/TaskModels'

@Component
export struct PriorityBadge {
  @Prop priority: Priority = Priority.MEDIUM

  private labels: Record<number, string> = {
    [Priority.LOW]: 'Low',
    [Priority.MEDIUM]: 'Med',
    [Priority.HIGH]: 'High',
    [Priority.URGENT]: 'ASAP'
  }

  private colors: Record<number, string> = {
    [Priority.LOW]: '#10B981',
    [Priority.MEDIUM]: '#3B82F6',
    [Priority.HIGH]: '#F59E0B',
    [Priority.URGENT]: '#EF4444'
  }

  build() {
    Text(this.labels[this.priority] ?? 'Med')
      .fontSize(10)
      .fontColor('#FFFFFF')
      .padding({ left: 6, right: 6, top: 2, bottom: 2 })
      .borderRadius(4)
      .backgroundColor(this.colors[this.priority] ?? '#3B82F6')
      .fontWeight(FontWeight.Medium)
  }
}
