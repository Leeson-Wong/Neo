# neo 架构准则 (v0.2.0)

## 1. 核心定位

**neo** 是鸿蒙生态的 Koin + Spring 精华 — 轻量 DI 框架 + 实用生态模块。

核心原则：
- **控制反转**：UI 仅负责渲染，业务逻辑在 Service 层
- **模块化**：NeoModule 可组合，模块间故障隔离
- **响应式**：StateBinder 桥接 Service 数据与 ArkUI @State
- **零代码生成**：运行时 DI，无编译期代码生成

## 2. 架构分层

```
pages/          → ArkUI 组件（@Component + @State + StateBinder）
domain/         → 业务 Service（extends Service，持有 Observable）
infra/          → 基础设施（DataRepository / ConfigService / EventBus）
core/           → 框架核心（ServiceManager / Module / Scope / StateBinder）
```

依赖方向：pages → domain → infra → core（单向，禁止反向引用）

## 3. 模块系统

### 3.1 Service 契约
- 继承 `Service` 抽象类
- 实现 `init()` / `load()` / `unload()` 生命周期
- 通过构造函数 `depServices` 声明依赖
- `load()` / `unload()` 返回 `false` 或抛错 = 失败（`FAILED`）：框架打日志、不启动依赖它的服务，不会卡住启动
- 公开 API 里的上下文类型写 `common.Context`（来自 `@kit.AbilityKit`），不用全局的 `Context`：打成 HAR 后全局类型不带过去，使用方会被推成 `any`

### 3.2 NeoModule
```typescript
const module = new NeoModule('Name', [
  { tag: 'Svc', phase: GLOBAL_PHASE, factory: () => new Svc([]) },
])
module.validate()  // 检测循环依赖、缺失依赖
module.merge(otherModule)  // 组合
```

### 3.3 多阶段加载
| 阶段 | 优先级 | 策略 | 用途 |
|------|--------|------|------|
| GLOBAL | 10 | 串行等待 | 基础设施 |
| BUSINESS | 20 | 串行等待 | 核心业务 |
| FEATURE | 30 | 并行触发 | 功能服务 |
| LAZY | 40 | 并行触发 | 非关键服务 |

## 4. StateBinder 模式

Service 层持有 `Observable<T>`（顶层导出），页面通过 `StateBinder.bind()` 绑定。

```typescript
// Service 端
import { Observable } from 'neo'

class UserService extends Service {
  private userObs = new Observable<User[]>([])
  getUserObservable() { return this.userObs }
}

// 页面端
StateBinder.bind<User[]>(service.getUserObservable(), this as Object, 'userList')
```

**这是 neo 的核心差异化价值**：Service 数据变更自动触发 ArkUI 刷新。

## 5. Scope 生命周期

```typescript
const scope = scopeManager.createScope('PageName')
scope.bindTo(this)  // aboutToDisappear 自动 close
```

## 6. 基础设施层

| 模块 | 用途 |
|------|------|
| DataRepository | 统一 CRUD（Preferences/RDB/Memory） |
| ConfigService | rawfile JSON 配置 + 点号路径访问 |
| ProfileManager | 多环境 dev/staging/prod 切换 |
| EventBus | 发布/订阅事件总线 |
| CacheService | 内存 LRU + TTL 缓存 |
| SchedulerService | 定时任务调度 |
| InterceptorChain | AOP 拦截器链 |
| ValidationService | 数据校验 |
| ThemeManager | Design Token + 暗色模式 |

## 7. 设计决策

- **不用代码生成**：运行时 DI，避免编译依赖
- **不用泛型箭头函数**：ArkTS 兼容
- **不用对象展开运算符**：ArkTS 不支持 `...`
- **单例管理**：serviceManager / scopeManager / eventBus / themeManager 全局唯一
- **Map 保持插入顺序**：用于 LRU 缓存淘汰

## 8. 禁止事项

- 禁止 Service 之间循环依赖
- 禁止跨层反向引用（core 不引用 infra/domain/pages）
- 禁止 ArkTS 不支持的语法（展开运算符、泛型箭头函数）
- 禁止在 @Component 中直接写数据库读写/定时器逻辑

## 9. 贡献指南

1. 新模块放在 `infra/` 下对应子目录
2. 导出通过 `Index.ets` barrel
3. 遵循 Service 基类的生命周期约定
4. 提供 MemoryRepository / Mock 实现方便测试
