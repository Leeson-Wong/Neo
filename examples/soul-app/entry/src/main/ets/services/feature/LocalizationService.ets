// ========== LocalizationService — FEATURE_PHASE ==========
import { Service, Observable } from 'neo'

export class LocalizationService extends Service {
  override tag = 'LocalizationService'
  private langObs = new Observable<string>('zh-CN')

  private translations: Record<string, Record<string, string>> = {
    'zh-CN': {
      'tab.explore': '探索', 'tab.chat': '消息', 'tab.match': '匹配', 'tab.me': '我的',
      'search.placeholder': '搜索用户、动态...', 'moment.publish': '发布动态',
      'settings.title': '设置', 'profile.edit': '编辑资料',
    },
    'en-US': {
      'tab.explore': 'Explore', 'tab.chat': 'Chat', 'tab.match': 'Match', 'tab.me': 'Me',
      'search.placeholder': 'Search users, moments...', 'moment.publish': 'Post',
      'settings.title': 'Settings', 'profile.edit': 'Edit Profile',
    },
  }

  override init(): void {}

  async load(): Promise<boolean> {
    this.langObs.setValue('zh-CN')
    return true
  }

  t(key: string): string {
    const lang = this.langObs.getValue()
    return this.translations[lang]?.[key] ?? key
  }

  setLanguage(lang: string): void {
    this.langObs.setValue(lang)
  }

  getLanguage(): string {
    return this.langObs.getValue()
  }

  getLanguageObservable(): Observable<string> {
    return this.langObs
  }
}
