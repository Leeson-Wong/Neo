import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { Gift, GiftTransaction } from '../../data/Models';
import { MOCK_GIFTS, MOCK_CURRENT_USER, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class GiftService extends Service {
    override tag = 'GiftService';
    constructor() { super([]); }
    private balanceObs = new Observable<number>(1000);
    private giftsObs = new Observable<Gift[]>(MOCK_GIFTS);
    private historyObs = new Observable<GiftTransaction[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.giftsObs.setValue(MOCK_GIFTS);
        return true;
    }
    async getGifts(): Promise<Gift[]> {
        return this.giftsObs.getValue();
    }
    async sendGift(giftId: string, toUserId: string, message: string = ''): Promise<GiftTransaction> {
        await MockApi.delay(300);
        const gift = this.giftsObs.getValue().find(g => g.id === giftId);
        if (!gift)
            throw new Error('Gift not found');
        const balance = this.balanceObs.getValue();
        if (balance < gift.price)
            throw new Error('Insufficient balance');
        this.balanceObs.setValue(balance - gift.price);
        const toUser = MOCK_USERS.find(u => u.id === toUserId) ?? MOCK_USERS[0];
        const tx: GiftTransaction = {
            id: MockApi.generateId(),
            gift,
            fromUser: MOCK_CURRENT_USER,
            toUser,
            message,
            createdAt: Date.now(),
        };
        const history = this.historyObs.getValue();
        this.historyObs.setValue([...history, tx]);
        const payload0 = new Map<string, Object>();
        payload0.set('transaction', tx as Object);
        eventBus.emit('gift:sent', payload0 as Object);
        const payload1 = new Map<string, Object>();
        payload1.set('transaction', tx as Object);
        payload1.set('toUserId', toUserId);
        eventBus.emit('gift:received', payload1 as Object);
        return tx;
    }
    getBalance(): number {
        return this.balanceObs.getValue();
    }
    getBalanceObservable(): Observable<number> {
        return this.balanceObs;
    }
    getHistoryObservable(): Observable<GiftTransaction[]> {
        return this.historyObs;
    }
}
