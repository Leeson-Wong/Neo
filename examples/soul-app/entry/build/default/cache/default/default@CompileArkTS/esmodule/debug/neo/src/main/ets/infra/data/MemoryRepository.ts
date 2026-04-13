import type { DataRepository, SaveAllItem } from "./DataRepository";
/**
 * MemoryRepository — 纯内存实现，用于开发和测试
 *
 * 数据不持久化，应用重启后丢失。
 * 适合：单元测试、临时缓存、原型开发。
 */
export class MemoryRepository<T> implements DataRepository<T> {
    private store: Map<string, T> = new Map();
    async save(id: string, entity: T): Promise<void> {
        this.store.set(id, entity);
    }
    async saveAll(entities: SaveAllItem<T>[]): Promise<void> {
        for (const item of entities) {
            this.store.set(item.id, item.data);
        }
    }
    async findById(id: string): Promise<T | undefined> {
        return this.store.get(id);
    }
    async findAll(): Promise<T[]> {
        return Array.from(this.store.values());
    }
    async deleteById(id: string): Promise<void> {
        this.store.delete(id);
    }
    async deleteAll(): Promise<void> {
        this.store.clear();
    }
    async count(): Promise<number> {
        return this.store.size;
    }
    async existsById(id: string): Promise<boolean> {
        return this.store.has(id);
    }
}
