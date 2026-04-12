import { EventBus, eventBus } from 'neo'

@Component
export struct EventBusPage {
  @State logs: string[] = []
  private eventHistory: string[] = []

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('EventBus: on / emit / off / once')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('on("test")')
          .fontSize(12)
          .onClick(() => {
            const unsub = eventBus.on('test', (payload: Object) => {
              const data = payload as Record<string, string>
              this.addLog(`[test] received: ${data['msg'] ?? String(payload)}`)
            })
            this.addLog('Subscribed to "test"')
          })

        Button('emit("test")')
          .fontSize(12)
          .onClick(() => {
            eventBus.emit('test', { msg: `hello-${this.eventHistory.length}` } as Object)
            this.eventHistory.push('test')
            this.addLog('Emitted "test" event')
          })

        Button('once("ping")')
          .fontSize(12)
          .onClick(() => {
            eventBus.once('ping', (payload: Object) => {
              this.addLog(`[ping] once fired: ${String(payload)}`)
            })
            this.addLog('Registered once("ping")')
          })

        Button('emit("ping")')
          .fontSize(12)
          .onClick(() => {
            eventBus.emit('ping', 'pong' as Object)
            this.addLog('Emitted "ping"')
          })

        Button('off("test")')
          .fontSize(12)
          .onClick(() => {
            eventBus.off('test')
            this.addLog('off("test") — all handlers removed')
          })

        Button('offAll()')
          .fontSize(12)
          .onClick(() => {
            eventBus.offAll()
            this.eventHistory = []
            this.addLog('offAll() — all events cleared')
          })

        Button('Clear')
          .fontSize(12)
          .backgroundColor('#EF4444')
          .onClick(() => { this.logs = [] })
      }
      .padding({ left: 12, right: 12 })

      Text(`Event history: ${this.eventHistory.length} events`)
        .fontSize(12)
        .fontColor('#6B7280')
        .padding({ left: 12, top: 8 })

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
