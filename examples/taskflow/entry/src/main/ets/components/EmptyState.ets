@Component
export struct EmptyState {
  @Prop message: string = 'Nothing here yet'

  build() {
    Column({ space: 12 }) {
      Text('📭')
        .fontSize(48)
      Text(this.message)
        .fontSize(16)
        .fontColor('#6B7280')
        .textAlign(TextAlign.Center)
    }
    .width('100%')
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
    .padding(48)
  }
}
