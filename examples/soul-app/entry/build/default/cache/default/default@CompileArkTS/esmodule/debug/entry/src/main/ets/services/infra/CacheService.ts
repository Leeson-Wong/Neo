import { Service } from "@normalized:N&&&neo/Index&0.0.1";
interface CacheEntry<T> {
    data: T;
    expiresAt: number;
}
export class CacheService extends Service {
    override tag = 'CacheService';
    constructor() { super([]); }
    private cache: Map<string, CacheEntry<Object>> = new Map();
    private defaultTTL = 300000; // 5 min
    override init(): void { }
    async load(): Promise<boolean> {
        return true;
    }
    put<T>(key: string, data: T, ttl?: number): void {
        this.cache.set(key, {
            data: data as Object,
            expiresAt: Date.now() + (ttl ?? this.defaultTTL),
        });
    }
    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        if (!entry)
            return null;
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }
        return entry.data as T;
    }
    remove(key: string): void {
        this.cache.delete(key);
    }
    clear(): void {
        this.cache.clear();
    }
    has(key: string): boolean {
        const entry = this.cache.get(key);
        if (!entry)
            return false;
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return false;
        }
        return true;
    }
    size(): number {
        return this.cache.size;
    }
}
