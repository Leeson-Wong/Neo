// ========== IMService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { Conversation, ChatMessage, TypingIndicator } from '../../data/Models'
import { MOCK_CONVERSATIONS, generateMessages } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class IMService extends Service {
  override tag = 'IMService'
  private conversationsObs = new Observable<Conversation[]>([])
  private messagesObs = new Observable<ChatMessage[]>([])

  override init(): void {}

  async load(): Promise<boolean> {
    this.conversationsObs.setValue(MOCK_CONVERSATIONS)
    return true
  }

  async getConversations(): Promise<Conversation[]> {
    return MockApi.call(this.conversationsObs.getValue(), { delay: 150 })
  }

  async getMessages(conversationId: string, page: number = 1): Promise<ChatMessage[]> {
    const msgs = generateMessages(conversationId, 20)
    this.messagesObs.setValue(msgs)
    return MockApi.call(msgs, { delay: 200 })
  }

  async sendMessage(conversationId: string, content: string, type: string = 'text'): Promise<ChatMessage> {
    const msg: ChatMessage = {
      id: MockApi.generateId(),
      conversationId,
      senderId: 'me',
      content,
      type: type as ChatMessage['type'],
      timestamp: Date.now(),
      isRead: false,
    }
    await MockApi.delay(100)
    eventBus.emit('im:messageSent', { message: msg })
    eventBus.emit('im:conversationUpdated', { conversationId })
    return msg
  }

  async receiveMessage(msg: ChatMessage): Promise<void> {
    const convs = this.conversationsObs.getValue()
    const updated = convs.map(c =>
      c.id === msg.conversationId
        ? { ...c, lastMessage: msg, unreadCount: c.unreadCount + 1, updatedAt: Date.now() }
        : c
    )
    this.conversationsObs.setValue(updated)
    eventBus.emit('im:newMessage', { message: msg })
  }

  emitTyping(conversationId: string, userId: string): void {
    eventBus.emit('im:typing', { conversationId, userId, isTyping: true } as TypingIndicator)
  }

  async markAsRead(conversationId: string): Promise<void> {
    const convs = this.conversationsObs.getValue()
    this.conversationsObs.setValue(
      convs.map(c => c.id === conversationId ? { ...c, unreadCount: 0 } : c)
    )
    eventBus.emit('im:conversationUpdated', { conversationId })
  }

  getConversationsObservable(): Observable<Conversation[]> {
    return this.conversationsObs
  }

  getMessagesObservable(): Observable<ChatMessage[]> {
    return this.messagesObs
  }

  getTotalUnread(): number {
    return this.conversationsObs.getValue().reduce((sum, c) => sum + c.unreadCount, 0)
  }
}
