import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { UserProfile, ContactRequest } from '../../data/Models';
import { MOCK_USERS, MOCK_CONTACT_REQUESTS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class ContactService extends Service {
    override tag = 'ContactService';
    constructor() { super([]); }
    private contactsObs = new Observable<UserProfile[]>([]);
    private requestsObs = new Observable<ContactRequest[]>([]);
    private blacklistObs = new Observable<string[]>([]);
    override init(): void { }
    async load(): Promise<boolean> {
        this.contactsObs.setValue(MOCK_USERS.slice(0, 15));
        this.requestsObs.setValue(MOCK_CONTACT_REQUESTS);
        return true;
    }
    async getContacts(): Promise<UserProfile[]> {
        return MockApi.call(this.contactsObs.getValue(), { delay: 150 });
    }
    async getRequests(): Promise<ContactRequest[]> {
        return this.requestsObs.getValue();
    }
    async sendRequest(userId: string, message: string): Promise<ContactRequest> {
        await MockApi.delay(300);
        const target = MOCK_USERS.find(u => u.id === userId) ?? MOCK_USERS[0];
        const req: ContactRequest = {
            id: MockApi.generateId(),
            fromUser: MOCK_USERS[0],
            toUserId: userId,
            message,
            status: 'pending',
            createdAt: Date.now(),
        };
        const payload0 = new Map<string, Object>();
        payload0.set('request', req as Object);
        eventBus.emit('contact:requestReceived', payload0 as Object);
        return req;
    }
    async acceptRequest(requestId: string): Promise<void> {
        await MockApi.delay(200);
        const requests = this.requestsObs.getValue();
        const req = requests.find(r => r.id === requestId);
        if (req) {
            req.status = 'accepted';
            this.requestsObs.setValue([...requests]);
            const payload1 = new Map<string, Object>();
            payload1.set('userId', req.fromUser.id);
            eventBus.emit('contact:friendAdded', payload1 as Object);
        }
    }
    async rejectRequest(requestId: string): Promise<void> {
        await MockApi.delay(200);
        const requests: ContactRequest[] = this.requestsObs.getValue().map((r: ContactRequest) => {
            if (r.id === requestId) {
                const updated: ContactRequest = {
                    id: r.id, fromUser: r.fromUser, toUserId: r.toUserId,
                    message: r.message, status: 'rejected', createdAt: r.createdAt,
                };
                return updated;
            }
            return r;
        });
        this.requestsObs.setValue(requests);
    }
    async addToBlacklist(userId: string): Promise<void> {
        const list = this.blacklistObs.getValue();
        if (!list.includes(userId)) {
            this.blacklistObs.setValue([...list, userId]);
        }
    }
    async removeFromBlacklist(userId: string): Promise<void> {
        this.blacklistObs.setValue(this.blacklistObs.getValue().filter(id => id !== userId));
    }
    isInBlacklist(userId: string): boolean {
        return this.blacklistObs.getValue().includes(userId);
    }
    getContactsObservable(): Observable<UserProfile[]> {
        return this.contactsObs;
    }
    getRequestsObservable(): Observable<ContactRequest[]> {
        return this.requestsObs;
    }
}
