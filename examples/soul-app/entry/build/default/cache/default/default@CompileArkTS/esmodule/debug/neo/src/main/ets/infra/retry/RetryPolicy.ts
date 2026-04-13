/**
 * RetryPolicy — 可配置重试策略 + 熔断器
 *
 * 用法:
 *   const retry = new RetryPolicy({
 *     maxRetries: 3,
 *     baseDelay: 1000,
 *     maxDelay: 30000,
 *     backoffMultiplier: 2,
 *   })
 *
 *   const result = await retry.execute(() => fetchFromNetwork())
 *
 *   // 熔断器状态
 *   retry.getState()  // CLOSED | OPEN | HALF_OPEN
 */
export interface RetryConfig {
    maxRetries: number; // 最大重试次数
    baseDelay: number; // 基础延迟（ms）
    maxDelay: number; // 最大延迟（ms）
    backoffMultiplier: number; // 退避倍数
    retryableErrors: string[]; // 可重试的错误类型
    circuitThreshold: number; // 熔断阈值（连续失败次数）
    circuitResetTime: number; // 熔断恢复时间（ms）
}
export enum CircuitState {
    CLOSED = // 正常
     0,
    OPEN = // 熔断（拒绝请求）
     1,
    HALF_OPEN = 2 // 半开（试探性放行一个请求）
}
export class RetryPolicy {
    private config: RetryConfig;
    private consecutiveFailures: number = 0;
    private circuitState: CircuitState = CircuitState.CLOSED;
    private lastFailureTime: number = 0;
    constructor(config: RetryConfig) {
        this.config = {
            maxRetries: config.maxRetries,
            baseDelay: config.baseDelay ?? 1000,
            maxDelay: config.maxDelay ?? 30000,
            backoffMultiplier: config.backoffMultiplier ?? 2,
            retryableErrors: config.retryableErrors,
            circuitThreshold: config.circuitThreshold ?? 5,
            circuitResetTime: config.circuitResetTime ?? 60000,
        };
    }
    /**
     * 执行带重试的操作
     */
    async execute<T>(fn: () => Promise<T>): Promise<T> {
        // 熔断检查
        if (this.circuitState === CircuitState.OPEN) {
            const elapsed = Date.now() - this.lastFailureTime;
            if (elapsed < this.config.circuitResetTime!) {
                throw new Error(`[RetryPolicy] Circuit is OPEN. Retry after ${this.config.circuitResetTime! - elapsed}ms`);
            }
            // 超过恢复时间，进入半开状态
            this.circuitState = CircuitState.HALF_OPEN;
        }
        let lastError: Error = new Error('Unknown error');
        for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
            try {
                const result = await fn();
                this.onSuccess();
                return result;
            }
            catch (e) {
                lastError = e as Error;
                // 检查是否可重试
                if (!this.isRetryable(lastError) || attempt >= this.config.maxRetries) {
                    this.onFailure();
                    throw lastError;
                }
                // 指数退避
                const delay = Math.min(this.config.baseDelay * Math.pow(this.config.backoffMultiplier, attempt), this.config.maxDelay);
                console.warn(`[RetryPolicy] Attempt ${attempt + 1}/${this.config.maxRetries} failed, retrying in ${delay}ms: ${lastError.message}`);
                await this.sleep(delay);
            }
        }
        throw lastError;
    }
    /**
     * 获取熔断器状态
     */
    getState(): CircuitState {
        return this.circuitState;
    }
    /**
     * 获取连续失败次数
     */
    getConsecutiveFailures(): number {
        return this.consecutiveFailures;
    }
    /**
     * 手动重置熔断器
     */
    reset(): void {
        this.consecutiveFailures = 0;
        this.circuitState = CircuitState.CLOSED;
    }
    private onSuccess(): void {
        this.consecutiveFailures = 0;
        this.circuitState = CircuitState.CLOSED;
    }
    private onFailure(): void {
        this.consecutiveFailures++;
        this.lastFailureTime = Date.now();
        if (this.consecutiveFailures >= this.config.circuitThreshold!) {
            this.circuitState = CircuitState.OPEN;
            console.error(`[RetryPolicy] Circuit OPEN after ${this.consecutiveFailures} consecutive failures`);
        }
    }
    private isRetryable(error: Error): boolean {
        if (!this.config.retryableErrors || this.config.retryableErrors.length === 0) {
            return true; // 默认所有错误都可重试
        }
        return this.config.retryableErrors.some(pattern => error.message.includes(pattern) || error.name.includes(pattern));
    }
    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
