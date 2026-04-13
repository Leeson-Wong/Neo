// ========== SettingsPage — 设置页 ==========
import { serviceManager } from 'neo'
import { AuthService } from '../services/business/AuthService'
import { ThemeService } from '../services/feature/ThemeService'
import { LocalizationService } from '../services/feature/LocalizationService'
import { LifecycleService } from '../services/infra/LifecycleService'
import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'

@Entry
@Component
struct SettingsPage {
  @State themeValue: string = 'auto'
  @State langValue: string = 'zh-CN'
  @State isOnline: boolean = true

  aboutToAppear(): void {
    const themeSvc = serviceManager.get<ThemeService>('ThemeService')
    if (themeSvc) {
      this.themeValue = themeSvc.getTheme()
    }
    const locSvc = serviceManager.get<LocalizationService>('LocalizationService')
    if (locSvc) {
      this.langValue = locSvc.getLanguage()
    }
    const lcSvc = serviceManager.get<LifecycleService>('LifecycleService')
    if (lcSvc) {
      this.isOnline = lcSvc.isForeground()
    }
  }

  build() {
    Column() {
      // Header
      Row() {
        Text('<')
          .fontSize(20)
          .fontColor('#6C5CE7')
          .onClick(() => router.back())
          .padding({ right: 12 })
        Text('设置')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor(Color.White)
      .alignItems(VerticalAlign.Center)

      Scroll() {
        Column() {
          // Theme
          Column() {
            Text('主题设置')
              .fontSize(14)
              .fontColor('#B2BEC3')
              .margin({ bottom: 8 })

            Row() {
              ForEach(['light', 'dark', 'auto'] as string[], (theme: string) => {
                Text(theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统')
                  .fontSize(13)
                  .fontColor(this.themeValue === theme ? '#6C5CE7' : '#636E72')
                  .backgroundColor(this.themeValue === theme ? '#F0EDFF' : '#F0F0F0')
                  .borderRadius(16)
                  .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                  .margin({ right: 8 })
                  .onClick(() => {
                    this.themeValue = theme
                    serviceManager.get<ThemeService>('ThemeService')?.setTheme(theme)
                  })
              })
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(Color.White)
          .borderRadius(12)
          .margin({ top: 12 })

          // Language
          Column() {
            Text('语言设置')
              .fontSize(14)
              .fontColor('#B2BEC3')
              .margin({ bottom: 8 })

            Row() {
              ForEach(['zh-CN', 'en-US'] as string[], (lang: string) => {
                Text(lang === 'zh-CN' ? '中文' : 'English')
                  .fontSize(13)
                  .fontColor(this.langValue === lang ? '#6C5CE7' : '#636E72')
                  .backgroundColor(this.langValue === lang ? '#F0EDFF' : '#F0F0F0')
                  .borderRadius(16)
                  .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                  .margin({ right: 8 })
                  .onClick(() => {
                    this.langValue = lang
                    serviceManager.get<LocalizationService>('LocalizationService')?.setLanguage(lang)
                  })
              })
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(Color.White)
          .borderRadius(12)
          .margin({ top: 12 })

          // Other settings
          Column() {
            this.SettingItem('通知管理', true)
            this.SettingItem('隐私设置', true)
            this.SettingItem('账号安全', true)
            this.SettingItem('关于 Soul', true)
          }
          .width('100%')
          .backgroundColor(Color.White)
          .borderRadius(12)
          .margin({ top: 12 })
          .padding({ top: 4, bottom: 4 })

          // Logout
          Button('退出登录')
            .width('100%')
            .height(48)
            .backgroundColor('#FF6B6B')
            .fontColor(Color.White)
            .borderRadius(12)
            .margin({ top: 24 })
            .onClick(async () => {
              const authSvc = serviceManager.get<AuthService>('AuthService')
              if (authSvc) {
                await authSvc.logout()
                promptAction.showToast({ message: '已退出登录' })
                router.replaceUrl({ url: 'pages/Index' })
              }
            })
        }
        .padding({ left: 16, right: 16 })
      }
      .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }

  @Builder
  SettingItem(title: string, showArrow: boolean) {
    Row() {
      Text(title)
        .fontSize(15)
        .fontColor('#2D3436')
      Blank()
      if (showArrow) {
        Text('>')
          .fontSize(14)
          .fontColor('#B2BEC3')
      }
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 14, bottom: 14 })
  }
}
