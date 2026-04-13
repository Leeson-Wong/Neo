import type { DataRepository, SaveAllItem } from "./DataRepository";
import relationalStore from "@ohos:data.relationalStore";
/**
 * RdbRepository — 基于 @ohos.data.relationalStore 的关系型数据库存储
 *
 * 适合存储：结构化业务数据、需要查询/排序/分页的场景
 * 建表 SQL 由使用方在创建时提供
 */
export class RdbRepository<T> implements DataRepository<T> {
    private storeName: string;
    private context: Context;
    private tableName: string;
    private rdbStore: relationalStore.RdbStore | undefined;
    private createSql: string;
    /**
     * @param storeName  RDB 数据库文件名
     * @param tableName  表名
     * @param context    应用上下文
     * @param createSql  建表 SQL
     */
    constructor(storeName: string, tableName: string, context: Context, createSql: string) {
        this.storeName = storeName;
        this.tableName = tableName;
        this.context = context;
        this.createSql = createSql;
    }
    private async getStore(): Promise<relationalStore.RdbStore> {
        if (!this.rdbStore) {
            const config: relationalStore.StoreConfig = {
                name: this.storeName,
                securityLevel: relationalStore.SecurityLevel.S1,
            };
            this.rdbStore = await relationalStore.getRdbStore(this.context, config);
            await this.rdbStore.executeSql(this.createSql);
        }
        return this.rdbStore;
    }
    private serialize(entity: T): string {
        return JSON.stringify(entity);
    }
    private deserialize(json: string): T {
        return JSON.parse(json) as T;
    }
    private createPredicates(): relationalStore.RdbPredicates {
        return new relationalStore.RdbPredicates(this.tableName);
    }
    async save(id: string, entity: T): Promise<void> {
        const store = await this.getStore();
        const json = this.serialize(entity);
        // 尝试 UPDATE，如果没有匹配到则 INSERT
        const valueBucket: relationalStore.ValuesBucket = {
            'data': json
        };
        const predicates = this.createPredicates().equalTo('id', id);
        const rowsAffected = await store.update(valueBucket, predicates);
        if (rowsAffected === 0) {
            const insertBucket: relationalStore.ValuesBucket = {
                'id': id,
                'data': json
            };
            await store.insert(this.tableName, insertBucket);
        }
    }
    async saveAll(entities: SaveAllItem<T>[]): Promise<void> {
        for (const item of entities) {
            await this.save(item.id, item.data);
        }
    }
    async findById(id: string): Promise<T | undefined> {
        const store = await this.getStore();
        const predicates = this.createPredicates().equalTo('id', id);
        const resultSet = await store.query(predicates, ['data']);
        try {
            if (resultSet.goToFirstRow()) {
                const json = resultSet.getString(resultSet.getColumnIndex('data'));
                return this.deserialize(json);
            }
            return undefined;
        }
        finally {
            resultSet.close();
        }
    }
    async findAll(): Promise<T[]> {
        const store = await this.getStore();
        const predicates = this.createPredicates();
        const resultSet = await store.query(predicates, ['data']);
        const results: T[] = [];
        try {
            while (resultSet.goToNextRow()) {
                const json = resultSet.getString(resultSet.getColumnIndex('data'));
                results.push(this.deserialize(json));
            }
        }
        finally {
            resultSet.close();
        }
        return results;
    }
    async deleteById(id: string): Promise<void> {
        const store = await this.getStore();
        const predicates = this.createPredicates().equalTo('id', id);
        await store.delete(predicates);
    }
    async deleteAll(): Promise<void> {
        const store = await this.getStore();
        const predicates = this.createPredicates();
        await store.delete(predicates);
    }
    async count(): Promise<number> {
        const store = await this.getStore();
        const predicates = this.createPredicates();
        const resultSet = await store.query(predicates, ['COUNT(*) as cnt']);
        try {
            if (resultSet.goToFirstRow()) {
                return resultSet.getLong(0);
            }
            return 0;
        }
        finally {
            resultSet.close();
        }
    }
    async existsById(id: string): Promise<boolean> {
        const store = await this.getStore();
        const predicates = this.createPredicates().equalTo('id', id);
        const resultSet = await store.query(predicates, ['id']);
        try {
            return resultSet.goToFirstRow();
        }
        finally {
            resultSet.close();
        }
    }
}
