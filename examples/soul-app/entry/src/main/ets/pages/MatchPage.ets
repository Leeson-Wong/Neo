// ========== MatchPage — Tab3: 推荐卡片 滑动匹配 ==========
import { serviceManager } from 'neo'
import { MatchService } from '../services/business/MatchService'
import { MatchProfile } from '../data/Models'
import { MatchCard } from '../components/CommonComponents'
import { promptAction } from '@kit.ArkUI'

@Component
export struct MatchPage {
  @State profiles: MatchProfile[] = []
  @State currentIndex: number = 0

  aboutToAppear(): void {
    this.loadData()
  }

  async loadData(): Promise<void> {
    const matchSvc = serviceManager.get<MatchService>('MatchService')
    if (matchSvc) {
      this.profiles = await matchSvc.getRecommendations()
      this.currentIndex = 0
    }
  }

  build() {
    Column() {
      // Header
      Row() {
        Text('匹配')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 8 })

      if (this.profiles.length > 0 && this.currentIndex < this.profiles.length) {
        Column() {
          // Swipeable card stack
          Stack() {
            // Next card (background)
            if (this.currentIndex + 1 < this.profiles.length) {
              MatchCard({
                nickname: this.profiles[this.currentIndex + 1].user.nickname,
                age: this.profiles[this.currentIndex + 1].user.age,
                signature: this.profiles[this.currentIndex + 1].user.signature,
                tags: this.profiles[this.currentIndex + 1].user.tags,
                matchScore: this.profiles[this.currentIndex + 1].matchScore,
                distance: this.profiles[this.currentIndex + 1].distance ?? 0,
              })
                .scale({ x: 0.95, y: 0.95 })
                .opacity(0.6)
            }

            // Current card
            MatchCard({
              nickname: this.profiles[this.currentIndex].user.nickname,
              age: this.profiles[this.currentIndex].user.age,
              signature: this.profiles[this.currentIndex].user.signature,
              tags: this.profiles[this.currentIndex].user.tags,
              matchScore: this.profiles[this.currentIndex].matchScore,
              distance: this.profiles[this.currentIndex].distance ?? 0,
              onLike: async () => {
                const matchSvc = serviceManager.get<MatchService>('MatchService')
                const userId = this.profiles[this.currentIndex].user.id
                if (matchSvc) {
                  const matched = await matchSvc.like(userId)
                  if (matched) {
                    promptAction.showToast({ message: '匹配成功！🎉' })
                  }
                }
                this.currentIndex++
              },
              onSkip: async () => {
                const matchSvc = serviceManager.get<MatchService>('MatchService')
                if (matchSvc) {
                  await matchSvc.skip(this.profiles[this.currentIndex].user.id)
                }
                this.currentIndex++
              },
            })
          }
          .width('90%')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        // No more cards
        Column() {
          Text('暂无更多推荐')
            .fontSize(16)
            .fontColor('#B2BEC3')
          Button('刷新推荐')
            .backgroundColor('#6C5CE7')
            .margin({ top: 16 })
            .onClick(() => this.loadData())
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
        .width('100%')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }
}
