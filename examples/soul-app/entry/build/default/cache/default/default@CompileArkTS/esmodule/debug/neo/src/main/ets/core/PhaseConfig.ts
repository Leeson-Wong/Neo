/**
 * 阶段配置接口
 * 用于定义 Service 加载阶段的配置
 */
export interface PhaseConfig {
    name: string; // 阶段名称,用于标识和日志
    priority: number; // 优先级,数字越小越先加载
    waitForComplete: boolean; // 是否等待该阶段所有节点完成才进入下一阶段
    description?: string; // 阶段描述(可选)
}
/**
 * 阶段类
 * 封装阶段配置,提供阶段管理能力
 */
export class Phase {
    name: string;
    priority: number;
    waitForComplete: boolean;
    description: string;
    constructor(config: PhaseConfig) {
        this.name = config.name;
        this.priority = config.priority;
        this.waitForComplete = config.waitForComplete;
        this.description = config.description ?? '';
    }
    /**
     * 判断两个阶段是否相同
     */
    equals(other: Phase): boolean {
        return this.name === other.name && this.priority === other.priority;
    }
    /**
     * 转换为字符串表示
     */
    toString(): string {
        return `Phase[${this.name}, priority=${this.priority}, waitForComplete=${this.waitForComplete}]`;
    }
}
/**
 * 阶段比较器
 * 用于排序阶段列表
 */
export function comparePhases(a: Phase, b: Phase): number {
    return a.priority - b.priority;
}
