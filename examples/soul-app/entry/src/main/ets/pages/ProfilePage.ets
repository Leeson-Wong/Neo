// ========== ProfilePage — Tab4: 个人资料 + 设置入口 ==========
import { serviceManager } from 'neo'
import { UserService } from '../services/business/UserService'
import { GiftService } from '../services/business/GiftService'
import { UserProfile } from '../data/Models'
import { Avatar } from '../components/CommonComponents'
import { router } from '@kit.ArkUI'

@Component
export struct ProfilePage {
  @State nickname: string = ''
  @State signature: string = ''
  @State age: number = 0
  @State tags: string[] = []
  @State balance: number = 0

  async aboutToAppear(): Promise<void> {
    const userSvc = serviceManager.get<UserService>('UserService')
    if (userSvc) {
      const profile = await userSvc.getProfile()
      if (profile) {
        this.nickname = profile.nickname
        this.signature = profile.signature
        this.age = profile.age
        this.tags = profile.tags
      }
    }
    const giftSvc = serviceManager.get<GiftService>('GiftService')
    if (giftSvc) {
      this.balance = giftSvc.getBalance()
    }
  }

  build() {
    Scroll() {
      Column() {
        // Header
        Row() {
          Text('我的')
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor('#2D3436')
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 8 })

        // Profile card
        Column() {
          Avatar({ avatar: this.nickname, avatarSize: 72, isOnline: true })

          Text(this.nickname)
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor('#2D3436')
            .margin({ top: 12 })

          Text(this.signature)
            .fontSize(14)
            .fontColor('#636E72')
            .margin({ top: 4 })

          Text(`${this.age}岁`)
            .fontSize(13)
            .fontColor('#B2BEC3')
            .margin({ top: 4 })

          // Tags
          Flex({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.Center }) {
            ForEach(this.tags, (tag: string) => {
              Text(`# ${tag}`)
                .fontSize(12)
                .fontColor('#6C5CE7')
                .backgroundColor('#F0EDFF')
                .borderRadius(12)
                .padding({ left: 8, right: 8, top: 4, bottom: 4 })
                .margin({ left: 4, right: 4, top: 4 })
            })
          }
          .margin({ top: 12 })
        }
        .width('100%')
        .padding(20)
        .backgroundColor(Color.White)
        .borderRadius(16)
        .margin({ top: 8, left: 16, right: 16 })
        .alignItems(HorizontalAlign.Center)

        // Balance card
        Row() {
          Column() {
            Text('钱包余额')
              .fontSize(13)
              .fontColor('#B2BEC3')
            Text(`${this.balance}`)
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor('#6C5CE7')
              .margin({ top: 4 })
          }
          .alignItems(HorizontalAlign.Start)

          Blank()

          Text('充值')
            .fontSize(14)
            .fontColor('#6C5CE7')
            .padding({ left: 16, right: 16, top: 8, bottom: 8 })
            .borderRadius(20)
            .border({ width: 1, color: '#6C5CE7' })
        }
        .width('100%')
        .padding(16)
        .backgroundColor(Color.White)
        .borderRadius(12)
        .margin({ top: 12, left: 16, right: 16 })

        // Menu items
        Column() {
          this.MenuItem('编辑资料', () => {})
          this.MenuItem('我的收藏', () => {})
          this.MenuItem('钱包', () => {})
          this.MenuItem('通知设置', () => {})
          this.MenuItem('设置', () => {
            router.pushUrl({ url: 'pages/SettingsPage' })
          })
        }
        .width('100%')
        .backgroundColor(Color.White)
        .borderRadius(12)
        .margin({ top: 12, left: 16, right: 16 })
        .padding({ top: 4, bottom: 4 })
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
    .scrollBar(BarState.Off)
  }

  @Builder
  MenuItem(title: string, action: () => void) {
    Row() {
      Text(title)
        .fontSize(15)
        .fontColor('#2D3436')
      Blank()
      Text('>')
        .fontSize(14)
        .fontColor('#B2BEC3')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 14, bottom: 14 })
    .onClick(action)
  }
}
