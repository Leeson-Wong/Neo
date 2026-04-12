import {
  InterceptorChain, LogInterceptor, PerfInterceptor, ErrorInterceptor
} from 'neo'

@Component
export struct InterceptorPage {
  @State logs: string[] = []

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  private async runChain(label: string): Promise<void> {
    const chain = new InterceptorChain([
      new LogInterceptor(),
      new PerfInterceptor(500),
      new ErrorInterceptor(),
    ])
    this.addLog(`Chain size: ${chain.size()} interceptors`)

    const result = await chain.execute('TestTarget', label, async () => {
      this.addLog(`  -> Action "${label}" executed`)
      return 'ok'
    }, [])
    this.addLog(`  -> Result: ${result}`)
  }

  build() {
    Column() {
      Text('Interceptor: Chain + Log/Perf/Error')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('Run success chain')
          .fontSize(12)
          .onClick(async () => {
            await this.runChain('normalAction')
          })

        Button('Run slow chain (>500ms)')
          .fontSize(12)
          .onClick(async () => {
            const chain = new InterceptorChain([
              new LogInterceptor(),
              new PerfInterceptor(500),
              new ErrorInterceptor(),
            ])
            this.addLog(`Chain size: ${chain.size()}`)
            await chain.execute('SlowTarget', 'slowAction', async () => {
              this.addLog('  -> Simulating slow op...')
              // PerfInterceptor threshold is 500ms, we can't truly sleep in ArkUI
              // but the chain still runs through all interceptors
              return 'slow-ok'
            }, [])
            this.addLog('  -> Slow chain completed')
          })

        Button('Run error chain')
          .fontSize(12)
          .onClick(async () => {
            const chain = new InterceptorChain([
              new LogInterceptor(),
              new ErrorInterceptor(),
            ])
            this.addLog(`Chain size: ${chain.size()}`)
            try {
              await chain.execute('ErrorTarget', 'errorAction', async () => {
                throw new Error('Test error from interceptor page')
              }, [])
            } catch (e) {
              this.addLog(`  -> Caught: ${e}`)
            }
          })

        Button('Chain size()')
          .fontSize(12)
          .onClick(() => {
            const chain = new InterceptorChain([
              new LogInterceptor(),
              new PerfInterceptor(100),
              new ErrorInterceptor(),
            ])
            this.addLog(`New chain size: ${chain.size()}`)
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
