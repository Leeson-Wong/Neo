import { CacheService } from 'neo'

@Component
export struct CachePage {
  @State logs: string[] = []
  private cache: CacheService = new CacheService(5, 3000) // small size + short TTL for demo
  private setCount: number = 0

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('Cache: set / get / TTL / LRU / clear')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('set()')
          .fontSize(12)
          .onClick(() => {
            const key = `key_${this.setCount}`
            this.cache.set(key, `value_${this.setCount}`)
            this.addLog(`set("${key}", "value_${this.setCount}")`)
            this.setCount++
          })

        Button('get() last key')
          .fontSize(12)
          .onClick(() => {
            const key = `key_${Math.max(0, this.setCount - 1)}`
            const val = this.cache.get<string>(key)
            this.addLog(val !== undefined ? `get("${key}") = "${val}"` : `get("${key}") = undefined (miss)`)
          })

        Button('get() miss')
          .fontSize(12)
          .onClick(() => {
            const val = this.cache.get<string>('nonexistent')
            this.addLog(val !== undefined ? `Unexpected hit: "${val}"` : 'get("nonexistent") = undefined (expected)')
          })

        Button('Fill to trigger LRU')
          .fontSize(12)
          .onClick(() => {
            for (let i = 0; i < 6; i++) {
              this.cache.set(`lru_${i}`, `v_${i}`)
              this.setCount++
            }
            // key_0 should be evicted if LRU
            const evicted = this.cache.get<string>('lru_0') === undefined
            this.addLog(`Filled 6 items (max=5). lru_0 evicted: ${evicted}`)
          })

        Button('clear()')
          .fontSize(12)
          .onClick(() => {
            this.cache.clear()
            this.setCount = 0
            this.addLog('Cache cleared')
          })

        Button('getOrLoad()')
          .fontSize(12)
          .onClick(async () => {
            const val = await this.cache.getOrLoad<string>('lazy_key', async () => {
              this.addLog('  -> Loader invoked')
              return 'lazy_value'
            })
            this.addLog(`getOrLoad("lazy_key") = "${val}"`)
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
