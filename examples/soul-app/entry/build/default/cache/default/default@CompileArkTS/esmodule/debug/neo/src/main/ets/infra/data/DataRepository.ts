import { PreferenceRepository } from "@normalized:N&&&neo/src/main/ets/infra/data/PreferenceRepository&0.0.1";
import { MemoryRepository } from "@normalized:N&&&neo/src/main/ets/infra/data/MemoryRepository&0.0.1";
/**
 * DataRepository<T> — 抽象数据仓库接口
 *
 * 对标 Spring Data Repository，统一 KV / RDB / 内存 / 网络数据源。
 * 所有实现提供统一的 CRUD 接口 + 自动 JSON 序列化。
 *
 * 用法:
 *   const userRepo: DataRepository<User> = new PreferenceRepository<User>('users', context)
 *   await userRepo.save('u1', { name: 'Alice', age: 30 })
 *   const user = await userRepo.findById('u1')
 */
/** 批量保存的条目类型 */
export interface SaveAllItem<T> {
    id: string;
    data: T;
}
export interface DataRepository<T> {
    /** 保存/更新 */
    save(id: string, entity: T): Promise<void>;
    /** 批量保存 */
    saveAll(entities: SaveAllItem<T>[]): Promise<void>;
    /** 按 ID 查找 */
    findById(id: string): Promise<T | undefined>;
    /** 查询所有 */
    findAll(): Promise<T[]>;
    /** 按 ID 删除 */
    deleteById(id: string): Promise<void>;
    /** 删除所有 */
    deleteAll(): Promise<void>;
    /** 记录总数 */
    count(): Promise<number>;
    /** 是否存在 */
    existsById(id: string): Promise<boolean>;
}
/**
 * Repository 工厂 — 根据类型快速创建 Repository
 */
export class RepositoryFactory {
    static createPreference<T>(name: string, context: Context): DataRepository<T> {
        return new PreferenceRepository<T>(name, context);
    }
    static createMemory<T>(): DataRepository<T> {
        return new MemoryRepository<T>();
    }
}
