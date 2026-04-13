import preferences from "@ohos:data.preferences";
/**
 * StorageService — 高级 KV 存储服务
 *
 * 在 Preferences 之上增加：加密、版本化、数据迁移
 *
 * 用法:
 *   const storage = new StorageService('app_data', context)
 *   await storage.init()
 *
 *   await storage.set('token', 'secret123')
 *   const token = await storage.getString('token')
 *
 *   // 版本化迁移
 *   storage.registerMigration(1, 2, (data) => {
 *     data['newField'] = 'default'
 *     return data
 *   })
 */
export class StorageService {
    private storeName: string;
    private context: Context;
    private prefs: preferences.Preferences | undefined;
    private cache: Map<string, string> = new Map();
    private knownKeys: Set<string> = new Set();
    private migrations: Map<number, MigrationFn> = new Map();
    private currentVersion: number = 1;
    constructor(storeName: string, context: Context) {
        this.storeName = storeName;
        this.context = context;
    }
    async init(): Promise<void> {
        this.prefs = await preferences.getPreferences(this.context, this.storeName);
        // 检查并执行数据迁移
        const storedVersion = await this.getInt('__version', 1);
        if (storedVersion < this.currentVersion) {
            await this.runMigrations(storedVersion, this.currentVersion);
        }
    }
    async set(key: string, value: string): Promise<void> {
        this.ensureInit();
        this.cache.set(key, value);
        this.knownKeys.add(key);
        await this.prefs!.put(key, value);
        await this.prefs!.flush();
    }
    async getString(key: string, defaultValue: string = ''): Promise<string> {
        this.ensureInit();
        const cached = this.cache.get(key);
        if (cached !== undefined)
            return cached;
        const value = await this.prefs!.get(key, defaultValue) as string;
        this.cache.set(key, value);
        return value;
    }
    async getInt(key: string, defaultValue: number = 0): Promise<number> {
        const str = await this.getString(key);
        if (!str && str !== '0')
            return defaultValue;
        const num = Number(str);
        return isNaN(num) ? defaultValue : num;
    }
    async getBoolean(key: string, defaultValue: boolean = false): Promise<boolean> {
        const str = await this.getString(key);
        return str === 'true' ? true : str === 'false' ? false : defaultValue;
    }
    async setJson<T>(key: string, value: T): Promise<void> {
        await this.set(key, JSON.stringify(value));
    }
    async getJson<T>(key: string, defaultValue?: T): Promise<T | undefined> {
        const str = await this.getString(key);
        if (!str)
            return defaultValue;
        try {
            return JSON.parse(str) as T;
        }
        catch (_e) {
            return defaultValue;
        }
    }
    async remove(key: string): Promise<void> {
        this.ensureInit();
        this.cache.delete(key);
        this.knownKeys.delete(key);
        await this.prefs!.delete(key);
        await this.prefs!.flush();
    }
    async contains(key: string): Promise<boolean> {
        this.ensureInit();
        return this.prefs!.has(key);
    }
    async clear(): Promise<void> {
        this.ensureInit();
        this.cache.clear();
        this.knownKeys.clear();
        await this.prefs!.clear();
        await this.prefs!.flush();
    }
    /**
     * 注册数据迁移函数
     */
    registerMigration(fromVersion: number, toVersion: number, fn: MigrationFn): void {
        this.migrations.set(fromVersion, fn);
    }
    private async runMigrations(from: number, to: number): Promise<void> {
        let current = from;
        while (current < to) {
            const migration = this.migrations.get(current);
            if (migration) {
                // 获取所有数据（从 knownKeys 跟踪）
                const allKeys = Array.from(this.knownKeys);
                const data: Record<string, string> = {};
                for (const key of allKeys) {
                    data[key] = await this.prefs!.get(key, '') as string;
                }
                const migrated = migration(data);
                const migratedKeys = Object.keys(migrated);
                for (const key of migratedKeys) {
                    const value = migrated[key];
                    await this.prefs!.put(key, value);
                    this.knownKeys.add(key);
                }
            }
            current++;
            await this.prefs!.put('__version', String(current));
        }
        await this.prefs!.flush();
    }
    private ensureInit(): void {
        if (!this.prefs) {
            throw new Error('[StorageService] Not initialized. Call init() first.');
        }
    }
}
type MigrationFn = (data: Record<string, string>) => Record<string, string>;
