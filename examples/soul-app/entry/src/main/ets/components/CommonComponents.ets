// ========== Shared UI Components ==========

@Component
export struct Avatar {
  @Prop avatar: string = ''
  @Prop avatarSize: number = 40
  @Prop isOnline: boolean = false

  build() {
    Stack() {
      Text(this.avatar.length > 0 ? this.avatar.substring(0, 1) : '?')
        .fontSize(this.avatarSize * 0.4)
        .fontColor(Color.White)
        .width(this.avatarSize)
        .height(this.avatarSize)
        .borderRadius(this.avatarSize / 2)
        .textAlign(TextAlign.Center)
        .backgroundColor('#6C5CE7')

      if (this.isOnline) {
        Circle()
          .width(12)
          .height(12)
          .fill('#00B894')
          .position({ x: this.avatarSize - 12, y: this.avatarSize - 12 })
          .border({ width: 2, color: Color.White })
      }
    }
    .width(this.avatarSize)
    .height(this.avatarSize)
  }
}

@Component
export struct MomentCard {
  @Prop authorName: string = ''
  @Prop content: string = ''
  @Prop likes: number = 0
  @Prop comments: number = 0
  @Prop timeAgo: string = ''
  @Prop isLiked: boolean = false
  onLike?: () => void
  onTap?: () => void

  build() {
    Column() {
      Row() {
        Text(this.authorName)
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2D3436')
        Blank()
        Text(this.timeAgo)
          .fontSize(11)
          .fontColor('#B2BEC3')
      }
      .width('100%')
      .padding({ right: 12 })

      Text(this.content)
        .fontSize(14)
        .fontColor('#636E72')
        .margin({ top: 8 })
        .maxLines(3)
        .textOverflow({ overflow: TextOverflow.Ellipsis })

      Row() {
        Row() {
          Text(this.isLiked ? '❤️' : '🤍')
            .fontSize(14)
          Text(` ${this.likes}`)
            .fontSize(12)
            .fontColor('#636E72')
        }
        .onClick(() => this.onLike?.())

        Row() {
          Text('💬')
            .fontSize(14)
          Text(` ${this.comments}`)
            .fontSize(12)
            .fontColor('#636E72')
        }
        .margin({ left: 16 })
      }
      .margin({ top: 8 })
    }
    .padding(16)
    .backgroundColor(Color.White)
    .borderRadius(12)
    .width('100%')
    .onClick(() => this.onTap?.())
  }
}

@Component
export struct ChatListItem {
  @Prop nickname: string = ''
  @Prop lastMessage: string = ''
  @Prop timeAgo: string = ''
  @Prop unreadCount: number = 0
  @Prop isPinned: boolean = false
  @Prop isOnline: boolean = false
  onTap?: () => void

  build() {
    Row() {
      Avatar({ avatar: this.nickname, avatarSize: 48, isOnline: this.isOnline })

      Column() {
        Text(this.nickname)
          .fontSize(15)
          .fontWeight(FontWeight.Medium)
          .fontColor('#2D3436')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text(this.lastMessage)
          .fontSize(13)
          .fontColor('#B2BEC3')
          .margin({ top: 4 })
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 })

      Column() {
        Text(this.timeAgo)
          .fontSize(11)
          .fontColor('#B2BEC3')

        if (this.unreadCount > 0) {
          Text(`${this.unreadCount}`)
            .fontSize(10)
            .fontColor(Color.White)
            .backgroundColor('#FF6B6B')
            .borderRadius(10)
            .padding({ left: 6, right: 6, top: 2, bottom: 2 })
            .margin({ top: 4 })
        }
      }
      .alignItems(HorizontalAlign.End)
    }
    .padding({ left: 16, right: 16, top: 12, bottom: 12 })
    .backgroundColor(this.isPinned ? '#F8F9FA' : Color.White)
    .width('100%')
    .onClick(() => this.onTap?.())
  }
}

