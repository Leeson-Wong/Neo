/**
 * LogService — 统一日志服务
 *
 * 提供分级日志 + 模块标签 + 可配置输出
 *
 * 用法:
 *   const log = new LogService('UserService')
 *   log.info('User loaded', { id: 'u1' })
 *   log.error('Fetch failed', error)
 *   log.debug('Cache hit for key', key)   // 仅 dev 模式输出
 */
export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3,
    NONE = 99
}
export class LogService {
    private tag: string;
    private level: LogLevel;
    private static globalLevel: LogLevel = LogLevel.INFO;
    constructor(tag: string, level?: LogLevel) {
        this.tag = tag;
        this.level = level ?? LogService.globalLevel;
    }
    debug(message: string, ...args: Object[]): void {
        if (this.level <= LogLevel.DEBUG) {
            console.debug(`[D][${this.tag}] ${message}`, ...args);
        }
    }
    info(message: string, ...args: Object[]): void {
        if (this.level <= LogLevel.INFO) {
            console.info(`[I][${this.tag}] ${message}`, ...args);
        }
    }
    warn(message: string, ...args: Object[]): void {
        if (this.level <= LogLevel.WARN) {
            console.warn(`[W][${this.tag}] ${message}`, ...args);
        }
    }
    error(message: string, ...args: Object[]): void {
        if (this.level <= LogLevel.ERROR) {
            console.error(`[E][${this.tag}] ${message}`, ...args);
        }
    }
    /**
     * 设置全局日志级别（影响所有新创建的 LogService）
     */
    static setGlobalLevel(level: LogLevel): void {
        LogService.globalLevel = level;
    }
}
