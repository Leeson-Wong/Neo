import type { Observable } from "./Observable";
/**
 * StateBinder — Service 数据 → ArkUI @State 响应式桥
 */
export class StateBinder {
    /**
     * 将 Service 的 Observable 绑定到 ArkUI 组件的 @State 属性
     */
    static bind<T>(observable: Observable<T>, component: Object, stateKey: string): () => void {
        const record = component as Record<string, Object>;
        // 初始化：把当前值写入 @State
        try {
            record[stateKey] = observable.getValue() as Object;
        }
        catch (e) {
            console.error(`[StateBinder] Initial value set failed for '${stateKey}'`, e);
        }
        // 监听变更
        const unlisten = observable.onChange((newValue: T) => {
            try {
                record[stateKey] = newValue as Object;
            }
            catch (e) {
                console.error(`[StateBinder] Update failed for '${stateKey}'`, e);
            }
        });
        return unlisten;
    }
    /**
     * 批量绑定多个 Observable → @State
     * 用法:
     *   StateBinder.bindAll([
     *     () => StateBinder.bind(obs1, this, 'key1'),
     *     () => StateBinder.bind(obs2, this, 'key2'),
     *   ])
     */
    static bindAll(bindingFactories: Array<() => () => void>): () => void {
        const unbindFns = bindingFactories.map(factory => factory());
        return () => {
            unbindFns.forEach(fn => fn());
        };
    }
}
