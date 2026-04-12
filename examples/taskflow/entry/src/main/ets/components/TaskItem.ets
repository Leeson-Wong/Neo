import { PriorityBadge } from './PriorityBadge'
import { CategoryTag } from './CategoryTag'
import type { Task } from '../data/TaskModels'
import { SyncStatus } from '../data/TaskModels'

@Component
export struct TaskItem {
  @Prop task: Task
  onToggle: () => void = () => {}
  onDelete: () => void = () => {}

  build() {
    Row({ space: 12 }) {
      // Checkbox
      Checkbox()
        .select(this.task.completed)
        .onChange(() => this.onToggle())
        .width(24)
        .height(24)

      // Content
      Column({ space: 4 }) {
        Text(this.task.title)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.task.completed ? '#9CA3AF' : '#1F2937')
          .decoration({
            type: this.task.completed ? TextDecorationType.LineThrough : TextDecorationType.None
          })

        if (this.task.description) {
          Text(this.task.description)
            .fontSize(12)
            .fontColor('#6B7280')
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
        }

        Row({ space: 8 }) {
          PriorityBadge({ priority: this.task.priority })
          CategoryTag({ categoryId: this.task.categoryId })
          if (this.task.syncStatus === SyncStatus.SYNCING) {
            LoadingProgress()
              .width(12)
              .height(12)
              .color('#3B82F6')
          }
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      // Delete button
      Button('X')
        .fontSize(12)
        .width(28)
        .height(28)
        .backgroundColor('#FEE2E2')
        .fontColor('#EF4444')
        .borderRadius(14)
        .onClick(() => this.onDelete())
    }
    .width('100%')
    .padding(12)
    .borderRadius(12)
    .backgroundColor(this.task.completed ? '#F9FAFB' : '#FFFFFF')
    .shadow({ radius: 2, color: '#00000008' })
  }
}
