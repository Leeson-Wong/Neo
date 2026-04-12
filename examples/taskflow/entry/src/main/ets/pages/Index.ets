import { serviceManager } from 'neo'
import { TaskListPage } from './TaskListPage'
import { CategoryPage } from './CategoryPage'
import { StatsPage } from './StatsPage'
import { SettingsPage } from './SettingsPage'

@Entry
@Component
struct Index {
  @State currentIndex: number = 0
  @State isDark: boolean = false

  private tabsController: TabsController = new TabsController()

  aboutToAppear() {
    const themeSvc = serviceManager.get<{ isDarkMode(): boolean }>('ThemeService')
    if (themeSvc) {
      this.isDark = themeSvc.isDarkMode()
    }
  }

  build() {
    Tabs({ controller: this.tabsController }) {
      TabContent() {
        TaskListPage()
      }
      .tabBar('Tasks')
      .backgroundColor(this.isDark ? '#1A1A2E' : '#F5F5F5')

      TabContent() {
        CategoryPage()
      }
      .tabBar('Categories')
      .backgroundColor(this.isDark ? '#1A1A2E' : '#F5F5F5')

      TabContent() {
        StatsPage()
      }
      .tabBar('Stats')
      .backgroundColor(this.isDark ? '#1A1A2E' : '#F5F5F5')

      TabContent() {
        SettingsPage()
      }
      .tabBar('Settings')
      .backgroundColor(this.isDark ? '#1A1A2E' : '#F5F5F5')
    }
    .barPosition(Bottom)
    .barMode(BarMode.Fixed)
    .onChange((index: number) => {
      this.currentIndex = index
    })
    .width('100%')
    .height('100%')
  }
}
