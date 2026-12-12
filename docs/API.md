# API Reference — neo v0.2.0

## Core

### Observable<T>
```
constructor(initialValue: T)
getValue(): T
setValue(newValue: T): void
onChange(listener: (value: T) => void): () => void
```

### ServiceLifeCycle
```
NONE            // 还没注册
INITIALIZED     // 已注册（init 已执行），未加载 / 已卸载
WORKING         // load() 返回 true
FAILED          // load() 或 unload() 返回 false / 抛错
```

### Service (abstract class)
```
constructor(services: Service[])
tag: string                           // 默认取类名；正式项目建议显式声明
context: common.Context | undefined
depServices: AppPropagation[]
register: (cxt: common.Context) => void    // 箭头函数属性，非方法
init(): void
load(): Promise<boolean>              // 返回 false = 加载失败（FAILED）
unload(): Promise<boolean>            // 返回 false = 卸载失败（FAILED）
reload(): Promise<void>               // 先卸载再加载，都结束才 resolve
loginCallback(): Promise<void>        // 不会 reject
logoutCallback(): Promise<void>       // 不会 reject
```

### ServiceManager (singleton: `serviceManager`)
```
register(cxt: common.Context): void
load(scene: Scene): void
loadModule(module: NeoModule): void
loginCallback(): Promise<void>        // 不会 reject，也不会一直挂起
logoutCallback(): Promise<void>
get<T>(tag: string): T | undefined
ready(node: AppPropagation): boolean
getFailedTags(): string[]             // 处于 FAILED 的服务 tag
refreshNode(node: AppPropagation, lifecycle: ServiceLifeCycle): void
reset(): void
slowWarningMs: number                 // 默认 10000；等一个服务超时后打 warning，<= 0 关闭
```

登录时的失败处理：
- 某个服务 `load()` 失败 → 标成 `FAILED`、打 error 日志；依赖它的服务不会被启动
- 「需要等待」的阶段（`waitForComplete: true`）里有服务没变成 WORKING → 后面的阶段不再触发
- 不需要等待的阶段里失败 → 只打日志，不挡后面的阶段

### NeoModule
```
constructor(name: string, declarations: ModuleDeclaration[])
readonly name: string
readonly declarations: ModuleDeclaration[]
merge(other: NeoModule): NeoModule
validate(): string[]                  // 重复 tag、缺失依赖、循环依赖
load(context?: common.Context): void  // ServiceManager 还没有上下文时，先用 context 注册
```

### ModuleDeclaration
```
tag: string
phase: Phase
factory: () => AppPropagation
dependencies?: string[]
```

声明的 `tag` 要和服务自己的 `tag` 一致（`serviceManager.get()` 以服务自己的 tag 为键），不一致时加载会打 error 日志。

### Scope
```
readonly id: string
register(service: AppPropagation): void   // 服务还没有上下文时，补上 ServiceManager 的上下文并执行 init()
get<T>(tag: string): T | undefined
getGlobal<T>(tag: string): T | undefined
isActive(): boolean
close(): Promise<void>                    // 走 logoutCallback()，不会 reject
bindTo(page: { aboutToDisappear?: () => void }): void
```

`bindTo()` 接管页面的 `aboutToDisappear`：触发时先关闭作用域，再调用页面原来的 `aboutToDisappear`（`this` 是页面自己），然后这个钩子自行撤销。

### ScopeManager (singleton: `scopeManager`)
```
createScope(id: string): Scope
getScope(id: string): Scope | undefined
removeScope(id: string): Promise<void>
cleanup(): void
activeCount(): number
```

### StateBinder
```
static bind<T>(observable, component, stateKey): () => void
static bindAll(bindingFactories: Array<() => () => void>): () => void
```

### InterceptorChain
```
constructor(interceptors?: Interceptor[])
add(interceptor): InterceptorChain
execute<T>(serviceName, methodName, target, args?): Promise<T>
size(): number
```

### Interceptor (interface)
```
readonly name: string
before(context: InterceptorContext): boolean
after(context: InterceptorContext, result: Object): void
onError(context: InterceptorContext, error: Error): boolean
```

## Infra

### PreferenceRepository<T>
```
constructor(storeName: string, context: Context)
save(id: string, entity: T): Promise<void>
saveAll(entities: Array<{id: string, data: T}>): Promise<void>
findById(id: string): Promise<T | undefined>
findAll(): Promise<T[]>
deleteById(id: string): Promise<void>
deleteAll(): Promise<void>
count(): Promise<number>
existsById(id: string): Promise<boolean>
```

### RdbRepository<T>
```
constructor(storeName, tableName, context, createSql)
// Same CRUD interface as PreferenceRepository
```

### MemoryRepository<T>
```
constructor()
// Same CRUD interface, no Context needed
```

### NetworkRepository<T>
```
constructor(config: NetworkConfig)
// NetworkConfig: { baseUrl, headers?, timeout? }
// Same CRUD interface, backed by HTTP
```

### CompositeRepository<T>
```
constructor(config: CompositeConfig<T>)
// CompositeConfig: { memory?, local?, remote?, writeThrough?, ttl? }
// Multi-tier: memory → local → remote read-through
```

### ConfigService
```
constructor(context: Context)
load(fileName: string): Promise<void>
loadFromObject(data): void
get<T>(path: string, defaultValue?): T | undefined
getString(path, defaultValue?): string
getNumber(path, defaultValue?): number
getBoolean(path, defaultValue?): boolean
getAll(): Record<string, Object>
set(path: string, value: Object): void
has(path: string): boolean
```

