import { serviceManager } from 'neo'

@Component
export struct SettingsPage {
  @State isDark: boolean = false
  @State currentEnv: string = 'dev'

  aboutToAppear() {
    const themeSvc = serviceManager.get<{ isDarkMode(): boolean }>('ThemeService')
    if (themeSvc) {
      this.isDark = themeSvc.isDarkMode()
    }

    const appInitSvc = serviceManager.get<{ getEnv(): string }>('AppInitService')
    if (appInitSvc) {
      this.currentEnv = appInitSvc.getEnv()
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
        Row() {
          Text('Dark Mode')
            .fontSize(16)
            .layoutWeight(1)
          Toggle({ type: ToggleType.Switch, isOn: this.isDark })
            .onChange(() => {
              const themeSvc = serviceManager.get<{ toggleTheme(): void }>('ThemeService')
              themeSvc?.toggleTheme()
              this.isDark = !this.isDark
            })
        }
        .width('100%')
        .padding(16)
        .borderRadius(12)
        .backgroundColor('#FFFFFF')

        // Environment selector
        Column() {
          Text('Environment')
            .fontSize(14)
            .fontColor('#6B7280')
          Row({ space: 8 }) {
            ForEach(['dev'], (env: string) => {
              Button(env)
                .fontSize(12)
                .backgroundColor('#3B82F6')
                .fontColor('#FFFFFF')
                .borderRadius(12)
                .padding({ left: 12, right: 12, top: 4, bottom: 4 })
            })
          }
        }
        .width('100%')
        .padding(16)
        .borderRadius(12)
        .backgroundColor('#FFFFFF')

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
}
