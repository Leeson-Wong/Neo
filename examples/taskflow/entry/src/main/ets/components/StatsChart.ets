@Component
export struct StatsChart {
  @Prop completed: number = 0
  @Prop active: number = 0
  @Prop urgent: number = 0

  private total(): number {
    return this.completed + this.active + this.urgent
  }

  build() {
    Column({ space: 12 }) {
      Text('Task Distribution')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)

      // Simple bar chart using Row widths
      Column({ space: 8 }) {
        // Completed bar
        Row() {
          Text('Completed')
            .fontSize(12)
            .width(80)
          Row()
            .width(`${this.total() > 0 ? (this.completed / this.total()) * 100 : 0}%`)
            .height(20)
            .backgroundColor('#10B981')
            .borderRadius(4)
          Text(`${this.completed}`)
            .fontSize(12)
            .margin({ left: 8 })
        }
        .width('100%')

        // Active bar
        Row() {
          Text('Active')
            .fontSize(12)
            .width(80)
          Row()
            .width(`${this.total() > 0 ? (this.active / this.total()) * 100 : 0}%`)
            .height(20)
            .backgroundColor('#3B82F6')
            .borderRadius(4)
          Text(`${this.active}`)
            .fontSize(12)
            .margin({ left: 8 })
        }
        .width('100%')

        // Urgent bar
        Row() {
          Text('Urgent')
            .fontSize(12)
            .width(80)
          Row()
            .width(`${this.total() > 0 ? (this.urgent / this.total()) * 100 : 0}%`)
            .height(20)
            .backgroundColor('#EF4444')
            .borderRadius(4)
          Text(`${this.urgent}`)
            .fontSize(12)
            .margin({ left: 8 })
        }
        .width('100%')
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .borderRadius(12)
    .backgroundColor('#FFFFFF')
    .shadow({ radius: 2, color: '#00000010' })
  }
}
