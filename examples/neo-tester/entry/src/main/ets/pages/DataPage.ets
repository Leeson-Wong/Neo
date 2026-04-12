import { MemoryRepository } from 'neo'

interface TestItem {
  id: string
  name: string
}

@Component
export struct DataPage {
  @State logs: string[] = []
  private memRepo: MemoryRepository<TestItem> = new MemoryRepository<TestItem>()
  private prefRepoInitialized: boolean = false

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('Data: MemoryRepository / PreferenceRepository')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Text('MemoryRepository')
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .padding({ left: 12, top: 8 })

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('save()')
          .fontSize(12)
          .onClick(async () => {
            const item: TestItem = { id: `item_${Date.now()}`, name: `Test ${this.logs.length}` }
            await this.memRepo.save(item.id, item)
            this.addLog(`[Memory] saved: ${item.id}`)
          })

        Button('findById()')
          .fontSize(12)
          .onClick(async () => {
            const all = await this.memRepo.findAll()
            if (all.length > 0) {
              const found = await this.memRepo.findById(all[0].id)
              this.addLog(`[Memory] findById: ${found ? found.name : 'null'}`)
            } else {
              this.addLog('[Memory] No items yet')
            }
          })

        Button('findAll()')
          .fontSize(12)
          .onClick(async () => {
            const items = await this.memRepo.findAll()
            this.addLog(`[Memory] findAll: ${items.length} items`)
          })

        Button('deleteById()')
          .fontSize(12)
          .onClick(async () => {
            const all = await this.memRepo.findAll()
            if (all.length > 0) {
              await this.memRepo.deleteById(all[0].id)
              this.addLog(`[Memory] deleted: ${all[0].id}`)
            } else {
              this.addLog('[Memory] Nothing to delete')
            }
          })

        Button('deleteAll()')
          .fontSize(12)
          .onClick(async () => {
            await this.memRepo.deleteAll()
            this.addLog('[Memory] All deleted')
          })

        Button('Clear')
          .fontSize(12)
          .backgroundColor('#EF4444')
          .onClick(() => { this.logs = [] })
      }
      .padding({ left: 12, right: 12 })

      Scroll() {
        Column() {
          ForEach(this.logs, (log: string) => {
            Text(log).fontSize(11).fontColor('#374151').width('100%').padding({ top: 2, bottom: 2 })
          })
        }
      }
      .padding(12)
      .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
  }
}
