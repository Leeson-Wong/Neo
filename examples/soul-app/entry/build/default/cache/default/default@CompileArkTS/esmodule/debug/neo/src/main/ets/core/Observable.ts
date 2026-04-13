/**
 * Observable — 可观察数据源
 *
 * Service 持有 Observable，UI 通过 StateBinder.bind() 监听变更。
 * 从 StateBinder 中提取为独立类，以兼容 ArkTS（不支持 static class 表达式）。
 */
export class Observable<T> {
    private value_: T;
    private listeners: Set<(value: T) => void> = new Set();
    constructor(initialValue: T) {
        this.value_ = initialValue;
    }
    getValue(): T {
        return this.value_;
    }
    setValue(newValue: T): void {
        if (this.value_ === newValue) {
            return;
        }
        this.value_ = newValue;
        this.notify();
    }
    onChange(listener: (value: T) => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }
    private notify(): void {
        this.listeners.forEach(fn => {
            try {
                fn(this.value_);
            }
            catch (e) {
                console.error('[Observable] Listener error', e);
            }
        });
    }
}
