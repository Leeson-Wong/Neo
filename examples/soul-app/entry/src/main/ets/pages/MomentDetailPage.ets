// ========== MomentDetailPage — 动态详情 + 评论 ==========
import { serviceManager } from 'neo'
import { MomentService } from '../services/business/MomentService'
import { Moment, MomentComment } from '../data/Models'
import { router } from '@kit.ArkUI'

interface MomentDetailParams {
  momentId: string
}

@Entry
@Component
struct MomentDetailPage {
  @State moment: Moment | null = null
  @State commentText: string = ''
  private momentSvc?: MomentService

  aboutToAppear(): void {
    this.momentSvc = serviceManager.get<MomentService>('MomentService')
    const params = router.getParams() as MomentDetailParams
    const momentId = params?.momentId ?? ''
    this.loadMoment(momentId)
  }

  async loadMoment(momentId: string): Promise<void> {
    if (this.momentSvc) {
      const feed = await this.momentSvc.getFeed(1)
      const found = feed.find(m => m.id === momentId)
      if (found) {
        this.moment = found
      }
    }
  }

  async submitComment(): Promise<void> {
    if (!this.commentText.trim() || !this.moment || !this.momentSvc) return
    await this.momentSvc.comment(this.moment.id, this.commentText.trim())
    this.commentText = ''
    this.loadMoment(this.moment.id)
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
        Text('动态详情')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor(Color.White)
      .alignItems(VerticalAlign.Center)

      if (this.moment) {
        Scroll() {
          Column() {
            // Author info
            Row() {
              Text(this.moment.author.nickname)
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor('#2D3436')
              Blank()
              Text(this.formatTime(this.moment.createdAt))
                .fontSize(12)
                .fontColor('#B2BEC3')
            }
            .width('100%')

            // Content
            Text(this.moment.content)
              .fontSize(16)
              .fontColor('#2D3436')
              .margin({ top: 12 })
              .width('100%')

            // Tags
            Flex({ wrap: FlexWrap.Wrap }) {
              ForEach(this.moment.tags, (tag: string) => {
                Text(`# ${tag}`)
                  .fontSize(12)
                  .fontColor('#6C5CE7')
                  .margin({ right: 8, top: 4 })
              })
            }
            .margin({ top: 8 })

            // Like button
            Row() {
              Text(this.moment.isLiked ? '❤️' : '🤍')
                .fontSize(18)
              Text(` ${this.moment.likes}`)
                .fontSize(14)
                .fontColor('#636E72')
            }
            .margin({ top: 16 })
            .onClick(() => {
              if (this.moment && this.momentSvc) {
                this.momentSvc.like(this.moment.id)
                this.loadMoment(this.moment.id)
              }
            })

            // Comments section
            Divider().margin({ top: 16, bottom: 8 })
            Text(`评论 (${this.moment.comments.length})`)
              .fontSize(15)
              .fontWeight(FontWeight.Bold)
              .fontColor('#2D3436')
              .width('100%')

            ForEach(this.moment.comments, (comment: MomentComment) => {
              Row() {
                Text(comment.author.nickname)
                  .fontSize(13)
                  .fontWeight(FontWeight.Medium)
                  .fontColor('#6C5CE7')
                Text(': ')
                  .fontSize(13)
                Text(comment.content)
                  .fontSize(13)
                  .fontColor('#636E72')
                  .layoutWeight(1)
              }
              .width('100%')
              .padding({ top: 8, bottom: 8 })
            })
          }
          .padding(16)
          .backgroundColor(Color.White)
          .borderRadius(12)
        }
        .layoutWeight(1)
        .padding(16)

        // Comment input
        Row() {
          TextInput({ text: this.commentText, placeholder: '写评论...' })
            .layoutWeight(1)
            .height(40)
            .borderRadius(20)
            .backgroundColor(Color.White)
            .onChange((v: string) => { this.commentText = v })
          Text('发送')
            .fontSize(14)
            .fontColor(Color.White)
            .backgroundColor('#6C5CE7')
            .borderRadius(20)
            .padding({ left: 16, right: 16, top: 10, bottom: 10 })
            .margin({ left: 8 })
            .onClick(() => this.submitComment())
        }
        .padding({ left: 12, right: 12, top: 8, bottom: 8 })
        .backgroundColor('#F8F9FA')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }

  private formatTime(ts: number): string {
    const diff = Date.now() - ts
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${Math.floor(diff / 86400000)}天前`
  }
}
