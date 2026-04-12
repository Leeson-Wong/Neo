import { Service, LocalizationService, Observable, LogService } from 'neo'

export class I18nService extends Service {
  override tag = 'I18nService'
  private log = new LogService('I18nService')
  private localizationService: LocalizationService | null = null
  private langObs: Observable<string> = new Observable<string>('en')

  init(): void {
    this.log.info('I18nService initialized')
  }

  override async load(): Promise<boolean> {
    if (!this.context) return false

    this.localizationService = new LocalizationService(this.context)

    // Load default language
    await this.localizationService.load('en')
    this.langObs.setValue('en')

    this.log.info('I18nService loaded')
    return true
  }

  t(path: string, params?: Record<string, string>): string {
    return this.localizationService?.t(path, params) ?? path
  }

  async switchLang(lang: string): Promise<void> {
    if (!this.localizationService) return
    await this.localizationService.switchLang(lang)
    this.langObs.setValue(lang)
    this.log.info(`Language switched to: ${lang}`)
  }

  getCurrentLang(): string {
    return this.localizationService?.getCurrentLang() ?? 'en'
  }

  getLangObservable(): Observable<string> {
    return this.langObs
  }

  getAvailableLanguages(): string[] {
    return this.localizationService?.getAvailableLanguages() ?? ['en']
  }
}
