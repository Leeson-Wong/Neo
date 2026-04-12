import { serviceManager, Observable } from 'neo'

@Component
export struct SettingsPage {
  @State isDark: boolean = false
  @State currentLang: string = 'en'
  @State currentEnv: string = 'dev'
  @State circuitState: string = 'CLOSED'

  aboutToAppear() {
    const themeSvc = serviceManager.get<{ isDarkMode(): boolean }>('ThemeService')
    if (themeSvc) {
      this.isDark = themeSvc.isDarkMode()
    }

    const i18nSvc = serviceManager.get<{ getCurrentLang(): string }>('I18nService')
    if (i18nSvc) {
      this.currentLang = i18nSvc.getCurrentLang()
    }

    const appInitSvc = serviceManager.get<{ getEnv(): string }>('AppInitService')
    if (appInitSvc) {
      this.currentEnv = appInitSvc.getEnv()
    }

    const syncSvc = serviceManager.get<{
      getCircuitState(): Object
      resetCircuit(): void
    }>('SyncService')
    if (syncSvc) {
      this.circuitState = String(syncSvc.getCircuitState())
    }
  }

  build() {
    Scroll() {
      Column({ space: 16 }) {
        Text('Settings')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .padding({ top: 16, bottom: 8 })

        // Theme toggle
        this.SettingRow('Dark Mode', () => {
          const themeSvc = serviceManager.get<{ toggleTheme(): void }>('ThemeService')
          themeSvc?.toggleTheme()
          this.isDark = !this.isDark
        })

        // Language selector
        this.SettingRow('Language', () => {
          const newLang = this.currentLang === 'en' ? 'zh' : 'en'
          const i18nSvc = serviceManager.get<{ switchLang(l: string): Promise<void> }>('I18nService')
          i18nSvc?.switchLang(newLang)
          this.currentLang = newLang
        })

        // Environment selector
        Column() {
          Text('Environment')
            .fontSize(14)
            .fontColor('#6B7280')
          Row({ space: 8 }) {
            ForEach(['dev', 'staging', 'prod'], (env: string) => {
              Button(env)
                .fontSize(12)
                .backgroundColor(this.currentEnv === env ? '#3B82F6' : '#E5E7EB')
                .fontColor(this.currentEnv === env ? '#FFFFFF' : '#374151')
                .borderRadius(12)
                .padding({ left: 12, right: 12, top: 4, bottom: 4 })
                .onClick(async () => {
                  const appInitSvc = serviceManager.get<{ switchEnvironment(e: string): Promise<void> }>('AppInitService')
                  await appInitSvc?.switchEnvironment(env)
                  this.currentEnv = env
                })
            })
          }
        }
        .width('100%')
        .padding(16)
        .borderRadius(12)
        .backgroundColor('#FFFFFF')

        // Sync circuit breaker status
        Column() {
          Text('Sync Circuit Breaker')
            .fontSize(14)
            .fontColor('#6B7280')
          Text(`State: ${this.circuitState}`)
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
          Button('Reset Circuit')
            .fontSize(12)
            .backgroundColor('#F59E0B')
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .margin({ top: 8 })
            .onClick(() => {
              const syncSvc = serviceManager.get<{ resetCircuit(): void }>('SyncService')
              syncSvc?.resetCircuit()
              this.circuitState = 'CLOSED'
            })
        }
        .width('100%')
        .padding(16)
        .borderRadius(12)
        .backgroundColor('#FFFFFF')
        .alignItems(HorizontalAlign.Start)

        // App info
        Column() {
          Text('TaskFlow v0.0.1')
            .fontSize(14)
            .fontColor('#9CA3AF')
          Text('Built with Neo DI Framework')
            .fontSize(12)
            .fontColor('#9CA3AF')
        }
        .width('100%')
        .alignItems(HorizontalAlign.Center)
        .padding(16)
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  SettingRow(label: string, action: () => void) {
    Row() {
      Text(label)
        .fontSize(16)
        .layoutWeight(1)
      Toggle({ type: ToggleType.Switch, isOn: label === 'Dark Mode' ? this.isDark : this.currentLang === 'zh' })
        .onChange(action)
    }
    .width('100%')
    .padding(16)
    .borderRadius(12)
    .backgroundColor('#FFFFFF')
  }
}
