import {
  ThemeManager, themeManager, ThemeTokens,
  defaultLightTheme, defaultDarkTheme
} from 'neo'

@Component
export struct ThemePage {
  @State logs: string[] = []
  @State currentTheme: string = 'light'

  private addLog(msg: string): void {
    this.logs = [...this.logs, msg]
  }

  build() {
    Column() {
      Text('Theme: ThemeManager + ThemeTokens')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .padding(12)

      Text(`Current: ${this.currentTheme}`)
        .fontSize(14)
        .padding({ left: 12, top: 4, bottom: 8 })

      Flex({ wrap: FlexWrap.Wrap, space: { main: LengthMetrics.vp(8), cross: LengthMetrics.vp(8) } }) {
        Button('Register themes')
          .fontSize(12)
          .onClick(() => {
            themeManager.registerTheme('light', defaultLightTheme)
            themeManager.registerTheme('dark', defaultDarkTheme)
            this.addLog('Registered light + dark themes')
          })

        Button('Apply light')
          .fontSize(12)
          .onClick(() => {
            themeManager.applyTheme('light')
            this.currentTheme = 'light'
            this.addLog('Applied light theme')
          })

        Button('Apply dark')
          .fontSize(12)
          .onClick(() => {
            themeManager.applyTheme('dark')
            this.currentTheme = 'dark'
            this.addLog('Applied dark theme')
          })

        Button('Toggle dark mode')
          .fontSize(12)
          .onClick(() => {
            const newDark = !themeManager.isDarkMode()
            themeManager.setDarkMode(newDark)
            this.currentTheme = newDark ? 'dark' : 'light'
            this.addLog(`Dark mode: ${newDark}`)
          })

        Button('Read tokens')
          .fontSize(12)
          .onClick(() => {
            const tokens = themeManager.getTokens()
            if (tokens) {
              this.addLog(`Tokens loaded, colors: primary=${tokens.colors?.primary ?? 'N/A'}`)
            } else {
              this.addLog('No active tokens — register themes first')
            }
          })

        Button('Available themes')
          .fontSize(12)
          .onClick(() => {
            const names = themeManager.getAvailableThemes()
            this.addLog(`Available: [${names.join(', ')}]`)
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
