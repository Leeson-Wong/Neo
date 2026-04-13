// ========== MomentService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { Moment, MomentComment } from '../../data/Models'
import { MOCK_MOMENTS, MOCK_USERS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class MomentService extends Service {
  override tag = 'MomentService'
  private momentsObs = new Observable<Moment[]>([])

  override init(): void {}

  async load(): Promise<boolean> {
    this.momentsObs.setValue(MOCK_MOMENTS)
    return true
  }

  async getFeed(page: number = 1): Promise<Moment[]> {
    const all = this.momentsObs.getValue()
    return MockApi.paginate(all, page, 10)
  }

  async publish(content: string, images: string[] = [], tags: string[] = []): Promise<Moment> {
    await MockApi.delay(400)
    const moment: Moment = {
      id: MockApi.generateId(),
      author: MOCK_USERS[0],
      content,
      images,
      tags,
      likes: 0,
      comments: [],
      isLiked: false,
      createdAt: Date.now(),
    }
    const current = this.momentsObs.getValue()
    this.momentsObs.setValue([moment, ...current])
    eventBus.emit('moment:published', { moment })
    return moment
  }

  async like(momentId: string): Promise<void> {
    await MockApi.delay(100)
    const moments = this.momentsObs.getValue().map(m =>
      m.id === momentId ? { ...m, likes: m.likes + 1, isLiked: true } : m
    )
    this.momentsObs.setValue(moments)
    eventBus.emit('moment:liked', { momentId })
  }

  async unlike(momentId: string): Promise<void> {
    const moments = this.momentsObs.getValue().map(m =>
      m.id === momentId ? { ...m, likes: Math.max(0, m.likes - 1), isLiked: false } : m
    )
    this.momentsObs.setValue(moments)
  }

  async comment(momentId: string, content: string): Promise<MomentComment> {
    await MockApi.delay(200)
    const comment: MomentComment = {
      id: MockApi.generateId(),
      author: MOCK_USERS[0],
      content,
      createdAt: Date.now(),
    }
    const moments = this.momentsObs.getValue().map(m =>
      m.id === momentId ? { ...m, comments: [...m.comments, comment] } : m
    )
    this.momentsObs.setValue(moments)
    eventBus.emit('moment:commented', { momentId, comment })
    return comment
  }

  getMomentsObservable(): Observable<Moment[]> {
    return this.momentsObs
  }
}
