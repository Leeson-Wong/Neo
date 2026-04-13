import { Service, Observable, eventBus } from "@normalized:N&&&neo/Index&0.0.1";
import type { UserProfile, AuthToken } from '../../data/Models';
import { MOCK_CURRENT_USER, MOCK_TOKEN } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class AuthService extends Service {
    override tag = 'AuthService';
    constructor() { super([]); }
    private userObs = new Observable<UserProfile | null>(null);
    private loggedInObs = new Observable<boolean>(false);
    override init(): void { }
    async load(): Promise<boolean> {
        // Auto-login with mock
        this.userObs.setValue(MOCK_CURRENT_USER);
        this.loggedInObs.setValue(true);
        const payload0 = new Map<string, Object>();
        payload0.set('userId', MOCK_CURRENT_USER.id);
        eventBus.emit('auth:login', payload0 as Object);
        return true;
    }
    async login(phone: string, code: string): Promise<UserProfile> {
        await MockApi.delay(500);
        this.userObs.setValue(MOCK_CURRENT_USER);
        this.loggedInObs.setValue(true);
        const payload1 = new Map<string, Object>();
        payload1.set('userId', MOCK_CURRENT_USER.id);
        eventBus.emit('auth:login', payload1 as Object);
        return MOCK_CURRENT_USER;
    }
    async logout(): Promise<void> {
        this.userObs.setValue(null);
        this.loggedInObs.setValue(false);
        const payload2 = new Map<string, Object>();
        eventBus.emit('auth:logout', payload2 as Object);
    }
    async signUp(nickname: string): Promise<UserProfile> {
        await MockApi.delay(600);
        const newUser: UserProfile = {
            id: MockApi.generateId(), nickname, avatar: MOCK_CURRENT_USER.avatar,
            gender: MOCK_CURRENT_USER.gender, age: MOCK_CURRENT_USER.age,
            signature: MOCK_CURRENT_USER.signature, tags: MOCK_CURRENT_USER.tags,
            location: MOCK_CURRENT_USER.location, isOnline: MOCK_CURRENT_USER.isOnline,
            lastSeen: MOCK_CURRENT_USER.lastSeen,
        };
        this.userObs.setValue(newUser);
        this.loggedInObs.setValue(true);
        const payload3 = new Map<string, Object>();
        payload3.set('userId', newUser.id);
        eventBus.emit('auth:login', payload3 as Object);
        return newUser;
    }
    async refreshToken(): Promise<AuthToken> {
        await MockApi.delay(200);
        const token: AuthToken = {
            accessToken: MOCK_TOKEN.accessToken, refreshToken: MOCK_TOKEN.refreshToken,
            expiresAt: Date.now() + 7200000,
        };
        const payload4 = new Map<string, Object>();
        payload4.set('token', token as Object);
        eventBus.emit('auth:tokenRefresh', payload4 as Object);
        return token;
    }
    getCurrentUser(): UserProfile | null {
        return this.userObs.getValue();
    }
    isLoggedIn(): boolean {
        return this.loggedInObs.getValue();
    }
    getUserObservable(): Observable<UserProfile | null> {
        return this.userObs;
    }
    getLoggedInObservable(): Observable<boolean> {
        return this.loggedInObs;
    }
}
