// ========== ChatPage — 聊天详情 + 消息列表 ==========
import { serviceManager } from 'neo'
import { IMService } from '../services/business/IMService'
import { ChatMessage, UserProfile } from '../data/Models'
import { router } from '@kit.ArkUI'

@Entry
@Component
struct ChatPage {
  @State messages: ChatMessage[] = []
  @State inputText: string = ''
  @State targetName: string = ''
  private conversationId: string = ''
  private imSvc?: IMService

  aboutToAppear(): void {
    const params = router.getParams() as Map<string, Object>
    if (params) {
      const convId = params.get('conversationId')
      if (convId) {
        this.conversationId = convId as string
      }
      const target = params.get('targetUser')
      if (target) {
        this.targetName = (target as UserProfile).nickname
      }
    }
    this.imSvc = serviceManager.get<IMService>('IMService')
    this.loadMessages()
  }

  async loadMessages(): Promise<void> {
    if (this.imSvc && this.conversationId) {
      this.messages = await this.imSvc.getMessages(this.conversationId)
      await this.imSvc.markAsRead(this.conversationId)
    }
  }

  async sendMessage(): Promise<void> {
    if (!this.inputText.trim() || !this.imSvc) return
    const msg = await this.imSvc.sendMessage(this.conversationId, this.inputText.trim())
    this.messages = [...this.messages, msg]
    this.inputText = ''
  }

  build() {
    Column() {
      // Header
      Row() {
        Text('<')
          .fontSize(20)
          .fontColor('#6C5CE7')
          .onClick(() => router.back())
          .padding({ right: 12 })

        Text(this.targetName)
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
          .layoutWeight(1)

        Text('···')
          .fontSize(20)
          .fontColor('#B2BEC3')
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor(Color.White)
      .alignItems(VerticalAlign.Center)

      // Messages
      List() {
        ForEach(this.messages, (msg: ChatMessage) => {
          ListItem() {
            Row() {
              if (msg.senderId === 'me') {
                Blank()
                Text(msg.content)
                  .fontSize(15)
                  .fontColor(Color.White)
                  .backgroundColor('#6C5CE7')
                  .borderRadius({ topLeft: 16, topRight: 4, bottomLeft: 16, bottomRight: 16 })
                  .padding(12)
                  .constraintSize({ maxWidth: '70%' })
              } else {
                Text(msg.content)
                  .fontSize(15)
                  .fontColor('#2D3436')
                  .backgroundColor(Color.White)
                  .borderRadius({ topLeft: 4, topRight: 16, bottomLeft: 16, bottomRight: 16 })
                  .padding(12)
                  .constraintSize({ maxWidth: '70%' })
                Blank()
              }
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 4, bottom: 4 })
          }
        })
      }
      .layoutWeight(1)
      .backgroundColor('#F0F0F0')

      // Input bar
      Row() {
        TextInput({ text: this.inputText, placeholder: '输入消息...' })
          .layoutWeight(1)
          .height(40)
          .borderRadius(20)
          .backgroundColor(Color.White)
          .onChange((value: string) => { this.inputText = value })
          .onSubmit(() => this.sendMessage())

        Text('发送')
          .fontSize(14)
          .fontColor(Color.White)
          .backgroundColor('#6C5CE7')
          .borderRadius(20)
          .padding({ left: 16, right: 16, top: 10, bottom: 10 })
          .margin({ left: 8 })
          .onClick(() => this.sendMessage())
      }
      .width('100%')
      .padding({ left: 12, right: 12, top: 8, bottom: 8 })
      .backgroundColor('#F8F9FA')
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F0F0F0')
  }
}
