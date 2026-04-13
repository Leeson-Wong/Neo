import { AppPropagation } from "./AppPropagation";
import { Phase } from "./PhaseConfig";

/**
 * 业务入口单元——场景 当前可以想到的场景有：首页、通话、会议、
 * 功能的最小集，初始化功能模块集合是整体应用初始化树的子树
 * 在不同设备商上，相同场景的表现形式不同，故包含的功能集合页不同
 *
 * 使用 Phase 配置支持灵活的阶段加载策略
 */
export interface Scene {
  phase: Phase                // 阶段配置,决定加载顺序和等待策略
  sceneList: AppPropagation[] // 该阶段包含的服务列表
}