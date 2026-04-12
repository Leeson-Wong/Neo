import { DIPage } from './DIPage'
import { StatePage } from './StatePage'
import { EventBusPage } from './EventBusPage'
import { CachePage } from './CachePage'
import { DataPage } from './DataPage'
import { ConfigPage } from './ConfigPage'
import { InterceptorPage } from './InterceptorPage'
import { ThemePage } from './ThemePage'
import { UtilPage } from './UtilPage'

@Entry
@Component
struct Index {
  @State currentTab: number = 0

  build() {
    Tabs({ index: this.currentTab }) {
      TabContent() { DIPage() }.tabBar('DI')
      TabContent() { StatePage() }.tabBar('State')
      TabContent() { EventBusPage() }.tabBar('Event')
      TabContent() { CachePage() }.tabBar('Cache')
      TabContent() { DataPage() }.tabBar('Data')
      TabContent() { ConfigPage() }.tabBar('Config')
      TabContent() { InterceptorPage() }.tabBar('Intercept')
      TabContent() { ThemePage() }.tabBar('Theme')
      TabContent() { UtilPage() }.tabBar('Util')
    }
    .barPosition(Bottom)
    .barMode(BarMode.Scrollable)
    .width('100%')
    .height('100%')
  }
}
