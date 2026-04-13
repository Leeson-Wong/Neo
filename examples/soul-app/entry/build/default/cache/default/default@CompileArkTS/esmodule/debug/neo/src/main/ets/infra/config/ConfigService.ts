import type resourceManager from "@ohos:resourceManager";
/**
 * ConfigService — 从 rawfile 加载 JSON 配置，提供点号路径访问
 *
 * 对标 Spring @Value / @ConfigurationProperties
 *
 * 用法:
 *   const config = new ConfigService(context)
 *   await config.load('config.json')
 *
 *   const dbHost = config.get<string>('database.host')        // 'localhost'
 *   const dbPort = config.get<number>('database.port', 3306)  // 3306 (带默认值)
 *   const debug  = config.getBoolean('app.debug', false)
 *
 * rawfile/config.json:
 *   {
 *     "database": { "host": "localhost", "port": 3306 },
 *     "app": { "debug": true }
 *   }
 */
export class ConfigService {
    private context: Context;
    private configData: Record<string, Object> = {};
    private loadedFiles: Set<string> = new Set();
    constructor(context: Context) {
        this.context = context;
    }
    /**
     * 从 rawfile 加载 JSON 配置文件
     * 可以多次调用加载不同文件，数据会合并
     */
    async load(fileName: string): Promise<void> {
        try {
            const resMgr: resourceManager.ResourceManager = this.context.resourceManager;
            const content = await resMgr.getRawFileContent(fileName);
            const text = String.fromCharCode(...content);
            const data = JSON.parse(text) as Record<string, Object>;
            this.mergeConfig(data);
            this.loadedFiles.add(fileName);
            console.info(`[ConfigService] Loaded config: ${fileName}`);
        }
        catch (e) {
            console.error(`[ConfigService] Failed to load config '${fileName}':`, e);
            throw new Error(`Failed to load config '${fileName}'`);
        }
    }
    /**
     * 直接注入配置数据（用于测试或运行时动态配置）
     */
    loadFromObject(data: Record<string, Object>): void {
        this.mergeConfig(data);
    }
    /**
     * 点号路径获取配置值
     * config.get('database.host') → 'localhost'
     * config.get('database.port', 3306) → 3306 (带默认值)
     */
    get<T>(path: string, defaultValue?: T): T | undefined {
        const keys = path.split('.');
        let current: Object = this.configData;
        for (const key of keys) {
            if (current === null || current === undefined || typeof current !== 'object') {
                return defaultValue;
            }
            const obj = current as Record<string, Object>;
            const objKeys = Object.keys(obj);
            if (!objKeys.includes(key)) {
                return defaultValue;
            }
            current = obj[key];
        }
        return current as T;
    }
    /**
     * 获取字符串配置
     */
    getString(path: string, defaultValue: string = ''): string {
        return this.get<string>(path, defaultValue) ?? defaultValue;
    }
    /**
     * 获取数字配置
     */
    getNumber(path: string, defaultValue: number = 0): number {
        const val = this.get<number>(path);
        return val !== undefined ? val : defaultValue;
    }
    /**
     * 获取布尔配置
     */
    getBoolean(path: string, defaultValue: boolean = false): boolean {
        const val = this.get<boolean>(path);
        return val !== undefined ? val : defaultValue;
    }
    /**
     * 获取整个配置对象
     */
    getAll(): Record<string, Object> {
        return this.configData;
    }
    /**
     * 设置运行时配置（覆盖或新增）
     * 用于 Profile 切换后热更新
     */
    set(path: string, value: Object): void {
        const keys = path.split('.');
        let current: Record<string, Object> = this.configData;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!Object.keys(current).includes(key) || typeof current[key] !== 'object') {
                const emptyRecord: Record<string, Object> = {};
                current[key] = emptyRecord as Object;
            }
            current = current[key] as Record<string, Object>;
        }
        current[keys[keys.length - 1]] = value;
    }
    /**
     * 判断配置路径是否存在
     */
    has(path: string): boolean {
        return this.get<Object>(path) !== undefined;
    }
    private mergeConfig(data: Record<string, Object>): void {
        this.configData = this.deepMerge(this.configData, data) as Record<string, Object>;
    }
    private deepMerge(target: Object, source: Object): Object {
        const tgt = target as Record<string, Object>;
        const result: Record<string, Object> = {};
        // Manual copy of target
        for (const key of Object.keys(tgt)) {
            result[key] = tgt[key];
        }
        const src = source as Record<string, Object>;
        for (const key of Object.keys(src)) {
            if (src[key] !== null && typeof src[key] === 'object' && !Array.isArray(src[key])) {
                if (result[key] !== null && typeof result[key] === 'object' && !Array.isArray(result[key])) {
                    result[key] = this.deepMerge(result[key], src[key]);
                }
                else {
                    result[key] = src[key];
                }
            }
            else {
                result[key] = src[key];
            }
        }
        return result as Object;
    }
}
