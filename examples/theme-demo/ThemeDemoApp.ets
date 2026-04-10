/**
 * ark-layer 主题切换示例
 *
 * 展示：ThemeManager 亮/暗色切换、自定义主题注册、StateBinder 集成
 */
import { themeManager, StateBinder, ThemeTokens } from 'ark-layer'

@Entry
@Component
struct ThemeDemoPage {
  @State isDark: boolean = false
  @State themeName: string = 'light'
  private unbind: (() => void) | undefined

  aboutToAppear() {
    // 监听主题变化
    this.unbind = StateBinder.bind(themeManager.observe(), this, 'themeName')
    this.isDark = themeManager.isDarkMode()
  }

  aboutToDisappear() {
    this.unbind?.()
  }

  build() {
    Column() {
      // 标题
      Text('Theme Demo')
        .fontSize(28)
        .fontWeight(FontWeight.Bold)
        .fontColor(themeManager.current().colors.primary)
        .margin({ bottom: 30 })

      // 当前主题信息
      Text(`Current: ${this.themeName}`)
        .fontSize(16)
        .fontColor(themeManager.current().colors.onSurface)
        .margin({ bottom: 10 })

      Text(`Dark mode: ${this.isDark}`)
        .fontSize(14)
        .fontColor(themeManager.current().colors.onSurface)
        .margin({ bottom: 30 })

      // 主题切换按钮
      Row() {
        Button('Light')
          .onClick(() => {
            themeManager.setDarkMode(false)
            this.isDark = false
          })
          .backgroundColor(this.isDark ? '#333' : themeManager.current().colors.primary)
          .fontColor('#FFF')
          .layoutWeight(1)

        Blank().width(10)

        Button('Dark')
          .onClick(() => {
            themeManager.setDarkMode(true)
            this.isDark = true
          })
          .backgroundColor(this.isDark ? themeManager.current().colors.primary : '#666')
          .fontColor('#FFF')
          .layoutWeight(1)
      }
      .width('100%')
      .margin({ bottom: 20 })

      // 可用主题列表
      Text('Available themes:')
        .fontSize(14)
        .margin({ bottom: 8 })

      ForEach(themeManager.getAvailableThemes(), (name: string) => {
        Button(name)
          .onClick(() => themeManager.applyTheme(name))
          .margin({ bottom: 5 })
          .width('100%')
      })

      // Design Token 展示
      Blank().height(20)

      Text('Design Tokens:')
        .fontSize(14)
        .fontWeight(FontWeight.Bold)
        .margin({ bottom: 10 })

      Text(`Primary: ${themeManager.current().colors.primary}`)
        .fontSize(12)
      Text(`Body font: ${themeManager.current().typography.body.fontSize}px`)
        .fontSize(12)
      Text(`Spacing md: ${themeManager.current().spacing.md}px`)
        .fontSize(12)
      Text(`Radius md: ${themeManager.current().radius.md}px`)
        .fontSize(12)
    }
    .padding(themeManager.current().spacing.pagePadding)
    .width('100%')
    .height('100%')
    .backgroundColor(themeManager.current().colors.background)
  }
}
