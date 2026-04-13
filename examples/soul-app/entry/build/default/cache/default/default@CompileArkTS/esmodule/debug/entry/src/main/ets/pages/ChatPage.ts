if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChatPage_Params {
    messages?: ChatMessage[];
    inputText?: string;
    targetName?: string;
    conversationId?: string;
    imSvc?: IMService;
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { IMService } from '../services/business/IMService';
import type { ChatMessage, UserProfile } from '../data/Models';
import router from "@ohos:router";
class ChatPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__messages = new ObservedPropertyObjectPU([], this, "messages");
        this.__inputText = new ObservedPropertySimplePU('', this, "inputText");
        this.__targetName = new ObservedPropertySimplePU('', this, "targetName");
        this.conversationId = '';
        this.imSvc = undefined;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChatPage_Params) {
        if (params.messages !== undefined) {
            this.messages = params.messages;
        }
        if (params.inputText !== undefined) {
            this.inputText = params.inputText;
        }
        if (params.targetName !== undefined) {
            this.targetName = params.targetName;
        }
        if (params.conversationId !== undefined) {
            this.conversationId = params.conversationId;
        }
        if (params.imSvc !== undefined) {
            this.imSvc = params.imSvc;
        }
    }
    updateStateVars(params: ChatPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__messages.purgeDependencyOnElmtId(rmElmtId);
        this.__inputText.purgeDependencyOnElmtId(rmElmtId);
        this.__targetName.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__messages.aboutToBeDeleted();
        this.__inputText.aboutToBeDeleted();
        this.__targetName.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __messages: ObservedPropertyObjectPU<ChatMessage[]>;
    get messages() {
        return this.__messages.get();
    }
    set messages(newValue: ChatMessage[]) {
        this.__messages.set(newValue);
    }
    private __inputText: ObservedPropertySimplePU<string>;
    get inputText() {
        return this.__inputText.get();
    }
    set inputText(newValue: string) {
        this.__inputText.set(newValue);
    }
    private __targetName: ObservedPropertySimplePU<string>;
    get targetName() {
        return this.__targetName.get();
    }
    set targetName(newValue: string) {
        this.__targetName.set(newValue);
    }
    private conversationId: string;
    private imSvc?: IMService;
    aboutToAppear(): void {
        const params = router.getParams() as Map<string, Object>;
        if (params) {
            const convId = params.get('conversationId');
            if (convId) {
                this.conversationId = convId as string;
            }
            const target = params.get('targetUser');
            if (target) {
                this.targetName = (target as UserProfile).nickname;
            }
        }
        this.imSvc = serviceManager.get<IMService>('IMService');
        this.loadMessages();
    }
    async loadMessages(): Promise<void> {
        if (this.imSvc && this.conversationId) {
            this.messages = await this.imSvc.getMessages(this.conversationId);
            await this.imSvc.markAsRead(this.conversationId);
        }
    }
    async sendMessage(): Promise<void> {
        if (!this.inputText.trim() || !this.imSvc)
            return;
        const msg = await this.imSvc.sendMessage(this.conversationId, this.inputText.trim());
        this.messages = [...this.messages, msg];
        this.inputText = '';
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F0F0F0');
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
            Text.create(this.targetName);
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('···');
            Text.fontSize(20);
            Text.fontColor('#B2BEC3');
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Messages
            List.create();
            // Messages
            List.layoutWeight(1);
            // Messages
            List.backgroundColor('#F0F0F0');
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const msg = _item;
                {
                    const itemCreation = (elmtId, isInitialRender) => {
                        ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                        ListItem.create(deepRenderFunction, true);
                        if (!isInitialRender) {
                            ListItem.pop();
                        }
                        ViewStackProcessor.StopGetAccessRecording();
                    };
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        ListItem.create(deepRenderFunction, true);
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            Row.create();
                            Row.width('100%');
                            Row.padding({ left: 16, right: 16, top: 4, bottom: 4 });
                        }, Row);
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            If.create();
                            if (msg.senderId === 'me') {
                                this.ifElseBranchUpdateFunction(0, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Blank.create();
                                    }, Blank);
                                    Blank.pop();
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(msg.content);
                                        Text.fontSize(15);
                                        Text.fontColor(Color.White);
                                        Text.backgroundColor('#6C5CE7');
                                        Text.borderRadius({ topLeft: 16, topRight: 4, bottomLeft: 16, bottomRight: 16 });
                                        Text.padding(12);
                                        Text.constraintSize({ maxWidth: '70%' });
                                    }, Text);
                                    Text.pop();
                                });
                            }
                            else {
                                this.ifElseBranchUpdateFunction(1, () => {
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Text.create(msg.content);
                                        Text.fontSize(15);
                                        Text.fontColor('#2D3436');
                                        Text.backgroundColor(Color.White);
                                        Text.borderRadius({ topLeft: 4, topRight: 16, bottomLeft: 16, bottomRight: 16 });
                                        Text.padding(12);
                                        Text.constraintSize({ maxWidth: '70%' });
                                    }, Text);
                                    Text.pop();
                                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                                        Blank.create();
                                    }, Blank);
                                    Blank.pop();
                                });
                            }
                        }, If);
                        If.pop();
                        Row.pop();
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.messages, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        // Messages
        List.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Input bar
            Row.create();
            // Input bar
            Row.width('100%');
            // Input bar
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
            // Input bar
            Row.backgroundColor('#F8F9FA');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ text: this.inputText, placeholder: '输入消息...' });
            TextInput.layoutWeight(1);
            TextInput.height(40);
            TextInput.borderRadius(20);
            TextInput.backgroundColor(Color.White);
            TextInput.onChange((value: string) => { this.inputText = value; });
            TextInput.onSubmit(() => this.sendMessage());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('发送');
            Text.fontSize(14);
            Text.fontColor(Color.White);
            Text.backgroundColor('#6C5CE7');
            Text.borderRadius(20);
            Text.padding({ left: 16, right: 16, top: 10, bottom: 10 });
            Text.margin({ left: 8 });
            Text.onClick(() => this.sendMessage());
        }, Text);
        Text.pop();
        // Input bar
        Row.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ChatPage";
    }
}
registerNamedRoute(() => new ChatPage(undefined, {}), "", { bundleName: "com.neo.framework", moduleName: "entry", pagePath: "pages/ChatPage", pageFullPath: "examples/soul-app/entry/src/main/ets/pages/ChatPage", integratedHsp: "false", moduleType: "followWithHap" });
