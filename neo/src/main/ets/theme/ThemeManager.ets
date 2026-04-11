import { ThemeTokens, defaultLightTheme, defaultDarkTheme } from "./Theme"
import { StateBinder } from "../core/StateBinder"

/**
 * ThemeManager — 主题切换 + 暗色模式 + 多设备适配
 *
 * 用法:
 *   // 获取当前主题
 *   const theme = themeManager.current()
 *
 *   // 切换暗色模式
 *   themeManager.setDarkMode(true)
 *
 *   // 监听主题变化（结合 StateBinder 使用）
 *   themeManager.observe().onChange((tokens) => {
 *     // 重新渲染 UI
 *   })
 *
 *   // 注册自定义主题
 *   themeManager.registerTheme('brand', customThemeTokens)
 *   themeManager.applyTheme('brand')
 */
export class ThemeManager {
  private themes: Map<string, ThemeTokens> = new Map()
  private currentThemeName: string = 'light'
  private darkMode: boolean = false
  private themeObservable: InstanceType<typeof StateBinder.Observable>

  constructor() {
    // 注册内置主题
    this.themes.set('light', defaultLightTheme)
    this.themes.set('dark', defaultDarkTheme)

    // 主题变化可观察
    this.themeObservable = new StateBinder.Observable<ThemeTokens>(defaultLightTheme)
  }

  /**
   * 获取当前主题 Token
   */
  current(): ThemeTokens {
    return this.themeObservable.getValue() as ThemeTokens
  }

  /**
   * 获取当前主题名称
   */
  currentThemeName(): string {
    return this.currentThemeName
  }

  /**
   * 是否暗色模式
   */
  isDarkMode(): boolean {
    return this.darkMode
  }

  /**
   * 切换暗色模式
   */
  setDarkMode(dark: boolean): void {
    this.darkMode = dark
    const themeName = dark ? 'dark' : 'light'
    this.currentThemeName = themeName
    const tokens = this.themes.get(themeName) ?? defaultLightTheme
    this.themeObservable.setValue(tokens)
  }

  /**
   * 注册自定义主题
   */
  registerTheme(name: string, tokens: ThemeTokens): void {
    this.themes.set(name, tokens)
  }

  /**
   * 应用指定主题
   */
  applyTheme(name: string): void {
    const tokens = this.themes.get(name)
    if (!tokens) {
      console.warn(`[ThemeManager] Theme '${name}' not found`)
      return
    }
    this.currentThemeName = name
    this.darkMode = name === 'dark'
    this.themeObservable.setValue(tokens)
  }

  /**
   * 获取主题变化观察者（配合 StateBinder 使用）
   */
  observe(): InstanceType<typeof StateBinder.Observable> {
    return this.themeObservable
  }

  /**
   * 获取所有已注册的主题名称
   */
  getAvailableThemes(): string[] {
    return Array.from(this.themes.keys())
  }
}

/** 全局单例 */
export const themeManager = new ThemeManager()
