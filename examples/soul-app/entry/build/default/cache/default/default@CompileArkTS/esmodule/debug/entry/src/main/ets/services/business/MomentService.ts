import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { Moment, MomentComment } from '../../data/Models';
import { MOCK_MOMENTS, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class MomentService extends Service {
    override tag = 'MomentService';
    constructor() { super([]); }
    private momentsObs = new Observable<Moment[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.momentsObs.setValue(MOCK_MOMENTS);
        return true;
    }
    async getFeed(page: number = 1): Promise<Moment[]> {
        const all = this.momentsObs.getValue();
        return MockApi.paginate(all, page, 10);
    }
    async publish(content: string, images: string[] = [], tags: string[] = []): Promise<Moment> {
        await MockApi.delay(400);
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
        };
        const current = this.momentsObs.getValue();
        this.momentsObs.setValue([moment, ...current]);
        const payload0 = new Map<string, Object>();
        payload0.set('moment', moment as Object);
        eventBus.emit('moment:published', payload0 as Object);
        return moment;
    }
    async like(momentId: string): Promise<void> {
        await MockApi.delay(100);
        const moments = this.momentsObs.getValue().map((m: Moment): Moment => {
            if (m.id === momentId) {
                const updated: Moment = {
                    id: m.id, author: m.author, content: m.content, images: m.images,
                    tags: m.tags, likes: m.likes + 1, comments: m.comments,
                    isLiked: true, createdAt: m.createdAt, location: m.location,
                };
                return updated;
            }
            return m;
        });
        this.momentsObs.setValue(moments);
        const payload1 = new Map<string, Object>();
        payload1.set('momentId', momentId);
        eventBus.emit('moment:liked', payload1 as Object);
    }
    async unlike(momentId: string): Promise<void> {
        const moments = this.momentsObs.getValue().map((m: Moment): Moment => {
            if (m.id === momentId) {
                const updated: Moment = {
                    id: m.id, author: m.author, content: m.content, images: m.images,
                    tags: m.tags, likes: Math.max(0, m.likes - 1), comments: m.comments,
                    isLiked: false, createdAt: m.createdAt, location: m.location,
                };
                return updated;
            }
            return m;
        });
        this.momentsObs.setValue(moments);
    }
    async comment(momentId: string, content: string): Promise<MomentComment> {
        await MockApi.delay(200);
        const comment: MomentComment = {
            id: MockApi.generateId(),
            author: MOCK_USERS[0],
            content,
            createdAt: Date.now(),
        };
        const moments = this.momentsObs.getValue().map((m: Moment): Moment => {
            if (m.id === momentId) {
                const updated: Moment = {
                    id: m.id, author: m.author, content: m.content, images: m.images,
                    tags: m.tags, likes: m.likes, comments: [...m.comments, comment],
                    isLiked: m.isLiked, createdAt: m.createdAt, location: m.location,
                };
                return updated;
            }
            return m;
        });
        this.momentsObs.setValue(moments);
        const payload2 = new Map<string, Object>();
        payload2.set('momentId', momentId);
        payload2.set('comment', comment as Object);
        eventBus.emit('moment:commented', payload2 as Object);
        return comment;
    }
    getMomentsObservable(): Observable<Moment[]> {
        return this.momentsObs;
    }
}
