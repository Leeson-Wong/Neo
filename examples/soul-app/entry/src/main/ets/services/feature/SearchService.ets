// ========== SearchService — FEATURE_PHASE ==========
import { Service, Observable } from 'neo'
import { SearchResult, UserProfile, Moment, ChatRoom } from '../../data/Models'
import { MOCK_USERS, MOCK_MOMENTS, MOCK_CHATROOMS, MOCK_HOT_WORDS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class SearchService extends Service {
  override tag = 'SearchService'
  constructor() { super([]) }
  private hotWordsObs = new Observable<string[]>(MOCK_HOT_WORDS)
  private resultsObs = new Observable<SearchResult | null>(null)

  override init(): void {}

  async load(): Promise<boolean> {
    this.hotWordsObs.setValue(MOCK_HOT_WORDS)
    return true
  }

  async getHotWords(): Promise<string[]> {
    return this.hotWordsObs.getValue()
  }

  async search(query: string): Promise<SearchResult> {
    await MockApi.delay(400)
    const q = query.toLowerCase()
    const users = MOCK_USERS.filter(u =>
      u.nickname.toLowerCase().includes(q) || u.tags.some(t => t.includes(q))
    )
    const moments = MOCK_MOMENTS.filter(m =>
      m.content.toLowerCase().includes(q) || m.tags.some(t => t.includes(q))
    )
    const rooms = MOCK_CHATROOMS.filter(r =>
      r.name.toLowerCase().includes(q) || r.topic.toLowerCase().includes(q)
    )
    const result: SearchResult = { users, moments, chatRooms: rooms, query }
    this.resultsObs.setValue(result)
    return result
  }

  getHotWordsObservable(): Observable<string[]> {
    return this.hotWordsObs
  }

  getResultsObservable(): Observable<SearchResult | null> {
    return this.resultsObs
  }
}
