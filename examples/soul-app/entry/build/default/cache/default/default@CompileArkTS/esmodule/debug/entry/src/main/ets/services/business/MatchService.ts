import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { MatchProfile, MatchResult } from '../../data/Models';
import { MOCK_MATCH_PROFILES, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class MatchService extends Service {
    override tag = 'MatchService';
    constructor() { super([]); }
    private recommendationsObs = new Observable<MatchProfile[]>([]);
    private matchedObs = new Observable<MatchResult[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.recommendationsObs.setValue(MOCK_MATCH_PROFILES);
        return true;
    }
    async getRecommendations(): Promise<MatchProfile[]> {
        const profiles = await MockApi.call(MOCK_MATCH_PROFILES, { delay: 300 });
        this.recommendationsObs.setValue(profiles);
        const payload0 = new Map<string, Object>();
        payload0.set('profiles', profiles as Object);
        eventBus.emit('match:recommendationReady', payload0 as Object);
        return profiles;
    }
    async like(targetUserId: string): Promise<boolean> {
        await MockApi.delay(200);
        // Random match
        const matched = Math.random() > 0.5;
        if (matched) {
            const target = MOCK_USERS.find(u => u.id === targetUserId) ?? MOCK_USERS[0];
            const result: MatchResult = {
                targetUser: target,
                matchedAt: Date.now(),
                matchType: 'recommend',
            };
            const current = this.matchedObs.getValue();
            this.matchedObs.setValue([...current, result]);
            const payload1 = new Map<string, Object>();
            payload1.set('match', result as Object);
            eventBus.emit('match:matched', payload1 as Object);
        }
        return matched;
    }
    async skip(targetUserId: string): Promise<void> {
        await MockApi.delay(100);
        const recs = this.recommendationsObs.getValue().filter(r => r.user.id !== targetUserId);
        this.recommendationsObs.setValue(recs);
    }
    async getMatchedUsers(): Promise<MatchResult[]> {
        return this.matchedObs.getValue();
    }
    getRecommendationsObservable(): Observable<MatchProfile[]> {
        return this.recommendationsObs;
    }
    getMatchedObservable(): Observable<MatchResult[]> {
        return this.matchedObs;
    }
}
