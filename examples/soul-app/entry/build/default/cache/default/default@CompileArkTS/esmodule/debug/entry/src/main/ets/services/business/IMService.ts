import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { Conversation, ChatMessage } from '../../data/Models';
import { MOCK_CONVERSATIONS, generateMessages } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class IMService extends Service {
    override tag = 'IMService';
    constructor() { super([]); }
    private conversationsObs = new Observable<Conversation[]>([]);
    private messagesObs = new Observable<ChatMessage[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.conversationsObs.setValue(MOCK_CONVERSATIONS);
        return true;
    }
    async getConversations(): Promise<Conversation[]> {
        return MockApi.call(this.conversationsObs.getValue(), { delay: 150 });
    }
    async getMessages(conversationId: string, page: number = 1): Promise<ChatMessage[]> {
        const msgs = generateMessages(conversationId, 20);
        this.messagesObs.setValue(msgs);
        return MockApi.call(msgs, { delay: 200 });
    }
    async sendMessage(conversationId: string, content: string, type: string = 'text'): Promise<ChatMessage> {
        const msg: ChatMessage = {
            id: MockApi.generateId(),
            conversationId,
            senderId: 'me',
            content,
            type: type as 'text' | 'image' | 'gift' | 'voice' | 'system',
            timestamp: Date.now(),
            isRead: false,
        };
        await MockApi.delay(100);
        const payload0 = new Map<string, Object>();
        payload0.set('message', msg as Object);
        eventBus.emit('im:messageSent', payload0 as Object);
        const payload1 = new Map<string, Object>();
        payload1.set('conversationId', conversationId);
        eventBus.emit('im:conversationUpdated', payload1 as Object);
        return msg;
    }
    async receiveMessage(msg: ChatMessage): Promise<void> {
        const convs = this.conversationsObs.getValue();
        const updated = convs.map((c: Conversation): Conversation => {
            if (c.id === msg.conversationId) {
                const updatedConv: Conversation = {
                    id: c.id, targetUser: c.targetUser, lastMessage: msg,
                    unreadCount: c.unreadCount + 1, updatedAt: Date.now(), isPinned: c.isPinned,
                };
                return updatedConv;
            }
            return c;
        });
        this.conversationsObs.setValue(updated);
        const payload2 = new Map<string, Object>();
        payload2.set('message', msg as Object);
        eventBus.emit('im:newMessage', payload2 as Object);
    }
    emitTyping(conversationId: string, userId: string): void {
        const payload3 = new Map<string, Object>();
        payload3.set('conversationId', conversationId);
        payload3.set('userId', userId);
        payload3.set('isTyping', true as Object);
        eventBus.emit('im:typing', payload3 as Object);
    }
    async markAsRead(conversationId: string): Promise<void> {
        const convs = this.conversationsObs.getValue();
        this.conversationsObs.setValue(convs.map((c: Conversation): Conversation => {
            if (c.id === conversationId) {
                const updatedConv: Conversation = {
                    id: c.id, targetUser: c.targetUser, lastMessage: c.lastMessage,
                    unreadCount: 0, updatedAt: c.updatedAt, isPinned: c.isPinned,
                };
                return updatedConv;
            }
            return c;
        }));
        const payload4 = new Map<string, Object>();
        payload4.set('conversationId', conversationId);
        eventBus.emit('im:conversationUpdated', payload4 as Object);
    }
    getConversationsObservable(): Observable<Conversation[]> {
        return this.conversationsObs;
    }
    getMessagesObservable(): Observable<ChatMessage[]> {
        return this.messagesObs;
    }
    getTotalUnread(): number {
        return this.conversationsObs.getValue().reduce((sum, c) => sum + c.unreadCount, 0);
    }
}
