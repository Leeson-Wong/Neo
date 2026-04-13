import type { DataRepository, SaveAllItem } from "./DataRepository";
/**
 * CompositeRepository — 多级数据源策略
 *
 * 读策略：memory → local → network（缓存穿透）
 * 写策略：同时写入 memory + local，可选同步写 network
 *
 * 用法:
 *   const userRepo = new CompositeRepository<User>({
 *     memory: new MemoryRepository<User>(),
 *     local: new PreferenceRepository<User>('users', context),
 *     remote: new NetworkRepository<User>({ baseUrl: 'https://api.example.com/users' }),
 *     writeThrough: true,  // 写操作同步到远程
 *   })
 *
 *   const user = await userRepo.findById('u1')
 *   // 1. 先查内存 → 2. 查本地 → 3. 网络请求 → 回填缓存
 */
export interface CompositeConfig<T> {
    memory?: DataRepository<T>;
    local?: DataRepository<T>;
    remote?: DataRepository<T>;
    writeThrough?: boolean; // 写操作是否同步到远程
    ttl?: number; // 缓存过期时间（ms）
}
export class CompositeRepository<T> implements DataRepository<T> {
    private config: CompositeConfig<T>;
    constructor(config: CompositeConfig<T>) {
        this.config = config;
    }
    async save(id: string, entity: T): Promise<void> {
        // 写入所有层
        const writes: Promise<void>[] = [];
        if (this.config.memory)
            writes.push(this.config.memory.save(id, entity));
        if (this.config.local)
            writes.push(this.config.local.save(id, entity));
        if (this.config.remote && this.config.writeThrough)
            writes.push(this.config.remote.save(id, entity));
        await Promise.all(writes);
    }
    async saveAll(entities: SaveAllItem<T>[]): Promise<void> {
        const writes: Promise<void>[] = [];
        if (this.config.memory)
            writes.push(this.config.memory.saveAll(entities));
        if (this.config.local)
            writes.push(this.config.local.saveAll(entities));
        if (this.config.remote && this.config.writeThrough)
            writes.push(this.config.remote.saveAll(entities));
        await Promise.all(writes);
    }
    async findById(id: string): Promise<T | undefined> {
        // Level 1: Memory
        if (this.config.memory) {
            const cached = await this.config.memory.findById(id);
            if (cached !== undefined)
                return cached;
        }
        // Level 2: Local
        if (this.config.local) {
            const local = await this.config.local.findById(id);
            if (local !== undefined) {
                // 回填内存
                if (this.config.memory)
                    await this.config.memory.save(id, local);
                return local;
            }
        }
        // Level 3: Remote
        if (this.config.remote) {
            const remote = await this.config.remote.findById(id);
            if (remote !== undefined) {
                // 回填所有本地缓存
                if (this.config.memory)
                    await this.config.memory.save(id, remote);
                if (this.config.local)
                    await this.config.local.save(id, remote);
                return remote;
            }
        }
        return undefined;
    }
    async findAll(): Promise<T[]> {
        // 优先从本地获取完整列表
        if (this.config.local) {
            return await this.config.local.findAll();
        }
        if (this.config.memory) {
            return await this.config.memory.findAll();
        }
        if (this.config.remote) {
            return await this.config.remote.findAll();
        }
        return [];
    }
    async deleteById(id: string): Promise<void> {
        const deletes: Promise<void>[] = [];
        if (this.config.memory)
            deletes.push(this.config.memory.deleteById(id));
        if (this.config.local)
            deletes.push(this.config.local.deleteById(id));
        if (this.config.remote && this.config.writeThrough)
            deletes.push(this.config.remote.deleteById(id));
        await Promise.all(deletes);
    }
    async deleteAll(): Promise<void> {
        const deletes: Promise<void>[] = [];
        if (this.config.memory)
            deletes.push(this.config.memory.deleteAll());
        if (this.config.local)
            deletes.push(this.config.local.deleteAll());
        if (this.config.remote && this.config.writeThrough)
            deletes.push(this.config.remote.deleteAll());
        await Promise.all(deletes);
    }
    async count(): Promise<number> {
        if (this.config.local)
            return await this.config.local.count();
        if (this.config.memory)
            return await this.config.memory.count();
        if (this.config.remote)
            return await this.config.remote.count();
        return 0;
    }
    async existsById(id: string): Promise<boolean> {
        if (this.config.memory && await this.config.memory.existsById(id))
            return true;
        if (this.config.local && await this.config.local.existsById(id))
            return true;
        if (this.config.remote && await this.config.remote.existsById(id))
            return true;
        return false;
    }
}
