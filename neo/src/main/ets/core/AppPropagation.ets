import { common } from '@kit.AbilityKit'

/**
 * 显式写成 common.Context，而不是全局的 Context：
 * 打成 HAR 后声明文件里不会带全局类型，裸的 Context 在使用方那里会被推成 any。
 */
export interface AppPropagation {
  tag: string
  context: common.Context | undefined
  depServices: AppPropagation[]
  register: (cxt: common.Context) => void
  loginCallback: () => void
  logoutCallback: () => void
}
