import { Service } from "@normalized:N&&&neo/Index&0.0.1";
export class StorageService extends Service {
    override tag = 'StorageService';
    constructor() { super([]); }
    private store: Map<string, string> = new Map();
    override init(): void { }
    async load(): Promise<boolean> {
        // Mock: load persisted data
        this.store.set('theme', 'auto');
        this.store.set('language', 'zh-CN');
        return true;
    }
    async put(key: string, value: string): Promise<void> {
        this.store.set(key, value);
    }
    async get(key: string, defaultValue?: string): Promise<string | undefined> {
        return this.store.get(key) ?? defaultValue;
    }
    async remove(key: string): Promise<void> {
        this.store.delete(key);
    }
    async clear(): Promise<void> {
        this.store.clear();
    }
    async getAll(): Promise<Map<string, string>> {
        const result: Map<string, string> = new Map();
        this.store.forEach((v, k) => { result.set(k, v); });
        return result;
    }
}
