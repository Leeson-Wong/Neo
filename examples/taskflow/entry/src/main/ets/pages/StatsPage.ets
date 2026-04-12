import { serviceManager } from 'neo'
import { StatsChart } from '../components/StatsChart'

@Component
export struct StatsPage {
  @State total: number = 0
  @State completed: number = 0
  @State active: number = 0
  @State urgent: number = 0
  @State overdue: number = 0

  aboutToAppear() {
    const statsSvc = serviceManager.get<{ getStats(): Record<string, number> }>('StatsService')
    if (statsSvc) {
      const stats = statsSvc.getStats()
      this.total = stats['total'] ?? 0
      this.completed = stats['completed'] ?? 0
      this.active = stats['active'] ?? 0
      this.urgent = stats['urgent'] ?? 0
      this.overdue = stats['overdue'] ?? 0
    }
  }

  build() {
    Scroll() {
      Column({ space: 16 }) {
        Text('Statistics')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .padding({ top: 16, bottom: 8 })

        Row({ space: 8 }) {
          this.StatCard('Total', this.total, '#3B82F6')
          this.StatCard('Done', this.completed, '#10B981')
          this.StatCard('Active', this.active, '#F59E0B')
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceEvenly)

        Row({ space: 8 }) {
          this.StatCard('Urgent', this.urgent, '#EF4444')
          this.StatCard('Overdue', this.overdue, '#DC2626')
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceEvenly)

        StatsChart({
          completed: this.completed,
          active: this.active,
          urgent: this.urgent
        })
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  StatCard(label: string, value: number, color: string) {
    Column() {
      Text(`${value}`)
        .fontSize(28)
        .fontWeight(FontWeight.Bold)
        .fontColor(color)
      Text(label)
        .fontSize(12)
        .fontColor('#6B7280')
    }
    .width('30%')
    .padding(16)
    .borderRadius(12)
    .backgroundColor('#FFFFFF')
    .shadow({ radius: 2, color: '#00000010' })
    .alignItems(HorizontalAlign.Center)
  }
}