@Component
export struct MatchCard {
  @Prop nickname: string = ''
  @Prop age: number = 0
  @Prop signature: string = ''
  @Prop tags: string[] = []
  @Prop matchScore: number = 0
  @Prop distance: number = 0
  onLike?: () => void
  onSkip?: () => void

  build() {
    Column() {
      // Profile area
      Stack() {
        Column() {
          Text(this.nickname)
            .fontSize(24)
            .fontWeight(FontWeight.Bold)
            .fontColor(Color.White)

          Text(`${this.age}岁`)
            .fontSize(16)
            .fontColor('rgba(255,255,255,0.8)')
            .margin({ top: 4 })
        }
        .alignItems(HorizontalAlign.Center)
      }
      .width('100%')
      .height(300)
      .linearGradient({
        direction: GradientDirection.Bottom,
        colors: [['#6C5CE7', 0.0], ['#A29BFE', 1.0]]
      })
      .borderRadius({ topLeft: 16, topRight: 16 })

      Column() {
        Text(this.signature)
          .fontSize(14)
          .fontColor('#636E72')
          .margin({ top: 12 })

        // Tags
        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(this.tags, (tag: string) => {
            Text(`# ${tag}`)
              .fontSize(12)
              .fontColor('#6C5CE7')
              .backgroundColor('#F0EDFF')
              .borderRadius(12)
              .padding({ left: 8, right: 8, top: 4, bottom: 4 })
              .margin({ right: 6, top: 6 })
          })
        }
        .margin({ top: 8 })

        Row() {
          Text(`匹配度 ${this.matchScore}%`)
            .fontSize(12)
            .fontColor('#00B894')
          if (this.distance > 0) {
            Text(` · ${this.distance}km`)
              .fontSize(12)
              .fontColor('#B2BEC3')
          }
        }
        .margin({ top: 8 })

        // Action buttons
        Row() {
          Button() {
            Text('✕')
              .fontSize(24)
              .fontColor('#FF6B6B')
          }
          .width(56)
          .height(56)
          .borderRadius(28)
          .backgroundColor('#FFF0F0')
          .onClick(() => this.onSkip?.())

          Button() {
            Text('♥')
              .fontSize(24)
              .fontColor(Color.White)
          }
          .width(64)
          .height(64)
          .borderRadius(32)
          .backgroundColor('#6C5CE7')
          .onClick(() => this.onLike?.())
        }
        .width('100%')
        .justifyContent(FlexAlign.SpaceEvenly)
        .margin({ top: 16 })
      }
      .padding(16)
    }
    .backgroundColor(Color.White)
    .borderRadius(16)
    .shadow({ radius: 8, color: 'rgba(0,0,0,0.1)', offsetY: 2 })
  }
}

@Component
export struct BottomNavBar {
  @Prop currentIndex: number = 0
  @Prop unreadCount: number = 0
  onTabChange?: (index: number) => void

  private tabs = ['探索', '消息', '匹配', '我的']

  build() {
    Row() {
      ForEach(this.tabs, (tab: string, index: number) => {
        Column() {
          Text(tab)
            .fontSize(12)
            .fontColor(index === this.currentIndex ? '#6C5CE7' : '#B2BEC3')
            .fontWeight(index === this.currentIndex ? FontWeight.Bold : FontWeight.Normal)

          if (index === 1 && this.unreadCount > 0) {
            Badge({
              count: this.unreadCount,
              maxCount: 99,
              style: { fontSize: 10, badgeSize: 16, badgeColor: '#FF6B6B' }
            }) {
              Text('')
                .width(1)
                .height(1)
            }
          }
        }
        .layoutWeight(1)
        .height(56)
        .justifyContent(FlexAlign.Center)
        .onClick(() => this.onTabChange?.(index))
      })
    }
    .width('100%')
    .height(56)
    .backgroundColor(Color.White)
    .border({ width: { top: 0.5 }, color: '#E9ECEF' })
  }
}
