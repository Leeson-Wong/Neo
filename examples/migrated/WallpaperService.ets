/**
 * 迁移示例：壁纸 App → ark-layer v0.3
 *
 * 变更点：
 * 1. import { Service } from '../../core/Service' → import { Service } from 'ark-layer'
 * 2. 内置 StorageService → ark-layer PreferenceRepository
 * 3. 添加 StateBinder 响应式数据绑定
 */
import {
  Service, serviceManager, StateBinder, PreferenceRepository,
  GLOBAL_PHASE, BUSINESS_PHASE, ArkLayerModule, eventBus, LogService
} from 'ark-layer'

// ── 数据模型 ────────────────────────────────────────────

interface WallpaperItem {
  id: string
  title: string
  category: string
  assetPath: string
  thumbnailPath: string
  width: number
  height: number
  tags: string[]
  isFavorite: boolean
  createdAt: string
}

interface WallpaperCategory {
  id: string
  name: string
  icon: string
  count: number
}

// ── WallpaperService（迁移后） ──────────────────────────

export class WallpaperService extends Service {
  private log = new LogService('WallpaperService')
  private repo: PreferenceRepository<string> | undefined
  private wallpapers: WallpaperItem[] = []
  private categories: WallpaperCategory[] = []
  private favorites: Set<string> = new Set()

  // StateBinder: 壁纸列表变化 → 自动刷新 UI
  private wallpaperObs = new StateBinder.Observable<WallpaperItem[]>([])
  getWallpaperObservable() { return this.wallpaperObs }
  private favoriteObs = new StateBinder.Observable<WallpaperItem[]>([])
  getFavoriteObservable() { return this.favoriteObs }

  constructor(services: Service[]) {
    super(services)
  }

  init(): void {
    this.repo = new PreferenceRepository<string>('wallpaper_data', this.context!)
    this.categories = this.initCategories()
    this.wallpapers = this.loadWallpaperIndex()
    this.updateCategoryCounts()
    this.log.info(`Loaded ${this.wallpapers.length} wallpapers`)
  }

  async load(): Promise<boolean> {
    // 从 PreferenceRepository 恢复收藏
    if (this.repo) {
      const favJson = await this.repo.findById('favorites')
      if (favJson) {
        const favIds: string[] = JSON.parse(favJson)
        favIds.forEach(id => {
          this.favorites.add(id)
          const item = this.wallpapers.find(w => w.id === id)
          if (item) item.isFavorite = true
        })
      }
    }

    // 触发 StateBinder 更新
    this.wallpaperObs.setValue(this.wallpapers)
    this.favoriteObs.setValue(this.getFavorites())

    eventBus.emit('wallpaper:loaded', { count: this.wallpapers.length } as Object)
    return true
  }

  async unload(): Promise<boolean> {
    await this.saveFavorites()
    this.wallpapers = []
    this.categories = []
    this.favorites.clear()
    return true
  }

  // ── 查询方法 ──────────────────────────────────────────

  getCategories(): WallpaperCategory[] { return this.categories }

  getWallpapersByCategory(categoryId: string): WallpaperItem[] {
    if (categoryId === 'all') return this.wallpapers
    return this.wallpapers.filter(w => w.category === categoryId)
  }

  getFavorites(): WallpaperItem[] {
    return this.wallpapers.filter(w => w.isFavorite)
  }

  // ── 收藏（带响应式通知） ──────────────────────────────

  async toggleFavorite(id: string): Promise<boolean> {
    const item = this.wallpapers.find(w => w.id === id)
    if (!item) return false

    item.isFavorite = !item.isFavorite
    if (item.isFavorite) {
      this.favorites.add(id)
    } else {
      this.favorites.delete(id)
    }

    // StateBinder 自动通知 UI
    this.favoriteObs.setValue(this.getFavorites())

    await this.saveFavorites()
    return true
  }

  // ── 私有方法（保持不变） ──────────────────────────────

  private initCategories(): WallpaperCategory[] {
    return [
      { id: 'nature', name: '自然风光', icon: 'landscape', count: 0 },
      { id: 'abstract', name: '抽象艺术', icon: 'palette', count: 0 },
      { id: 'tech', name: '科技未来', icon: 'computer', count: 0 },
      { id: 'anime', name: '动漫插画', icon: 'face', count: 0 },
      { id: 'minimal', name: '极简纯色', icon: 'crop_square', count: 0 },
      { id: 'animal', name: '动物世界', icon: 'pets', count: 0 },
      { id: 'city', name: '城市建筑', icon: 'location_city', count: 0 },
      { id: 'space', name: '星空宇宙', icon: 'star', count: 0 },
    ]
  }

  private loadWallpaperIndex(): WallpaperItem[] {
    const items: WallpaperItem[] = []
    try {
      const rawJson = this.context!.resourceManager.getRawFileContentSync('wallpapers/index.json')
      if (rawJson) {
        const text = String.fromCharCode.apply(null, new Uint8Array(rawJson.buffer))
        const index = JSON.parse(text) as Array<{ id: string, category: string, assetPath: string, thumbnailPath: string }>
        index.forEach(entry => {
          items.push({
            id: entry.id, title: `壁纸 ${entry.id}`, category: entry.category,
            assetPath: entry.assetPath, thumbnailPath: entry.thumbnailPath,
            width: 1080, height: 1920, tags: [entry.category],
            isFavorite: false, createdAt: '2026-04-10',
          })
        })
      }
    } catch (e) {
      this.log.warn('index.json not found, using fallback')
    }
    return items
  }

  private updateCategoryCounts(): void {
    this.categories.forEach(cat => {
      cat.count = this.wallpapers.filter(w => w.category === cat.id).length
    })
  }

  private async saveFavorites(): Promise<void> {
    if (!this.repo) return
    const favIds: string[] = []
    this.favorites.forEach(id => favIds.push(id))
    await this.repo.save('favorites', JSON.stringify(favIds))
  }
}

// ── 模块声明 ────────────────────────────────────────────

export const wallpaperModule = new ArkLayerModule('WallpaperApp', [
  { tag: 'WallpaperService', phase: BUSINESS_PHASE, factory: () => new WallpaperService([]) },
])

// ── 页面组件（迁移后） ──────────────────────────────────

@Entry
@Component
struct WallpaperPage {
  @State wallpapers: WallpaperItem[] = []
  @State favorites: WallpaperItem[] = []
  private unbindAll: (() => void) | undefined

  aboutToAppear() {
    const svc = serviceManager.get<WallpaperService>('WallpaperService')!

    // StateBinder 自动绑定：Service 数据 → @State
    this.unbindAll = StateBinder.bindAll([
      { observable: svc.getWallpaperObservable(), component: this, stateKey: 'wallpapers' },
      { observable: svc.getFavoriteObservable(), component: this, stateKey: 'favorites' },
    ])
  }

  aboutToDisappear() {
    this.unbindAll?.()
  }

  build() {
    Column() {
      Text(`壁纸: ${this.wallpapers.length} | 收藏: ${this.favorites.length}`)
        .fontSize(16)
    }
    .padding(16)
  }
}
