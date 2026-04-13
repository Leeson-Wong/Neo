/**
 * CacheService — 内存 LRU 缓存 + TTL 过期策略
 *
 * 对标 Spring @Cacheable
 *
 * 用法:
 *   const cache = new CacheService()
 *   cache.set('user:u1', userData, 60000)  // 缓存 60 秒
 *
 *   const user = cache.get<UserData>('user:u1')
 *   // null 表示已过期或不存在
 */
export class CacheService {
    private cache: Map<string, CacheEntry<Object>> = new Map();
    private maxSize: number;
    private defaultTtl: number;
    constructor(maxSize: number = 100, defaultTtl: number = 300000) {
        this.maxSize = maxSize;
        this.defaultTtl = defaultTtl;
    }
    /**
     * 设置缓存
     * @param key    缓存键
     * @param value  缓存值
     * @param ttlMs  过期时间（毫秒），0 = 永不过期
     */
    set<T>(key: string, value: T, ttlMs: number = 0): void {
        this.evictIfNeeded();
        const ttl = ttlMs > 0 ? ttlMs : this.defaultTtl;
        const entry: CacheEntry<Object> = {
            value: value as Object,
            expireAt: ttl > 0 ? Date.now() + ttl : 0,
            createdAt: Date.now()
        };
        this.cache.set(key, entry);
    }
    /**
     * 获取缓存
     * 过期自动删除，返回 undefined
     */
    get<T>(key: string): T | undefined {
        const entry = this.cache.get(key);
        if (!entry) {
            return undefined;
        }
        // 检查过期
        if (entry.expireAt > 0 && Date.now() > entry.expireAt) {
            this.cache.delete(key);
            return undefined;
        }
        // LRU：重新插入到末尾（Map 保持插入顺序）
        this.cache.delete(key);
        this.cache.set(key, entry);
        return entry.value as T;
    }
    /**
     * 获取缓存，不存在时通过 loader 加载并缓存
     */
    async getOrLoad<T>(key: string, loader: () => Promise<T>, ttlMs: number = 0): Promise<T> {
        const cached = this.get<T>(key);
        if (cached !== undefined) {
            return cached;
        }
        const value = await loader();
        this.set(key, value, ttlMs);
        return value;
    }
    /**
     * 删除缓存
     */
    delete(key: string): boolean {
        return this.cache.delete(key);
    }
    /**
     * 判断缓存是否存在且未过期
     */
    has(key: string): boolean {
        return this.get<Object>(key) !== undefined;
    }
    /**
     * 清除所有缓存
     */
    clear(): void {
        this.cache.clear();
    }
    /**
     * 清除所有已过期的缓存
     */
    evictExpired(): number {
        let count = 0;
        const now = Date.now();
        const toDelete: string[] = [];
        this.cache.forEach((entry, key) => {
            if (entry.expireAt > 0 && now > entry.expireAt) {
                toDelete.push(key);
            }
        });
        toDelete.forEach(key => {
            this.cache.delete(key);
            count++;
        });
        return count;
    }
    /**
     * 当前缓存数量
     */
    size(): number {
        return this.cache.size;
    }
    private evictIfNeeded(): void {
        if (this.cache.size >= this.maxSize) {
            // LRU：删除最早插入的（Map 迭代顺序 = 插入顺序）
            const firstKey: string | undefined = this.cache.keys().next().value as string | undefined;
            if (firstKey !== undefined) {
                this.cache.delete(firstKey);
            }
        }
    }
}
interface CacheEntry<T> {
    value: T;
    expireAt: number; // 0 = 永不过期
    createdAt: number;
}
