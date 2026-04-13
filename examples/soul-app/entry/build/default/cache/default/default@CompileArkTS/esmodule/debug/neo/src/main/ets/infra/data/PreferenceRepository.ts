import type { DataRepository, SaveAllItem } from "./DataRepository";
import preferences from "@ohos:data.preferences";
/**
 * PreferenceRepository — 基于 @ohos.data.preferences 的 KV 存储
 *
 * 适合存储：用户设置、小型配置、简单实体
 * 数据限制：单个 KV value 不超过 8KB，适合轻量数据
 */
export class PreferenceRepository<T> implements DataRepository<T> {
    private storeName: string;
    private context: Context;
    private prefs: preferences.Preferences | undefined;
    private cache: Map<string, string> = new Map();
    private knownKeys: Set<string> = new Set();
    constructor(storeName: string, context: Context) {
        this.storeName = storeName;
        this.context = context;
    }
    private async getStore(): Promise<preferences.Preferences> {
        if (!this.prefs) {
            this.prefs = await preferences.getPreferences(this.context, this.storeName);
        }
        return this.prefs;
    }
    private serialize(entity: T): string {
        return JSON.stringify(entity);
    }
    private deserialize(json: string): T {
        return JSON.parse(json) as T;
    }
    async save(id: string, entity: T): Promise<void> {
        try {
            const store = await this.getStore();
            const json = this.serialize(entity);
            this.cache.set(id, json);
            this.knownKeys.add(id);
            await store.put(id, json);
            await store.flush();
        }
        catch (e) {
            console.error(`[PreferenceRepository] save failed for '${id}'`, e);
        }
    }
    async saveAll(entities: SaveAllItem<T>[]): Promise<void> {
        try {
            const store = await this.getStore();
            for (const item of entities) {
                const json = this.serialize(item.data);
                this.cache.set(item.id, json);
                this.knownKeys.add(item.id);
                await store.put(item.id, json);
            }
            await store.flush();
        }
        catch (e) {
            console.error('[PreferenceRepository] saveAll failed', e);
        }
    }
    async findById(id: string): Promise<T | undefined> {
        try {
            // 先查内存缓存
            const cached = this.cache.get(id);
            if (cached !== undefined) {
                return this.deserialize(cached);
            }
            const store = await this.getStore();
            const json = await store.get(id, '') as string;
            if (!json) {
                return undefined;
            }
            this.cache.set(id, json);
            return this.deserialize(json);
        }
        catch (e) {
            console.error(`[PreferenceRepository] findById failed for '${id}'`, e);
            return undefined;
        }
    }
    async findAll(): Promise<T[]> {
        try {
            const results: T[] = [];
            const keys = Array.from(this.knownKeys);
            for (const key of keys) {
                const cached = this.cache.get(key);
                if (cached !== undefined) {
                    results.push(this.deserialize(cached));
                    continue;
                }
                const store = await this.getStore();
                const json = await store.get(key, '') as string;
                if (json) {
                    this.cache.set(key, json);
                    results.push(this.deserialize(json));
                }
            }
            return results;
        }
        catch (e) {
            console.error('[PreferenceRepository] findAll failed', e);
            return [];
        }
    }
    async deleteById(id: string): Promise<void> {
        try {
            const store = await this.getStore();
            this.cache.delete(id);
            this.knownKeys.delete(id);
            await store.delete(id);
            await store.flush();
        }
        catch (e) {
            console.error(`[PreferenceRepository] deleteById failed for '${id}'`, e);
        }
    }
    async deleteAll(): Promise<void> {
        try {
            const store = await this.getStore();
            this.cache.clear();
            this.knownKeys.clear();
            await store.clear();
            await store.flush();
        }
        catch (e) {
            console.error('[PreferenceRepository] deleteAll failed', e);
        }
    }
    async count(): Promise<number> {
        return this.knownKeys.size;
    }
    async existsById(id: string): Promise<boolean> {
        try {
            const store = await this.getStore();
            return store.has(id);
        }
        catch (e) {
            return this.knownKeys.has(id);
        }
    }
}
