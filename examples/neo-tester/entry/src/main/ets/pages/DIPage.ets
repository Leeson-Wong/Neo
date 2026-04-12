import {
  Service, ServiceManager, serviceManager, NeoModule, Scope,
  GLOBAL_PHASE, BUSINESS_PHASE, LogService
} from 'neo'

@Component
export struct DIPage {
  @State logs: string[] = []

  private addLog(msg: string): void {
    this.logs = [...this.logs, `[${new Date().toLocaleTimeString()}] ${msg}`]
  }

  private clear(): void {
    this.logs = []
  }

  build() {
    Column() {
      Text('DI: Service / Module / Scope')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('Register Service')
          .fontSize(12)
          .onClick(() => {
            serviceManager.registerService('TestService', {
              tag: 'TestService',
              phase: GLOBAL_PHASE,
              factory: () => {
                const svc = new (class extends Service {
                  override tag = 'TestService'
                  init() {}
                })()
                return svc
              },
            })
            this.addLog('Registered TestService')
          })

        Button('Get Service')
          .fontSize(12)
          .onClick(() => {
            const svc = serviceManager.get<Service>('TestService')
            this.addLog(svc ? `Got: ${svc.tag}` : 'TestService not found')
          })

        Button('Load Module')
          .fontSize(12)
          .onClick(() => {
            const mod = new NeoModule('TestModule', [
              {
                tag: 'ModService',
                phase: BUSINESS_PHASE,
                factory: () => {
                  const svc = new (class extends Service {
                    override tag = 'ModService'
                    init() {}
                  })()
                  return svc
                },
              },
            ])
            serviceManager.loadModule(mod)
            this.addLog(`Loaded module: ${mod.name}, declarations: ${mod.size()}`)
          })

        Button('Validate Module')
          .fontSize(12)
          .onClick(() => {
            const mod = new NeoModule('ValidateTest', [
              {
                tag: 'ValidService',
                phase: GLOBAL_PHASE,
                factory: () => {
                  const svc = new (class extends Service {
                    override tag = 'ValidService'
                    init() {}
                  })()
                  return svc
                },
              },
            ])
            const issues = mod.validate()
            this.addLog(issues.length === 0 ? 'Module valid' : `Issues: ${issues.join(', ')}`)
          })

        Button('Create Scope')
          .fontSize(12)
          .onClick(() => {
            const scope = new Scope('test-scope')
            this.addLog(`Scope created: ${scope.name}`)
          })

        Button('Clear')
          .fontSize(12)
          .backgroundColor('#EF4444')
          .onClick(() => this.clear())
      }
      .padding({ left: 12, right: 12 })

      // Log area
      Scroll() {
        Column() {
          ForEach(this.logs, (log: string) => {
            Text(log)
              .fontSize(11)
              .fontColor('#374151')
              .width('100%')
              .padding({ top: 2, bottom: 2 })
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
