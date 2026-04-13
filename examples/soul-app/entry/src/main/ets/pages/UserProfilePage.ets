// ========== UserProfilePage — 他人主页 ==========
import { serviceManager } from 'neo'
import { UserService } from '../services/business/UserService'
import { UserProfile } from '../data/Models'
import { Avatar } from '../components/CommonComponents'
import { router } from '@kit.ArkUI'

interface UserProfileParams {
  user: UserProfile
}

@Entry
@Component
struct UserProfilePage {
  @State user: UserProfile | null = null
  @State isFriend: boolean = false

  aboutToAppear(): void {
    const params = router.getParams() as UserProfileParams
    if (params?.user) {
      this.user = params.user
    }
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
        Text('主页')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
        Blank()
        Text('···')
          .fontSize(20)
          .fontColor('#B2BEC3')
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor(Color.White)
      .alignItems(VerticalAlign.Center)

      if (this.user) {
        Scroll() {
          Column() {
            // Profile
            Column() {
              Avatar({ avatar: this.user.nickname, avatarSize: 72, isOnline: this.user.isOnline })
              Text(this.user.nickname)
                .fontSize(20)
                .fontWeight(FontWeight.Bold)
                .margin({ top: 12 })
              Text(this.user.signature)
                .fontSize(14)
                .fontColor('#636E72')
                .margin({ top: 4 })
              Text(`${this.user.age}岁 · ${this.user.location}`)
                .fontSize(13)
                .fontColor('#B2BEC3')
                .margin({ top: 4 })

              Flex({ wrap: FlexWrap.Wrap, justifyContent: FlexAlign.Center }) {
                ForEach(this.user.tags, (tag: string) => {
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
            .alignItems(HorizontalAlign.Center)

            // Action buttons
            Row() {
              Button(this.isFriend ? '发消息' : '加好友')
                .backgroundColor('#6C5CE7')
                .fontColor(Color.White)
                .layoutWeight(1)
                .borderRadius(24)
                .height(44)
                .onClick(() => {
                  if (!this.isFriend) {
                    this.isFriend = true
                  } else {
                    router.pushUrl({ url: 'pages/ChatPage' })
                  }
                })

              Button('送礼物')
                .backgroundColor(Color.White)
                .fontColor('#6C5CE7')
                .border({ width: 1, color: '#6C5CE7' })
                .layoutWeight(1)
                .borderRadius(24)
                .height(44)
                .margin({ left: 12 })
            }
            .width('100%')
            .margin({ top: 16 })
          }
          .padding(16)
        }
        .layoutWeight(1)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }
}
