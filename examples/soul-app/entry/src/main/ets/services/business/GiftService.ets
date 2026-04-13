// ========== GiftService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { Gift, GiftTransaction, UserProfile } from '../../data/Models'
import { MOCK_GIFTS, MOCK_CURRENT_USER, MOCK_USERS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class GiftService extends Service {
  override tag = 'GiftService'
  private balanceObs = new Observable<number>(1000)
  private giftsObs = new Observable<Gift[]>(MOCK_GIFTS)
  private historyObs = new Observable<GiftTransaction[]>([])

  override init(): void {}

  async load(): Promise<boolean> {
    this.giftsObs.setValue(MOCK_GIFTS)
    return true
  }

  async getGifts(): Promise<Gift[]> {
    return this.giftsObs.getValue()
  }

  async sendGift(giftId: string, toUserId: string, message: string = ''): Promise<GiftTransaction> {
    await MockApi.delay(300)
    const gift = this.giftsObs.getValue().find(g => g.id === giftId)
    if (!gift) throw new Error('Gift not found')
    const balance = this.balanceObs.getValue()
    if (balance < gift.price) throw new Error('Insufficient balance')

    this.balanceObs.setValue(balance - gift.price)
    const toUser = MOCK_USERS.find(u => u.id === toUserId) ?? MOCK_USERS[0]
    const tx: GiftTransaction = {
      id: MockApi.generateId(),
      gift,
      fromUser: MOCK_CURRENT_USER,
      toUser,
      message,
      createdAt: Date.now(),
    }
    const history = this.historyObs.getValue()
    this.historyObs.setValue([...history, tx])
    eventBus.emit('gift:sent', { transaction: tx })
    eventBus.emit('gift:received', { transaction: tx, toUserId })
    return tx
  }

  getBalance(): number {
    return this.balanceObs.getValue()
  }

  getBalanceObservable(): Observable<number> {
    return this.balanceObs
  }

  getHistoryObservable(): Observable<GiftTransaction[]> {
    return this.historyObs
  }
}
