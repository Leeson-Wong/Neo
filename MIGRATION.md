# Migration Guide — 迁移到 ark-layer v0.3

本文档指导你将现有 HarmonyOS 应用迁移到 ark-layer 框架。

## Step 1: 安装 ark-layer

将 ark-layer 源码复制到项目中（或通过 OHPM 安装）：

```
your-project/ets/
├── ark-layer/    ← 放在这里
├── pages/
├── domain/
└── infra/
```

## Step 2: 提取 Service

将散落在 `@Component` 中的业务逻辑提取到 Service 类中。

### Before:
```typescript
@Entry
@Component
struct Index {
  @State users: User[] = []
  private dbHelper: DatabaseHelper = new DatabaseHelper()

  aboutToAppear() {
    this.dbHelper.query('SELECT * FROM users').then(rows => {
      this.users = rows
    })
  }
}
```

### After:
```typescript
// domain/UserService.ets
class UserService extends Service {
  private users: User[] = []
  private userObs = new StateBinder.Observable<User[]>([])

  getUserObservable() { return this.userObs }

  async load(): Promise<boolean> {
    const db = serviceManager.get<DatabaseService>('DatabaseService')!
    this.users = await db.query('SELECT * FROM users')
    this.userObs.setValue(this.users)
    return true
  }
}

// pages/Index.ets
@Entry
@Component
struct Index {
  @State users: User[] = []

  aboutToAppear() {
    const userService = serviceManager.get<UserService>('UserService')!
    StateBinder.bind(userService.getUserObservable(), this, 'users')
  }
}
```

## Step 3: 声明模块

```typescript
// AppModule.ets
const appModule = new ArkLayerModule('App', [
  { tag: 'DatabaseService', phase: GLOBAL_PHASE, factory: () => new DatabaseService([]) },
  { tag: 'UserService', phase: BUSINESS_PHASE, factory: () => new UserService([]),
    dependencies: ['DatabaseService'] },
])

// 在 EntryAbility.onCreate 中:
serviceManager.register(context)
serviceManager.loadModule(appModule)
await serviceManager.loginCallback()
```

## Step 4: 替换数据访问

### Before (直接使用 Preferences):
```typescript
const prefs = await preferences.getPreferences(context, 'settings')
await prefs.put('theme', 'dark')
```

### After (DataRepository):
```typescript
const repo = new PreferenceRepository<ThemeConfig>('settings', context)
await repo.save('theme', { mode: 'dark' })
```

## Step 5: 替换事件通信

### Before (直接回调):
```typescript
// ServiceA
onUserLogin(callback: (user: User) => void) {
  this.loginCallback = callback
}

// ServiceB
serviceA.onUserLogin((user) => { ... })
```

### After (EventBus):
```typescript
// ServiceA
eventBus.emit('user:login', user as Object)

// ServiceB
eventBus.on('user:login', (payload) => { ... })
```

## Step 6: 添加 Scope

为页面添加生命周期管理：

```typescript
@Entry
@Component
struct SettingsPage {
  private scope: Scope | undefined

  aboutToAppear() {
    this.scope = scopeManager.createScope('SettingsPage')
    this.scope.bindTo(this)
  }
}
```

## Step 7: 主题系统

### Before (硬编码颜色):
```typescript
Text('Hello').fontColor('#1A73E8').fontSize(16)
```

### After (Design Token):
```typescript
const tokens = themeManager.current()
Text('Hello').fontColor(tokens.colors.primary).fontSize(tokens.typography.body.fontSize)
```

## 常见问题

### Q: 必须一次性迁移吗？
A: 不需要。ark-layer 的 ServiceManager 兼容旧的 `load(scene)` 方式，你可以逐步迁移。

### Q: StateBinder 和 @Watch 有什么区别？
A: `@Watch` 只能监听 ArkUI 自身的 @State 变化。StateBinder 桥接的是 Service 层的数据变更，这是 @Watch 做不到的。

### Q: 可以不用 Module，直接用 Scene 吗？
A: 可以。`serviceManager.load(scene)` 仍然可用。Module 只是更优雅的封装。
