@Component
export struct CategoryTag {
  @Prop categoryId: string = 'default'

  private categoryLabels: Record<string, string> = {
    work: 'Work',
    personal: 'Personal',
    health: 'Health',
    learning: 'Learning',
    default: 'General'
  }

  private categoryColors: Record<string, string> = {
    work: '#DBEAFE',
    personal: '#D1FAE5',
    health: '#FEE2E2',
    learning: '#FEF3C7',
    default: '#F3F4F6'
  }

  build() {
    Text(this.categoryLabels[this.categoryId] ?? this.categoryId)
      .fontSize(10)
      .fontColor('#374151')
      .padding({ left: 6, right: 6, top: 2, bottom: 2 })
      .borderRadius(4)
      .backgroundColor(this.categoryColors[this.categoryId] ?? '#F3F4F6')
  }
}
