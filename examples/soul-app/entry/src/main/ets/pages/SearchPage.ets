// ========== SearchPage — 搜索 ==========
import { serviceManager } from 'neo'
import { SearchService } from '../services/feature/SearchService'
import { UserProfile, Moment } from '../data/Models'
import { router } from '@kit.ArkUI'

@Entry
@Component
struct SearchPage {
  @State query: string = ''
  @State hotWords: string[] = []
  @State users: UserProfile[] = []
  @State moments: Moment[] = []
  @State hasSearched: boolean = false

  aboutToAppear(): void {
    const searchSvc = serviceManager.get<SearchService>('SearchService')
    if (searchSvc) {
      searchSvc.getHotWords().then((words: string[]) => { this.hotWords = words })
    }
  }

  async doSearch(): Promise<void> {
    if (!this.query.trim()) return
    const searchSvc = serviceManager.get<SearchService>('SearchService')
    if (searchSvc) {
      const result = await searchSvc.search(this.query.trim())
      this.users = result.users
      this.moments = result.moments
      this.hasSearched = true
    }
  }

  build() {
    Column() {
      // Search bar
      Row() {
        Text('<')
          .fontSize(20)
          .fontColor('#6C5CE7')
          .onClick(() => router.back())
          .margin({ right: 12 })

        TextInput({ text: this.query, placeholder: '搜索用户、动态...' })
          .layoutWeight(1)
          .height(40)
          .borderRadius(20)
          .backgroundColor('#F0F0F0')
          .onChange((v: string) => { this.query = v })
          .onSubmit(() => this.doSearch())

        Text('搜索')
          .fontSize(14)
          .fontColor('#6C5CE7')
          .margin({ left: 12 })
          .onClick(() => this.doSearch())
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 8 })
      .backgroundColor(Color.White)

      if (!this.hasSearched) {
        // Hot words
        Column() {
          Text('热门搜索')
            .fontSize(14)
            .fontColor('#B2BEC3')
            .margin({ bottom: 8 })

          Flex({ wrap: FlexWrap.Wrap }) {
            ForEach(this.hotWords, (word: string) => {
              Text(word)
                .fontSize(13)
                .fontColor('#636E72')
                .backgroundColor('#F0F0F0')
                .borderRadius(16)
                .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                .margin({ right: 8, top: 8 })
                .onClick(() => {
                  this.query = word
                  this.doSearch()
                })
            })
          }
        }
        .padding(16)
        .margin({ top: 8 })
      } else {
        // Search results
        Scroll() {
          Column() {
            if (this.users.length > 0) {
              Text('用户')
                .fontSize(14)
                .fontColor('#B2BEC3')
                .margin({ bottom: 8 })

              ForEach(this.users, (user: UserProfile) => {
                Row() {
                  Text(user.nickname)
                    .fontSize(15)
                    .fontColor('#2D3436')
                  Text(` · ${user.age}岁`)
                    .fontSize(13)
                    .fontColor('#B2BEC3')
                  Blank()
                  Text(`${user.signature}`)
                    .fontSize(12)
                    .fontColor('#B2BEC3')
                    .maxLines(1)
                    .textOverflow({ overflow: TextOverflow.Ellipsis })
                    .constraintSize({ maxWidth: '40%' })
                }
                .width('100%')
                .padding(12)
                .backgroundColor(Color.White)
                .borderRadius(8)
                .margin({ top: 4 })
                .onClick(() => {
                  router.pushUrl({ url: 'pages/UserProfilePage', params: { user } })
                })
              })
            }

            if (this.moments.length > 0) {
              Text('动态')
                .fontSize(14)
                .fontColor('#B2BEC3')
                .margin({ top: 16, bottom: 8 })

              ForEach(this.moments, (moment: Moment) => {
                Column() {
                  Text(moment.author.nickname)
                    .fontSize(13)
                    .fontColor('#6C5CE7')
                  Text(moment.content)
                    .fontSize(14)
                    .fontColor('#2D3436')
                    .margin({ top: 4 })
                    .maxLines(2)
                    .textOverflow({ overflow: TextOverflow.Ellipsis })
                }
                .width('100%')
                .padding(12)
                .backgroundColor(Color.White)
                .borderRadius(8)
                .margin({ top: 4 })
                .alignItems(HorizontalAlign.Start)
                .onClick(() => {
                  router.pushUrl({ url: 'pages/MomentDetailPage', params: { momentId: moment.id } })
                })
              })
            }

            if (this.users.length === 0 && this.moments.length === 0) {
              Text('没有找到相关结果')
                .fontSize(14)
                .fontColor('#B2BEC3')
                .margin({ top: 40 })
            }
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
