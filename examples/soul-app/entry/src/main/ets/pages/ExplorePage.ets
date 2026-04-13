// ========== ExplorePage — Tab1: 推荐动态 + 附近的人 ==========
import { serviceManager } from 'neo'
import { MomentService } from '../services/business/MomentService'
import { LocationService } from '../services/business/LocationService'
import { Moment, NearbyUser } from '../data/Models'
import { MomentCard } from '../components/CommonComponents'
import { router } from '@kit.ArkUI'

@Component
export struct ExplorePage {
  @State moments: Moment[] = []
  @State nearbyUsers: NearbyUser[] = []
  @State showNearby: boolean = false
  private momentSvc?: MomentService

  aboutToAppear(): void {
    this.momentSvc = serviceManager.get<MomentService>('MomentService')
    this.loadData()
  }

  async loadData(): Promise<void> {
    if (this.momentSvc) {
      this.moments = await this.momentSvc.getFeed(1)
    }
    const locSvc = serviceManager.get<LocationService>('LocationService')
    if (locSvc) {
      this.nearbyUsers = await locSvc.getNearbyUsers()
    }
  }

  private formatTime(ts: number): string {
    const diff = Date.now() - ts
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return `${Math.floor(diff / 86400000)}天前`
  }

  build() {
    Scroll() {
      Column() {
        // Header
        Row() {
          Text('探索')
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor('#2D3436')

          Blank()

          Text(this.showNearby ? '动态' : '附近')
            .fontSize(14)
            .fontColor('#6C5CE7')
            .padding({ left: 12, right: 12, top: 6, bottom: 6 })
            .backgroundColor('#F0EDFF')
            .borderRadius(16)
            .onClick(() => { this.showNearby = !this.showNearby })
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 8 })

        if (this.showNearby) {
          // Nearby users
          ForEach(this.nearbyUsers, (item: NearbyUser) => {
            Row() {
              Text(item.user.nickname)
                .fontSize(14)
                .fontColor('#2D3436')
                .layoutWeight(1)
              Text(`${item.distance}km · ${item.direction}`)
                .fontSize(12)
                .fontColor('#B2BEC3')
            }
            .width('100%')
            .padding(16)
            .backgroundColor(Color.White)
            .borderRadius(12)
            .margin({ top: 8, left: 16, right: 16 })
          })
        } else {
          // Moments feed
          ForEach(this.moments, (moment: Moment) => {
            MomentCard({
              authorName: moment.author.nickname,
              content: moment.content,
              likes: moment.likes,
              comments: moment.comments.length,
              timeAgo: this.formatTime(moment.createdAt),
              isLiked: moment.isLiked,
              onLike: () => {
                this.momentSvc?.like(moment.id)
                this.loadData()
              },
              onTap: () => {
                router.pushUrl({ url: `pages/MomentDetailPage`, params: { momentId: moment.id } })
              },
            })
              .margin({ top: 8, left: 16, right: 16 })
          })
        }

        // Bottom spacer
        Text('')
          .height(20)
      }
    }
    .width('100%')
    .height('100%')
    .scrollBar(BarState.Off)
  }
}
