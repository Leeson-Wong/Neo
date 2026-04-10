/**
 * ark-layer EventBus 事件示例
 *
 * 展示：on/emit/off、once、跨 Service 通信、late subscriber
 */
import { eventBus, Service, serviceManager, ArkLayerModule, GLOBAL_PHASE, BUSINESS_PHASE } from 'ark-layer'

// ========================
// 事件类型定义
// ========================

interface LoginPayload {
  userId: string
  timestamp: number
}

interface OrderPayload {
  orderId: string
  amount: number
}

// ========================
// Service 通过 EventBus 通信
// ========================

class AuthService extends Service {
  async login(userId: string): Promise<void> {
    // 发布登录事件
    eventBus.emit('user:login', { userId, timestamp: Date.now() } as Object)
  }

  async logout(): Promise<void> {
    eventBus.emit('user:logout', {})
  }
}

class AnalyticsService extends Service {
  init() {
    // 订阅登录事件
    eventBus.on('user:login', (payload) => {
      console.info('[Analytics] User logged in:', JSON.stringify(payload))
    })
  }
}

class NotificationService extends Service {
  init() {
    // 订阅登录事件
    eventBus.on('user:login', (payload) => {
      console.info('[Notification] Sending welcome notification')
    })
  }
}

// ========================
// 页面示例
// ========================

@Entry
@Component
struct EventDemoPage {
  @State log: string = ''
  @State listenerCount: number = 0

  aboutToAppear() {
    // 订阅事件
    const unsub1 = eventBus.on('user:login', (payload) => {
      this.addLog(`[login] ${JSON.stringify(payload)}`)
    })

    const unsub2 = eventBus.on('user:logout', () => {
      this.addLog('[logout] User logged out')
    })

    // once — 只触发一次
    eventBus.once('order:created', (payload) => {
      this.addLog(`[order:once] ${JSON.stringify(payload)}`)
    })

    this.listenerCount = eventBus.listenerCount('user:login')
  }

  addLog(msg: string): void {
    this.log = `${new Date().toLocaleTimeString()} ${msg}\n${this.log}`
  }

  build() {
    Scroll() {
      Column() {
        Text('EventBus Demo')
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Text(`Listeners for 'user:login': ${this.listenerCount}`)
          .fontSize(14)
          .margin({ bottom: 20 })

        // 发送事件按钮
        Button('Emit user:login')
          .onClick(() => {
            eventBus.emit('user:login', { userId: 'u1', timestamp: Date.now() } as Object)
          })
          .width('100%')
          .margin({ bottom: 10 })

        Button('Emit user:logout')
          .onClick(() => {
            eventBus.emit('user:logout')
          })
          .width('100%')
          .margin({ bottom: 10 })

        Button('Emit order:created (once)')
          .onClick(() => {
            eventBus.emit('order:created', { orderId: 'ORD-001', amount: 99.9 } as Object)
          })
          .width('100%')
          .margin({ bottom: 20 })

        // 日志区域
        Text('Event Log:')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 8 })

        Text(this.log)
          .fontSize(12)
          .fontColor('#666')
          .width('100%')
          .padding(10)
          .backgroundColor('#F5F5F5')
          .borderRadius(8)
      }
      .padding(20)
    }
    .height('100%')
  }
}
