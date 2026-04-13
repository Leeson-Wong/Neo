// ========== Index Page — Main Tabs ==========
import { serviceManager, StateBinder } from 'neo'
import { IMService } from '../services/business/IMService'
import { BottomNavBar } from '../components/CommonComponents'
import { ExplorePage } from './ExplorePage'
import { ChatListPage } from './ChatListPage'
import { MatchPage } from './MatchPage'
import { ProfilePage } from './ProfilePage'

@Entry
@Component
struct Index {
  @State currentTab: number = 0
  @State unreadCount: number = 0
  private unbindFns: (() => void)[] = []

  aboutToAppear() {
    const imSvc = serviceManager.get<IMService>('IMService')
    if (imSvc) {
      this.unbindFns.push(
        StateBinder.bind(
          imSvc.getConversationsObservable(),
          this as Record<string, Object>,
          'unreadCount_proxy'
        )
      )
      // Calculate unread
      const updateUnread = () => {
        this.unreadCount = imSvc.getTotalUnread()
      }
      updateUnread()
    }
  }

  aboutToDisappear() {
    this.unbindFns.forEach(fn => fn())
  }

  build() {
    Column() {
      // Tab content
      Stack() {
        if (this.currentTab === 0) {
          ExplorePage()
        } else if (this.currentTab === 1) {
          ChatListPage()
        } else if (this.currentTab === 2) {
          MatchPage()
        } else {
          ProfilePage()
        }
      }
      .layoutWeight(1)

      BottomNavBar({
        currentIndex: this.currentTab,
        unreadCount: this.unreadCount,
        onTabChange: (index: number) => {
          this.currentTab = index
        }
      })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8F9FA')
  }
}
