import { Service, Observable } from "@normalized:N&&&neo/Index&0.0.1";
import type { UserProfile, UserSettings } from '../../data/Models';
import { MOCK_CURRENT_USER, MOCK_SETTINGS, MOCK_USERS } from "@normalized:N&&&entry/src/main/ets/data/MockData&";
import { MockApi } from "@normalized:N&&&entry/src/main/ets/data/MockApi&";
export class UserService extends Service {
    override tag = 'UserService';
    constructor() { super([]); }
    private profileObs = new Observable<UserProfile>(MOCK_CURRENT_USER);
    private settingsObs = new Observable<UserSettings>(MOCK_SETTINGS);
    override init(): void { }
    async load(): Promise<boolean> {
        this.profileObs.setValue(MOCK_CURRENT_USER);
        this.settingsObs.setValue(MOCK_SETTINGS);
        return true;
    }
    async getProfile(userId?: string): Promise<UserProfile> {
        await MockApi.delay(200);
        if (!userId || userId === 'me')
            return this.profileObs.getValue();
        return MOCK_USERS.find(u => u.id === userId) ?? MOCK_USERS[0];
    }
    async updateProfile(updates: Partial<UserProfile>): Promise<void> {
        await MockApi.delay(300);
        const current = this.profileObs.getValue();
        const updated: UserProfile = {
            id: updates.id ?? current.id, nickname: updates.nickname ?? current.nickname,
            avatar: updates.avatar ?? current.avatar, gender: updates.gender ?? current.gender,
            age: updates.age ?? current.age, signature: updates.signature ?? current.signature,
            tags: updates.tags ?? current.tags, location: updates.location ?? current.location,
            isOnline: updates.isOnline ?? current.isOnline, lastSeen: updates.lastSeen ?? current.lastSeen,
        };
        this.profileObs.setValue(updated);
    }
    async updateSettings(updates: Partial<UserSettings>): Promise<void> {
        await MockApi.delay(200);
        const current = this.settingsObs.getValue();
        const updated: UserSettings = {
            theme: updates.theme ?? current.theme, language: updates.language ?? current.language,
            notificationEnabled: updates.notificationEnabled ?? current.notificationEnabled,
            locationEnabled: updates.locationEnabled ?? current.locationEnabled,
            showOnline: updates.showOnline ?? current.showOnline,
        };
        this.settingsObs.setValue(updated);
    }
    getSettings(): UserSettings {
        return this.settingsObs.getValue();
    }
    getProfileObservable(): Observable<UserProfile> {
        return this.profileObs;
    }
    getSettingsObservable(): Observable<UserSettings> {
        return this.settingsObs;
    }
}
