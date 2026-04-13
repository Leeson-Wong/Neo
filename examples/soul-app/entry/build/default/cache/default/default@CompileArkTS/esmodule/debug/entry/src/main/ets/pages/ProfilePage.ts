if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ProfilePage_Params {
    nickname?: string;
    signature?: string;
    age?: number;
    tags?: string[];
    balance?: number;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { UserService } from '../services/business/UserService';
import type { GiftService } from '../services/business/GiftService';
import { Avatar } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import router from "@ohos:router";
export class ProfilePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__nickname = new ObservedPropertySimplePU('', this, "nickname");
        this.__signature = new ObservedPropertySimplePU('', this, "signature");
        this.__age = new ObservedPropertySimplePU(0, this, "age");
        this.__tags = new ObservedPropertyObjectPU([], this, "tags");
        this.__balance = new ObservedPropertySimplePU(0, this, "balance");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ProfilePage_Params) {
        if (params.nickname !== undefined) {
            this.nickname = params.nickname;
        }
        if (params.signature !== undefined) {
            this.signature = params.signature;
        }
        if (params.age !== undefined) {
            this.age = params.age;
        }
        if (params.tags !== undefined) {
            this.tags = params.tags;
        }
        if (params.balance !== undefined) {
            this.balance = params.balance;
        }
    }
    updateStateVars(params: ProfilePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__signature.purgeDependencyOnElmtId(rmElmtId);
        this.__age.purgeDependencyOnElmtId(rmElmtId);
        this.__tags.purgeDependencyOnElmtId(rmElmtId);
        this.__balance.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__nickname.aboutToBeDeleted();
        this.__signature.aboutToBeDeleted();
        this.__age.aboutToBeDeleted();
        this.__tags.aboutToBeDeleted();
        this.__balance.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __nickname: ObservedPropertySimplePU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
    }
    private __signature: ObservedPropertySimplePU<string>;
    get signature() {
        return this.__signature.get();
    }
    set signature(newValue: string) {
        this.__signature.set(newValue);
    }
    private __age: ObservedPropertySimplePU<number>;
    get age() {
        return this.__age.get();
    }
    set age(newValue: number) {
        this.__age.set(newValue);
    }
    private __tags: ObservedPropertyObjectPU<string[]>;
    get tags() {
        return this.__tags.get();
    }
    set tags(newValue: string[]) {
        this.__tags.set(newValue);
    }
    private __balance: ObservedPropertySimplePU<number>;
    get balance() {
        return this.__balance.get();
    }
    set balance(newValue: number) {
        this.__balance.set(newValue);
    }
    async aboutToAppear(): Promise<void> {
        const userSvc = serviceManager.get<UserService>('UserService');
        if (userSvc) {
            const profile = await userSvc.getProfile();
            if (profile) {
                this.nickname = profile.nickname;
                this.signature = profile.signature;
                this.age = profile.age;
                this.tags = profile.tags;
            }
        }
        const giftSvc = serviceManager.get<GiftService>('GiftService');
        if (giftSvc) {
            this.balance = giftSvc.getBalance();
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.width('100%');
            Scroll.height('100%');
            Scroll.backgroundColor('#F8F9FA');
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Header
            Row.create();
            // Header
            Row.width('100%');
            // Header
            Row.padding({ left: 16, right: 16, top: 16, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我的');
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Profile card
            Column.create();
            // Profile card
            Column.width('100%');
            // Profile card
            Column.padding(20);
            // Profile card
            Column.backgroundColor(Color.White);
            // Profile card
            Column.borderRadius(16);
            // Profile card
            Column.margin({ top: 8, left: 16, right: 16 });
            // Profile card
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new Avatar(this, { avatar: this.nickname, avatarSize: 72, isOnline: true }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/ProfilePage.ets", line: 49, col: 11 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            avatar: this.nickname,
                            avatarSize: 72,
                            isOnline: true
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        avatar: this.nickname, avatarSize: 72, isOnline: true
                    });
                }
            }, { name: "Avatar" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.nickname);
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.signature);
            Text.fontSize(14);
            Text.fontColor('#636E72');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.age}岁`);
            Text.fontSize(13);
            Text.fontColor('#B2BEC3');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Tags
            Flex.create({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.Center });
            // Tags
            Flex.margin({ top: 12 });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tag = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(`# ${tag}`);
                    Text.fontSize(12);
                    Text.fontColor('#6C5CE7');
                    Text.backgroundColor('#F0EDFF');
                    Text.borderRadius(12);
                    Text.padding({ left: 8, right: 8, top: 4, bottom: 4 });
                    Text.margin({ left: 4, right: 4, top: 4 });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tags, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        // Tags
        Flex.pop();
        // Profile card
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Balance card
            Row.create();
            // Balance card
            Row.width('100%');
            // Balance card
            Row.padding(16);
            // Balance card
            Row.backgroundColor(Color.White);
            // Balance card
            Row.borderRadius(12);
            // Balance card
            Row.margin({ top: 12, left: 16, right: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('钱包余额');
            Text.fontSize(13);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.balance}`);
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#6C5CE7');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('充值');
            Text.fontSize(14);
            Text.fontColor('#6C5CE7');
            Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
            Text.borderRadius(20);
            Text.border({ width: 1, color: '#6C5CE7' });
        }, Text);
        Text.pop();
        // Balance card
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Menu items
            Column.create();
            // Menu items
            Column.width('100%');
            // Menu items
            Column.backgroundColor(Color.White);
            // Menu items
            Column.borderRadius(12);
            // Menu items
            Column.margin({ top: 12, left: 16, right: 16 });
            // Menu items
            Column.padding({ top: 4, bottom: 4 });
        }, Column);
        this.MenuItem.bind(this)('编辑资料', () => { });
        this.MenuItem.bind(this)('我的收藏', () => { });
        this.MenuItem.bind(this)('钱包', () => { });
        this.MenuItem.bind(this)('通知设置', () => { });
        this.MenuItem.bind(this)('设置', () => {
            router.pushUrl({ url: 'pages/SettingsPage' });
        });
        // Menu items
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    MenuItem(title: string, action: () => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
            Row.onClick(action);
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
            Text.create('>');
            Text.fontSize(14);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
