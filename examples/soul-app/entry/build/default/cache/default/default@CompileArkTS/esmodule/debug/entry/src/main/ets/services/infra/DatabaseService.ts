import { Service } from "@normalized:N&&&neo/Index&0.0.1";
export class DatabaseService extends Service {
    override tag = 'DatabaseService';
    constructor() { super([]); }
    private tables: Map<string, Map<string, Object>> = new Map();
    override init(): void { }
    async load(): Promise<boolean> {
        // Create mock tables
        const tableNames = ['users', 'conversations', 'messages', 'moments', 'contacts', 'gifts'];
        for (const name of tableNames) {
            this.tables.set(name, new Map());
        }
        console.info('[Database] All tables created');
        return true;
    }
    getTable(name: string): Map<string, Object> | undefined {
        return this.tables.get(name);
    }
    async insert(table: string, key: string, data: Object): Promise<void> {
        const t = this.tables.get(table);
        if (t) {
            t.set(key, data);
        }
    }
    async query(table: string, key: string): Promise<Object | undefined> {
        return this.tables.get(table)?.get(key);
    }
    async delete(table: string, key: string): Promise<boolean> {
        return this.tables.get(table)?.delete(key) ?? false;
    }
    async queryAll(table: string): Promise<Object[]> {
        const t = this.tables.get(table);
        if (!t)
            return [];
        return Array.from(t.values());
    }
}
