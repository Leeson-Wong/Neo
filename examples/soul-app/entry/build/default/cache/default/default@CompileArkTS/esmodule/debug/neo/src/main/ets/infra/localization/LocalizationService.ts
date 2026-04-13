import { Observable } from "@normalized:N&&&neo/src/main/ets/core/Observable&0.0.1";
/**
 * LocalizationService — 国际化服务
 *
 * 从 rawfile 加载多语言 JSON 文件，支持动态切换语言。
 * 集成 StateBinder 实现 UI 响应式更新。
 *
 * 用法:
 *   const i18n = new LocalizationService(context)
 *   await i18n.load('zh')
 *
 *   i18n.t('home.title')  // '首页'
 *
 *   // 切换语言（自动刷新绑定的 UI）
 *   await i18n.switchLang('en')
 */
export class LocalizationService {
    private context: Context;
    private currentLang: string = 'zh';
    private translations: Map<string, Record<string, Object>> = new Map();
    private langObservable: Observable<string>;
    constructor(context: Context) {
        this.context = context;
        this.langObservable = new Observable<string>('zh');
    }
    /**
     * 加载指定语言的翻译文件
     * 从 rawfile/i18n/{lang}.json 加载
     */
    async load(lang: string): Promise<void> {
        if (this.translations.has(lang)) {
            this.currentLang = lang;
            this.langObservable.setValue(lang);
            return;
        }
        try {
            const resMgr = this.context.resourceManager;
            const content = await resMgr.getRawFileContent(`i18n/${lang}.json`);
            const text = String.fromCharCode(...content);
            const data = JSON.parse(text) as Record<string, Object>;
            this.translations.set(lang, data);
            this.currentLang = lang;
            this.langObservable.setValue(lang);
            console.info(`[LocalizationService] Loaded language: ${lang}`);
        }
        catch (e) {
            console.error(`[LocalizationService] Failed to load language '${lang}':`, e);
            throw new Error(`Failed to load language '${lang}'`);
        }
    }
    /**
     * 获取翻译文本（支持点号路径）
     */
    t(path: string, params?: Record<string, string>): string {
        const data = this.translations.get(this.currentLang);
        if (!data)
            return path;
        const keys = path.split('.');
        let current: Object = data;
        for (const key of keys) {
            if (current === null || current === undefined || typeof current !== 'object') {
                return path;
            }
            const obj = current as Record<string, Object>;
            if (!Object.keys(obj).includes(key))
                return path;
            current = obj[key];
        }
        let result = String(current);
        // 参数替换: t('hello', { name: 'World' }) → "Hello, World!"
        if (params) {
            const paramKeys = Object.keys(params);
            for (const key of paramKeys) {
                result = result.replace(`{${key}}`, params[key]);
            }
        }
        return result;
    }
    /**
     * 切换语言（触发 StateBinder 通知）
     */
    async switchLang(lang: string): Promise<void> {
        await this.load(lang);
    }
    /**
     * 获取当前语言
     */
    getCurrentLang(): string {
        return this.currentLang;
    }
    /**
     * 获取语言变化观察者（配合 StateBinder 使用）
     */
    observe(): Observable<string> {
        return this.langObservable;
    }
    /**
     * 获取已加载的语言列表
     */
    getAvailableLanguages(): string[] {
        return Array.from(this.translations.keys());
    }
}
