import { Phase } from "@normalized:N&&&neo/src/main/ets/core/PhaseConfig&0.0.1";
import type { PhaseConfig } from "@normalized:N&&&neo/src/main/ets/core/PhaseConfig&0.0.1";
/**
 * 默认阶段配置
 * 提供常用的阶段配置,方便业务使用
 *
 * 优先级说明:
 * - 数字越小越先加载
 * - GLOBAL (10): 全局核心服务,必须最先完成
 * - BUSINESS (20): 业务核心服务,需要等待完成
 * - FEATURE (30): 功能服务,可并行加载
 * - LAZY (40): 延迟加载服务,最后加载
 */
/**
 * 全局核心阶段
 * 优先级: 10 (最高)
 * 策略: 串行等待(必须完成)
 * 用途: 基础设施、核心配置等必须最先完成的服务
 */
export const GLOBAL_PHASE = new Phase({
    name: 'GLOBAL',
    priority: 10,
    waitForComplete: true,
    description: '全局核心服务,必须最先完成加载'
});
/**
 * 业务核心阶段
 * 优先级: 20
 * 策略: 串行等待(必须完成)
 * 用途: 业务核心功能,需要等待完成后才能进入功能阶段
 */
export const BUSINESS_PHASE = new Phase({
    name: 'BUSINESS',
    priority: 20,
    waitForComplete: true,
    description: '业务核心服务,需要等待完成'
});
/**
 * 功能服务阶段
 * 优先级: 30
 * 策略: 并行触发(不等待完成)
 * 用途: 次要功能服务,可并行加载,不阻塞后续阶段
 */
export const FEATURE_PHASE = new Phase({
    name: 'FEATURE',
    priority: 30,
    waitForComplete: false,
    description: '功能服务,并行触发不等待完成'
});
/**
 * 延迟加载阶段
 * 优先级: 40 (最低)
 * 策略: 并行触发(不等待完成)
 * 用途: 非关键服务,最后加载,不影响应用启动
 */
export const LAZY_PHASE = new Phase({
    name: 'LAZY',
    priority: 40,
    waitForComplete: false,
    description: '延迟加载服务,最后触发'
});
/**
 * 预定义阶段集合
 */
export const DefaultPhases: Phase[] = [GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE];
/**
 * 创建自定义阶段
 * @param config 阶段配置
 * @returns Phase 对象
 */
export function createPhase(config: PhaseConfig): Phase {
    return new Phase(config);
}
/**
 * 批量创建阶段
 * @param configs 阶段配置数组
 * @returns Phase 对象数组
 */
export function createPhases(configs: PhaseConfig[]): Phase[] {
    return configs.map(config => new Phase(config));
}
