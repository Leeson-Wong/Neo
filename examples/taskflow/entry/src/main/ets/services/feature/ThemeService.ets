import {
  Service, ThemeManager, themeManager,
  defaultLightTheme, defaultDarkTheme, StorageService, LogService
} from 'neo'

export class ThemeService extends Service {
  override tag = 'ThemeService'
  private log = new LogService('ThemeService')
  private storageService: StorageService | null = null

  init(): void {
    this.log.info('ThemeService initialized')
  }

  override async load(): Promise<boolean> {
    if (!this.context) return false

    // Register built-in themes
    themeManager.registerTheme('light', defaultLightTheme)
    themeManager.registerTheme('dark', defaultDarkTheme)

    // Load user preference via StorageService
    this.storageService = new StorageService('theme_prefs', this.context)
    await this.storageService.init()

    const savedTheme = await this.storageService.getString('theme', 'light')
    themeManager.applyTheme(savedTheme)

    this.log.info(`Theme loaded: ${savedTheme}`)
    return true
  }

  isDarkMode(): boolean {
    return themeManager.isDarkMode()
  }

  toggleTheme(): void {
    const newDark = !themeManager.isDarkMode()
    themeManager.setDarkMode(newDark)
    this.storageService?.set('theme', newDark ? 'dark' : 'light')
    this.log.info(`Theme switched to: ${newDark ? 'dark' : 'light'}`)
  }

  getCurrentThemeName(): string {
    return themeManager.getThemeName()
  }

  getAvailableThemes(): string[] {
    return themeManager.getAvailableThemes()
  }
}
