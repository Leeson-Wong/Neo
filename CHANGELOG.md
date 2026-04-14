# Changelog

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
