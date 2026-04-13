if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SettingsPage_Params {
    themeValue?: string;
    langValue?: string;
    isOnline?: boolean;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { AuthService } from '../services/business/AuthService';
import type { ThemeService } from '../services/feature/ThemeService';
import type { LocalizationService } from '../services/feature/LocalizationService';
import type { LifecycleService } from '../services/infra/LifecycleService';
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
class SettingsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__themeValue = new ObservedPropertySimplePU('auto', this, "themeValue");
        this.__langValue = new ObservedPropertySimplePU('zh-CN', this, "langValue");
        this.__isOnline = new ObservedPropertySimplePU(true, this, "isOnline");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SettingsPage_Params) {
        if (params.themeValue !== undefined) {
            this.themeValue = params.themeValue;
        }
        if (params.langValue !== undefined) {
            this.langValue = params.langValue;
        }
        if (params.isOnline !== undefined) {
            this.isOnline = params.isOnline;
        }
    }
    updateStateVars(params: SettingsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__themeValue.purgeDependencyOnElmtId(rmElmtId);
        this.__langValue.purgeDependencyOnElmtId(rmElmtId);
        this.__isOnline.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__themeValue.aboutToBeDeleted();
        this.__langValue.aboutToBeDeleted();
        this.__isOnline.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __themeValue: ObservedPropertySimplePU<string>;
    get themeValue() {
        return this.__themeValue.get();
    }
    set themeValue(newValue: string) {
        this.__themeValue.set(newValue);
    }
    private __langValue: ObservedPropertySimplePU<string>;
    get langValue() {
        return this.__langValue.get();
    }
    set langValue(newValue: string) {
        this.__langValue.set(newValue);
    }
    private __isOnline: ObservedPropertySimplePU<boolean>;
    get isOnline() {
        return this.__isOnline.get();
    }
    set isOnline(newValue: boolean) {
        this.__isOnline.set(newValue);
    }
    aboutToAppear(): void {
        const themeSvc = serviceManager.get<ThemeService>('ThemeService');
        if (themeSvc) {
            this.themeValue = themeSvc.getTheme();
        }
        const locSvc = serviceManager.get<LocalizationService>('LocalizationService');
        if (locSvc) {
            this.langValue = locSvc.getLanguage();
        }
        const lcSvc = serviceManager.get<LifecycleService>('LifecycleService');
        if (lcSvc) {
            this.isOnline = lcSvc.isForeground();
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F8F9FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Header
            Row.create();
            // Header
            Row.width('100%');
            // Header
            Row.height(56);
            // Header
            Row.padding({ left: 16, right: 16 });
            // Header
            Row.backgroundColor(Color.White);
            // Header
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('<');
            Text.fontSize(20);
            Text.fontColor('#6C5CE7');
            Text.onClick(() => router.back());
            Text.padding({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('设置');
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.layoutWeight(1);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.padding({ left: 16, right: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Theme
            Column.create();
            // Theme
            Column.width('100%');
            // Theme
            Column.padding(16);
            // Theme
            Column.backgroundColor(Color.White);
            // Theme
            Column.borderRadius(12);
            // Theme
            Column.margin({ top: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('主题设置');
            Text.fontSize(14);
            Text.fontColor('#B2BEC3');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const theme = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '跟随系统');
                    Text.fontSize(13);
                    Text.fontColor(this.themeValue === theme ? '#6C5CE7' : '#636E72');
                    Text.backgroundColor(this.themeValue === theme ? '#F0EDFF' : '#F0F0F0');
                    Text.borderRadius(16);
                    Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                    Text.margin({ right: 8 });
                    Text.onClick(() => {
                        this.themeValue = theme;
                        serviceManager.get<ThemeService>('ThemeService')?.setTheme(theme);
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, ['light', 'dark', 'auto'] as string[], forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        // Theme
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Language
            Column.create();
            // Language
            Column.width('100%');
            // Language
            Column.padding(16);
            // Language
            Column.backgroundColor(Color.White);
            // Language
            Column.borderRadius(12);
            // Language
            Column.margin({ top: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('语言设置');
            Text.fontSize(14);
            Text.fontColor('#B2BEC3');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const lang = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(lang === 'zh-CN' ? '中文' : 'English');
                    Text.fontSize(13);
                    Text.fontColor(this.langValue === lang ? '#6C5CE7' : '#636E72');
                    Text.backgroundColor(this.langValue === lang ? '#F0EDFF' : '#F0F0F0');
                    Text.borderRadius(16);
                    Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                    Text.margin({ right: 8 });
                    Text.onClick(() => {
                        this.langValue = lang;
                        serviceManager.get<LocalizationService>('LocalizationService')?.setLanguage(lang);
                    });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, ['zh-CN', 'en-US'] as string[], forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        // Language
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Other settings
            Column.create();
            // Other settings
            Column.width('100%');
            // Other settings
            Column.backgroundColor(Color.White);
            // Other settings
            Column.borderRadius(12);
            // Other settings
            Column.margin({ top: 12 });
            // Other settings
            Column.padding({ top: 4, bottom: 4 });
        }, Column);
        this.SettingItem.bind(this)('通知管理', true);
        this.SettingItem.bind(this)('隐私设置', true);
        this.SettingItem.bind(this)('账号安全', true);
        this.SettingItem.bind(this)('关于 Soul', true);
        // Other settings
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Logout
            Button.createWithLabel('退出登录');
            // Logout
            Button.width('100%');
            // Logout
            Button.height(48);
            // Logout
            Button.backgroundColor('#FF6B6B');
            // Logout
            Button.fontColor(Color.White);
            // Logout
            Button.borderRadius(12);
            // Logout
            Button.margin({ top: 24 });
            // Logout
            Button.onClick(async () => {
                const authSvc = serviceManager.get<AuthService>('AuthService');
                if (authSvc) {
                    await authSvc.logout();
                    promptAction.showToast({ message: '已退出登录' });
                    router.replaceUrl({ url: 'pages/Index' });
                }
            });
        }, Button);
        // Logout
        Button.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    SettingItem(title: string, showArrow: boolean, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(title);
            Text.fontSize(15);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (showArrow) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('>');
                        Text.fontSize(14);
                        Text.fontColor('#B2BEC3');
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "SettingsPage";
    }
}
registerNamedRoute(() => new SettingsPage(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/SettingsPage", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/SettingsPage", integratedHsp: "false", moduleType: "followWithHap" });
