export enum ServiceLifeCycle {
  NONE,
  INITIALIZED,
  WORKING,
  /**
   * load() 或 unload() 返回 false、抛错。
   * 依赖它的服务不会被启动；下次登录时从 INITIALIZED 重新开始。
   */
  FAILED
}
