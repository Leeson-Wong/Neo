// ========== ThemeService — FEATURE_PHASE ==========
import { Service, Observable } from 'neo'

export class ThemeService extends Service {
  override tag = 'ThemeService'
  constructor() { super([]) }
  private themeObs = new Observable<string>('auto')

  override init(): void {}

  async load(): Promise<boolean> {
    this.themeObs.setValue('auto')
    return true
  }

  getTheme(): string {
    return this.themeObs.getValue()
  }

  setTheme(theme: string): void {
    this.themeObs.setValue(theme)
  }

  getThemeObservable(): Observable<string> {
    return this.themeObs
  }
}
