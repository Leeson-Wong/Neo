import { ConfigService, ProfileManager, serviceManager } from 'neo'

@Component
export struct ConfigPage {
  @State logs: string[] = []
  @State currentEnv: string = 'dev'
  private configService: ConfigService | null = null

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  private async ensureConfig(): Promise<ConfigService | null> {
    if (this.configService) return this.configService
    const context = serviceManager.getContext()
    if (!context) {
      this.addLog('Error: no app context')
      return null
    }
    this.configService = new ConfigService(context)
    await this.configService.load('test-config.json')
    this.addLog('Config loaded from test-config.json')
    return this.configService
  }

  build() {
    Column() {
      Text('Config: ConfigService + ProfileManager')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('Load Config')
          .fontSize(12)
          .onClick(async () => {
            await this.ensureConfig()
          })

        Button('getString')
          .fontSize(12)
          .onClick(async () => {
            const cfg = await this.ensureConfig()
            if (cfg) {
              const name = cfg.getString('app.name', 'N/A')
              this.addLog(`app.name = "${name}"`)
            }
          })

        Button('getNumber')
          .fontSize(12)
          .onClick(async () => {
            const cfg = await this.ensureConfig()
            if (cfg) {
              const maxSize = cfg.getNumber('cache.maxSize', 0)
              const ttl = cfg.getNumber('cache.ttlMs', 0)
              this.addLog(`cache.maxSize = ${maxSize}, cache.ttlMs = ${ttl}`)
            }
          })

        Button('Switch Env')
          .fontSize(12)
          .onClick(async () => {
            const context = serviceManager.getContext()
            if (!context) { this.addLog('No context'); return }
            const pm = new ProfileManager(context)
            this.currentEnv = this.currentEnv === 'dev' ? 'staging' : 'dev'
            pm.setActiveProfile(this.currentEnv)
            this.addLog(`Switched to: ${this.currentEnv}`)
          })

        Button('Clear')
          .fontSize(12)
          .backgroundColor('#EF4444')
          .onClick(() => { this.logs = []; this.configService = null })
      }
      .padding({ left: 12, right: 12 })

      Text(`Current env: ${this.currentEnv}`)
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
