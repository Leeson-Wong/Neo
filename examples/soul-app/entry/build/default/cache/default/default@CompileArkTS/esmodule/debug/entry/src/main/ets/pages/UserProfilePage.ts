if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface UserProfilePage_Params {
    user?: UserProfile | null;
    isFriend?: boolean;
}
import type { UserProfile } from '../data/Models';
import { Avatar } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import router from "@ohos:router";
class UserProfilePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__user = new ObservedPropertyObjectPU(null, this, "user");
        this.__isFriend = new ObservedPropertySimplePU(false, this, "isFriend");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: UserProfilePage_Params) {
        if (params.user !== undefined) {
            this.user = params.user;
        }
        if (params.isFriend !== undefined) {
            this.isFriend = params.isFriend;
        }
    }
    updateStateVars(params: UserProfilePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__user.purgeDependencyOnElmtId(rmElmtId);
        this.__isFriend.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__user.aboutToBeDeleted();
        this.__isFriend.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __user: ObservedPropertyObjectPU<UserProfile | null>;
    get user() {
        return this.__user.get();
    }
    set user(newValue: UserProfile | null) {
        this.__user.set(newValue);
    }
    private __isFriend: ObservedPropertySimplePU<boolean>;
    get isFriend() {
        return this.__isFriend.get();
    }
    set isFriend(newValue: boolean) {
        this.__isFriend.set(newValue);
    }
    aboutToAppear(): void {
        const params = router.getParams() as Map<string, Object>;
        if (params?.get('user')) {
            this.user = params.get('user') as UserProfile;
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
            Text.create('主页');
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('···');
            Text.fontSize(20);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.user) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.layoutWeight(1);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.padding(16);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Profile
                        Column.create();
                        // Profile
                        Column.width('100%');
                        // Profile
                        Column.padding(20);
                        // Profile
                        Column.backgroundColor(Color.White);
                        // Profile
                        Column.borderRadius(16);
                        // Profile
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            if (isInitialRender) {
                                let componentCall = new Avatar(this, { avatar: this.user.nickname, avatarSize: 72, isOnline: this.user.isOnline }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/UserProfilePage.ets", line: 50, col: 15 });
                                ViewPU.create(componentCall);
                                let paramsLambda = () => {
                                    return {
                                        avatar: this.user.nickname,
                                        avatarSize: 72,
                                        isOnline: this.user.isOnline
                                    };
                                };
                                componentCall.paramsGenerator_ = paramsLambda;
                            }
                            else {
                                this.updateStateVarsOfChildByElmtId(elmtId, {
                                    avatar: this.user.nickname, avatarSize: 72, isOnline: this.user.isOnline
                                });
                            }
                        }, { name: "Avatar" });
                    }
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.user.nickname);
                        Text.fontSize(20);
                        Text.fontWeight(FontWeight.Bold);
                        Text.margin({ top: 12 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.user.signature);
                        Text.fontSize(14);
                        Text.fontColor('#636E72');
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.user.age}岁 · ${this.user.location}`);
                        Text.fontSize(13);
                        Text.fontColor('#B2BEC3');
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.Center });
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
                        this.forEachUpdateFunction(elmtId, this.user.tags, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    // Profile
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // Action buttons
                        Row.create();
                        // Action buttons
                        Row.width('100%');
                        // Action buttons
                        Row.margin({ top: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(this.isFriend ? '发消息' : '加好友');
                        Button.backgroundColor('#6C5CE7');
                        Button.fontColor(Color.White);
                        Button.layoutWeight(1);
                        Button.borderRadius(24);
                        Button.height(44);
                        Button.onClick(() => {
                            if (!this.isFriend) {
                                this.isFriend = true;
                            }
                            else {
                                router.pushUrl({ url: 'pages/ChatPage' });
                            }
                        });
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('送礼物');
                        Button.backgroundColor(Color.White);
                        Button.fontColor('#6C5CE7');
                        Button.border({ width: 1, color: '#6C5CE7' });
                        Button.layoutWeight(1);
                        Button.borderRadius(24);
                        Button.height(44);
                        Button.margin({ left: 12 });
                    }, Button);
                    Button.pop();
                    // Action buttons
                    Row.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "UserProfilePage";
    }
}
registerNamedRoute(() => new UserProfilePage(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/UserProfilePage", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/UserProfilePage", integratedHsp: "false", moduleType: "followWithHap" });
