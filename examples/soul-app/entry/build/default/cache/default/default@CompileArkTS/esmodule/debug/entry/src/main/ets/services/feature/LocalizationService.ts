import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
export class LocalizationService extends Service {
    override tag = 'LocalizationService';
    constructor() { super([]); }
    private langObs = new Observable<string>('zh-CN');
    private translations = new Map<string, Map<string, string>>();
    override init(): void {
        // Init translations
        const zhMap = new Map<string, string>();
        zhMap.set('tab.explore', '探索');
        zhMap.set('tab.chat', '消息');
        zhMap.set('tab.match', '匹配');
        zhMap.set('tab.me', '我的');
        zhMap.set('search.placeholder', '搜索用户、动态...');
        zhMap.set('moment.publish', '发布动态');
        zhMap.set('settings.title', '设置');
        zhMap.set('profile.edit', '编辑资料');
        this.translations.set('zh-CN', zhMap);
        const enMap = new Map<string, string>();
        enMap.set('tab.explore', 'Explore');
        enMap.set('tab.chat', 'Chat');
        enMap.set('tab.match', 'Match');
        enMap.set('tab.me', 'Me');
        enMap.set('search.placeholder', 'Search users, moments...');
        enMap.set('moment.publish', 'Post');
        enMap.set('settings.title', 'Settings');
        enMap.set('profile.edit', 'Edit Profile');
        this.translations.set('en-US', enMap);
    }
    async load(): Promise<boolean> {
        this.langObs.setValue('zh-CN');
        return true;
    }
    t(key: string): string {
        const lang = this.langObs.getValue();
        const langMap = this.translations.get(lang);
        if (langMap) {
            const val = langMap.get(key);
            if (val !== undefined) {
                return val;
            }
        }
        return key;
    }
    setLanguage(lang: string): void {
        this.langObs.setValue(lang);
    }
    getLanguage(): string {
        return this.langObs.getValue();
    }
    getLanguageObservable(): Observable<string> {
        return this.langObs;
    }
}
