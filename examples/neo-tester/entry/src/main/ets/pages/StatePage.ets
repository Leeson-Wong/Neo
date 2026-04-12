import { StateBinder, Observable, serviceManager } from 'neo'
import { CounterService } from '../services/CounterService'

@Component
export struct StatePage {
  @State counter: number = 0
  @State logs: string[] = []
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const svc = serviceManager.get<CounterService>('CounterService')
    if (svc) {
      this.unbind = StateBinder.bind(
        svc.getObservable(),
        this as Record<string, Object>,
        'counter'
      )
    }
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('State: Observable + StateBinder')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Text(`Counter: ${this.counter}`)
        .fontSize(32)
        .fontWeight(FontWeight.Bold)
        .margin({ top: 16, bottom: 16 })

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('+1')
          .fontSize(12)
          .onClick(() => {
            serviceManager.get<CounterService>('CounterService')?.increment()
            this.addLog('increment() -> ' + (this.counter + 1))
          })

        Button('-1')
          .fontSize(12)
          .onClick(() => {
            serviceManager.get<CounterService>('CounterService')?.decrement()
            this.addLog('decrement()')
          })

        Button('Reset')
          .fontSize(12)
          .onClick(() => {
            serviceManager.get<CounterService>('CounterService')?.reset()
            this.addLog('reset()')
          })

        Button('bindAll')
          .fontSize(12)
          .onClick(() => {
            const svc = serviceManager.get<CounterService>('CounterService')
            if (svc) {
              this.unbind?.()
              this.unbind = StateBinder.bindAll([
                { observable: svc.getObservable(), component: this as Record<string, Object>, stateKey: 'counter' },
              ])
              this.addLog('bindAll() applied')
            }
          })

        Button('Unbind')
          .fontSize(12)
          .onClick(() => {
            this.unbind?.()
            this.unbind = undefined
            this.addLog('Unbound')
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
