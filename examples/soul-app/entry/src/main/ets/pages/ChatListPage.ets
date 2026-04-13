// ========== ChatListPage — Tab2: 会话列表 + 未读计数 ==========
import { serviceManager } from 'neo'
import { IMService } from '../services/business/IMService'
import { Conversation } from '../data/Models'
import { ChatListItem } from '../components/CommonComponents'
import { router } from '@kit.ArkUI'

@Component
export struct ChatListPage {
  @State conversations: Conversation[] = []

  aboutToAppear(): void {
    this.loadData()
  }

  async loadData(): Promise<void> {
    const imSvc = serviceManager.get<IMService>('IMService')
    if (imSvc) {
      this.conversations = await imSvc.getConversations()
    }
  }

  private formatTime(ts: number): string {
    const diff = Date.now() - ts
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${Math.floor(diff / 86400000)}天前`
  }

  build() {
    Column() {
      // Header
      Row() {
        Text('消息')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
        Blank()
        Text('+')
          .fontSize(22)
          .fontColor('#6C5CE7')
          .onClick(() => {
            router.pushUrl({ url: 'pages/SearchPage' })
          })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 8 })

      // Search bar
      Row() {
        Text('搜索')
          .fontSize(14)
          .fontColor('#B2BEC3')
          .margin({ left: 8 })
      }
      .width('100%')
      .height(40)
      .backgroundColor('#F0F0F0')
      .borderRadius(20)
      .margin({ left: 16, right: 16, top: 4 })
      .padding({ left: 16 })
      .onClick(() => {
        router.pushUrl({ url: 'pages/SearchPage' })
      })

      // Conversation list
      List() {
        ForEach(this.conversations, (conv: Conversation) => {
          ListItem() {
            ChatListItem({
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
                })
              },
            })
          }
        })
      }
      .layoutWeight(1)
      .margin({ top: 8 })
      .divider({ strokeWidth: 0.5, color: '#E9ECEF' })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }
}
