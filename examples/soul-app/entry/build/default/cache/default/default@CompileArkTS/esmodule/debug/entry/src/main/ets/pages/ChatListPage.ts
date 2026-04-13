if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChatListPage_Params {
    conversations?: Conversation[];
}
import { serviceManager } from "@normalized:N&&&neo/Index&0.0.1";
import type { IMService } from '../services/business/IMService';
import type { Conversation } from '../data/Models';
import { ChatListItem } from "@normalized:N&&&entry/src/main/ets/components/CommonComponents&";
import router from "@ohos:router";
export class ChatListPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__conversations = new ObservedPropertyObjectPU([], this, "conversations");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChatListPage_Params) {
        if (params.conversations !== undefined) {
            this.conversations = params.conversations;
        }
    }
    updateStateVars(params: ChatListPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__conversations.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__conversations.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __conversations: ObservedPropertyObjectPU<Conversation[]>;
    get conversations() {
        return this.__conversations.get();
    }
    set conversations(newValue: Conversation[]) {
        this.__conversations.set(newValue);
    }
    aboutToAppear(): void {
        this.loadData();
    }
    async loadData(): Promise<void> {
        const imSvc = serviceManager.get<IMService>('IMService');
        if (imSvc) {
            this.conversations = await imSvc.getConversations();
        }
    }
    private formatTime(ts: number): string {
        const diff = Date.now() - ts;
        if (diff < 3600000)
            return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000)
            return `${Math.floor(diff / 3600000)}小时前`;
        return `${Math.floor(diff / 86400000)}天前`;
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
            Row.padding({ left: 16, right: 16, top: 16, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('消息');
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#2D3436');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('+');
            Text.fontSize(22);
            Text.fontColor('#6C5CE7');
            Text.onClick(() => {
                router.pushUrl({ url: 'pages/SearchPage' });
            });
        }, Text);
        Text.pop();
        // Header
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Search bar
            Row.create();
            // Search bar
            Row.width('100%');
            // Search bar
            Row.height(40);
            // Search bar
            Row.backgroundColor('#F0F0F0');
            // Search bar
            Row.borderRadius(20);
            // Search bar
            Row.margin({ left: 16, right: 16, top: 4 });
            // Search bar
            Row.padding({ left: 16 });
            // Search bar
            Row.onClick(() => {
                router.pushUrl({ url: 'pages/SearchPage' });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索');
            Text.fontSize(14);
            Text.fontColor('#B2BEC3');
            Text.margin({ left: 8 });
        }, Text);
        Text.pop();
        // Search bar
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // Conversation list
            List.create();
            // Conversation list
            List.layoutWeight(1);
            // Conversation list
            List.margin({ top: 8 });
            // Conversation list
            List.divider({ strokeWidth: 0.5, color: '#E9ECEF' });
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const conv = _item;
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
                        {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                if (isInitialRender) {
                                    let componentCall = new ChatListItem(this, {
                                        nickname: conv.targetUser.nickname,
                                        lastMessage: conv.lastMessage?.content ?? '',
                                        timeAgo: this.formatTime(conv.updatedAt),
                                        unreadCount: conv.unreadCount,
                                        isPinned: conv.isPinned,
                                        isOnline: conv.targetUser.isOnline,
                                        onTap: () => {
                                            router.pushUrl({
                                                url: 'pages/ChatPage',
                                                params: { conversationId: conv.id, targetUser: conv.targetUser }
                                            });
                                        },
                                    }, undefined, elmtId, () => { }, { page: "examples/soul-app/entry/src/main/ets/pages/ChatListPage.ets", line: 70, col: 13 });
                                    ViewPU.create(componentCall);
                                    let paramsLambda = () => {
                                        return {
                                            nickname: conv.targetUser.nickname,
                                            lastMessage: conv.lastMessage?.content ?? '',
                                            timeAgo: this.formatTime(conv.updatedAt),
                                            unreadCount: conv.unreadCount,
                                            isPinned: conv.isPinned,
                                            isOnline: conv.targetUser.isOnline,
                                            onTap: () => {
                                                router.pushUrl({
                                                    url: 'pages/ChatPage',
                                                    params: { conversationId: conv.id, targetUser: conv.targetUser }
                                                });
                                            }
                                        };
                                    };
                                    componentCall.paramsGenerator_ = paramsLambda;
                                }
                                else {
                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                        nickname: conv.targetUser.nickname,
                                        lastMessage: conv.lastMessage?.content ?? '',
                                        timeAgo: this.formatTime(conv.updatedAt),
                                        unreadCount: conv.unreadCount,
                                        isPinned: conv.isPinned,
                                        isOnline: conv.targetUser.isOnline
                                    });
                                }
                            }, { name: "ChatListItem" });
                        }
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.conversations, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        // Conversation list
        List.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