### ProfileManager
```
constructor(context: Context)
loadProfiles(profileFiles: Record<string, string>): Promise<void>
setActiveProfile(profile: string): void
getActiveProfile(): string
getConfig(): ConfigService
getAvailableProfiles(): string[]
```

### EventBus (singleton: `eventBus`)
```
on(event: string, callback: EventCallback): () => void
once(event: string, callback: EventCallback): () => void
emit(event: string, payload?: Object): void
off(event: string, callback: EventCallback): void
offAll(event: string): void
listenerCount(event: string): number
getLastEvent(event: string): Object | undefined
clear(): void
```

### CacheService
```
constructor(maxSize?: number, defaultTtl?: number)
set<T>(key: string, value: T, ttlMs?: number): void
get<T>(key: string): T | undefined
getOrLoad<T>(key, loader, ttlMs?): Promise<T>
delete(key: string): boolean
has(key: string): boolean
clear(): void
evictExpired(): number
size(): number
```

### SchedulerService
```
scheduleInterval(name, intervalMs, callback): string
scheduleOnce(name, delayMs, callback): string
cancel(name: string): boolean
cancelAll(): void
isRunning(name: string): boolean
runningCount(): number
getRunningJobs(): string[]
```

### ValidationService
```
addRule(field: string, rule: ValidationRule): ValidationService
addRules(rules: Record<string, ValidationRule>): ValidationService
validate(data: Record<string, Object>): ValidationError[]
validateField(field, value, rule): ValidationError | undefined
clear(): void
```

### ConverterService
```
register(fromType, toType, converter): ConverterService
convert(value: Object, toType: string): Object
tryConvert(value: Object, toType: string): Object | undefined
registerBuiltins(): ConverterService
```

### SerializationService
```
constructor(typeKey?: string)
register(typeName, serializer): SerializationService
stringify(value, replacer?, space?): string
parse<T>(json: string): T
registerBuiltins(): SerializationService
```

### RetryPolicy
```
constructor(config: Partial<RetryConfig>)
execute<T>(fn: () => Promise<T>): Promise<T>
getState(): CircuitState
getConsecutiveFailures(): number
reset(): void
```

### CoroutineScope
```
constructor(scope: Scope)
launch(task: () => Promise<void>): string
launchWithTimeout(task, timeoutMs): string
cancel(taskId: string): boolean
cancelAll(): void
isCancelled(): boolean
activeTaskCount(): number
joinAll(): Promise<void>
getScope(): Scope
```

### LifecycleService
```
onAppCreate(context: Context): Promise<void>
onAppForeground(): Promise<void>
onAppBackground(): Promise<void>
onAppDestroy(): Promise<void>
isAppForeground(): boolean
getTimeSinceLastForeground(): number
```

### LocalizationService
```
constructor(context: Context)
load(lang: string): Promise<void>
t(path: string, params?: Record<string, string>): string
switchLang(lang: string): Promise<void>
getCurrentLang(): string
observe(): Observable
getAvailableLanguages(): string[]
```

### NotificationService
```
requestPermission(): Promise<boolean>
isPermissionGranted(): Promise<boolean>
show(config: NotifyConfig): Promise<void>
cancel(id: number): Promise<void>
cancelAll(): Promise<void>
```

### AnalyticsService
```
constructor(maxQueueSize?, flushInterval?)
addBackend(backend: AnalyticsBackend): AnalyticsService
track(name: string, params?): void
flush(): Promise<void>
startAutoFlush(): void
stopAutoFlush(): void
queueSize(): number
newSession(): string
```

### StorageService
```
constructor(storeName: string, context: Context)
init(): Promise<void>
set(key, value: string): Promise<void>
getString(key, defaultValue?): Promise<string>
getInt(key, defaultValue?): Promise<number>
getBoolean(key, defaultValue?): Promise<boolean>
setJson<T>(key, value: T): Promise<void>
getJson<T>(key, defaultValue?): Promise<T | undefined>
remove(key): Promise<void>
contains(key): Promise<boolean>
clear(): Promise<void>
registerMigration(fromVersion, toVersion, fn): void
```

### PermissionService
```
constructor(context: Context)
check(permission: string): Promise<boolean>
request(permission: string): Promise<boolean>
requestAll(permissions: string[]): Promise<Record<string, boolean>>
checkAll(permissions: string[]): Promise<boolean>
clearCache(): void
```

## Theme

### ThemeManager (singleton: `themeManager`)
```
current(): ThemeTokens
currentThemeName(): string
isDarkMode(): boolean
setDarkMode(dark: boolean): void
registerTheme(name: string, tokens: ThemeTokens): void
applyTheme(name: string): void
observe(): Observable
getAvailableThemes(): string[]
```

### ThemeTokens
```
colors: ColorTokens
typography: TypographyTokens
spacing: SpacingTokens
radius: RadiusTokens
```

## Test

### TestHarness
```
getMockManager(): MockServiceManager
getMockContext(): MockContext
registerMock(tag, service): void
assertLifecycle(tag, expected): boolean
assertRegistered(tag): boolean
reset(): void
```

### LogInterceptor / PerfInterceptor / ErrorInterceptor
Built-in interceptors for InterceptorChain.

### LogService
```
constructor(tag: string, level?: LogLevel)
debug(message, ...args): void
info(message, ...args): void
warn(message, ...args): void
error(message, ...args): void
static setGlobalLevel(level: LogLevel): void
```

### LogLevel (enum)
```
DEBUG = 0, INFO = 1, WARN = 2, ERROR = 3, NONE = 99
```
