# Changelog

## [0.2.0] — 2026-12-12

### Fixed
- **HAR 的声明文件里 `Context` 不是自包含的** — `Service` / `AppPropagation` / `ServiceManager` / `NeoModule` 以及 infra 的 9 个公开类型，统一改成显式的 `common.Context`（使用方那边裸 `Context` 曾被推成 `any`）
- **`load()` / `unload()` 失败会把启动卡死** — 返回 false 或抛错现在标成 `FAILED`、打 error 日志并唤醒等它的服务，`loginCallback()` / `logoutCallback()` 不会一直挂起
- **循环依赖导致栈溢出** — 登录和登出时检测依赖环，报出 `Circular dependency detected: A -> B -> A`
- **重复调用 `loginCallback()` 时阶段不再等待** — 进入加载前先撤掉旧的 WORKING 标记
- **`Scope.bindTo()` 丢失页面的 `this`** — 页面自己的 `aboutToDisappear` 现在带着正确的 `this` 被调用，钩子用完即撤
- **`scripts/publish.sh` 升错了清单** — 改成升真正发布的 `neo/oh-package.json5`

### Changed
- `load()` 返回 false 现在是这次登录的终态（`FAILED`）。需要“稍后才就绪”的服务，请在 `load()` 里等到就绪再返回 true
- 「需要等待」的阶段里有服务没变成 WORKING 时，后面的阶段不再触发并打 error 日志（以前是无限挂起，后面的阶段同样不会触发）
- 卸载是尽量而为：某个服务卸载失败，不挡其他服务释放资源
- `Service.reload()` 返回 `Promise<void>`，重新加载完才 resolve；卸载失败则不再加载
- `Scope.register()` 给还没有上下文的服务补上上下文并执行 `init()`；`Scope.close()` 走 `logoutCallback()`
- `NeoModule.validate()` 新增重复 tag 检测；声明的 tag 与服务自己的 tag 不一致时打 error 日志
- `NeoModule.load(context)` 的 `context` 参数现在有用：ServiceManager 还没有上下文时先注册

### Added
- `ServiceLifeCycle.FAILED`、`serviceManager.getFailedTags()`
- `serviceManager.slowWarningMs`（默认 10000）：等服务变状态超时，就打 warning 指出卡在谁身上
- core 逻辑测试 `node scripts/test-core.mjs`，不需要设备

## [0.1.0] — 2026-04-14

### Added
- **NeoModule** — Koin 式可组合模块系统，支持 `merge()`、`validate()`、`load()`
- **Scope** — 页面级作用域，绑定 aboutToAppear/aboutDisappear 生命周期
- **StateBinder** — Service→@State 响应式桥，neo 核心差异化功能
- **Observable** — 顶层导出的响应式数据容器
- **DataRepository** — 抽象数据访问层
  - PreferenceRepository（@ohos.data.preferences KV 存储）
  - RdbRepository（@ohos.data.relationalStore SQLite）
  - MemoryRepository（内存实现，测试用）
- **ConfigService** — rawfile JSON 配置加载 + 点号路径访问 + 热更新
- **ProfileManager** — 多环境 Profile 管理（dev/staging/prod）
- **EventBus** — 发布/订阅事件总线（on/emit/off/once）
- **CacheService** — 内存 LRU + TTL 缓存
- **SchedulerService** — 定时任务调度（interval/once）
- **InterceptorChain** — AOP 拦截器链
  - LogInterceptor（日志）
  - PerfInterceptor（性能监控）
  - ErrorInterceptor（错误处理）
- **ValidationService** — 数据校验框架
- **ConverterService** — 类型转换服务
- **SerializationService** — 统一序列化（支持自定义类型）
- **TestHarness** — 测试工具集（MockServiceManager / MockContext）
- **Theme** — Design Token 系统（颜色/排版/间距/圆角）
- **ThemeManager** — 主题切换 + 暗色模式 + 自定义主题注册
- **LogService** — 统一日志服务（分级 + 模块标签）
- **oh-package.json5** — OHPM 包配置
- **Index.ets** — Barrel export
- **soul-app** — Soul 风格社交 App 示例（27 services, 10 pages）
- **quiz-app** — 简单问答 App 示例

### Fixed
- DefaultPhases: `||` 短路 bug 修复，改为数组 `[GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE]`
- ServiceManager: 导出 class 本身（用于类型引用）
- ServiceManager: 新增 `loadModule()` 方法
