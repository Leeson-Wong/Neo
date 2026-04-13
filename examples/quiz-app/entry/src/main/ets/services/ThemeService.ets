/**
 * ThemeService — 包装 ThemeManager，持久化主题偏好
 * GLOBAL_PHASE 服务
 */
import { Service, Observable, themeManager, PreferenceRepository, LogService } from 'neo'

export class ThemeService extends Service {
  private log = new LogService('ThemeService')
  private prefs: PreferenceRepository<boolean> | undefined

  /** 主题名 Observable，供 UI 绑定 */
  private themeNameObs = new Observable<string>('light')

  getThemeNameObservable(): Observable<string> {
    return this.themeNameObs
  }

  init() {
    this.log.info('ThemeService initialized')
  }

  async load(): Promise<boolean> {
    if (this.context) {
      this.prefs = new PreferenceRepository<boolean>('theme_prefs', this.context)
      const darkMode = await this.prefs.findById('darkMode')
      if (darkMode !== undefined && darkMode) {
        themeManager.setDarkMode(true)
        this.themeNameObs.setValue('dark')
      } else {
        this.themeNameObs.setValue('light')
      }
    }
    return true
  }

  /** 切换暗色模式 */
  async toggleDarkMode(): Promise<void> {
    const newDark = !themeManager.isDarkMode()
    themeManager.setDarkMode(newDark)
    this.themeNameObs.setValue(newDark ? 'dark' : 'light')
    if (this.prefs) {
      await this.prefs.save('darkMode', newDark)
    }
  }

  /** 是否暗色模式 */
  isDarkMode(): boolean {
    return themeManager.isDarkMode()
  }
}
