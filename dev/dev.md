# Neo ArkTS 开发踩坑指南

从 quiz-app 编译调试中总结，适用于所有 HarmonyOS ArkTS + Neo 框架项目。

---

## 1. Neo 框架 API 用法

### Observable 导入
```typescript
// ❌ 错误：StateBinder 上没有 Observable
import { StateBinder } from 'neo'
private obs = new StateBinder.Observable<string>('')

// ✅ 正确：Observable 是顶层导出
import { Observable } from 'neo'
private obs = new Observable<string>('')
```

### StateBinder.bind 参数类型
```typescript
// ❌ 错误：Record<string, Object> 编译不通过
StateBinder.bind(obs, this as Record<string, Object>, 'key')

// ✅ 正确：用 Object，内部自己做 cast
StateBinder.bind<string>(obs, this as Object, 'key')
```

### StateBinder.bindAll 用法
```typescript
// ❌ 错误：传对象数组
StateBinder.bindAll([
  { observable: obs, component: this as Object, stateKey: 'key' }
])

// ✅ 正确：传工厂函数数组
StateBinder.bindAll([
  () => StateBinder.bind<string>(obs, this as Object, 'key'),
])
```

### 显式泛型参数
ArkTS 不推断泛型，所有 `StateBinder.bind` 必须带泛型：
```typescript
StateBinder.bind<QuizResult[]>(obs, this as Object, 'results')
StateBinder.bind<string>(obs, this as Object, 'name')
StateBinder.bind<MyType | null>(obs, this as Object, 'item')
```

---

## 2. ArkTS 编译约束

### 禁止 any/unknown (arkts-no-any-unknown)
所有变量、参数必须有显式类型，不能用 `any` 或 `unknown`。

### 函数必须有返回类型 (arkts-no-implicit-return-types)
```typescript
// ❌ 错误
getObservable() { return this.obs }

// ✅ 正确
getObservable(): Observable<string> { return this.obs }
```

### 对象字面量必须有声明类型 (arkts-no-untyped-obj-literals)
```typescript
// ❌ 错误
eventBus.emit('event', { id: '1', name: 'test' } as Object)
const payload: Record<string, Object> = { id: '1' }

// ✅ 正确：用 Map
const payload = new Map<string, Object>()
payload.set('id', '1')
eventBus.emit('event', payload as Object)

// ✅ 正确：用已有 interface
const result: QuizResult = { id: '1', ... }
eventBus.emit('event', result as Object)
```

### 数组元素类型必须可推断 (arkts-no-noninferrable-arr-literals)
```typescript
// ❌ 错误
const items = []

// ✅ 正确
const items: MyType[] = []
```

### 泛型调用必须显式指定类型 (arkts-no-inferred-generic-params)
```typescript
// serviceManager.get 已有泛型，OK
serviceManager.get<MyService>('MyService')

// StateBinder.bind 必须带泛型
StateBinder.bind<T>(obs, this as Object, 'key')
```

---

## 3. 页面路由规则

### @Entry vs @Component
- `@Entry` + `@Component` = 独立路由页面，必须在 `main_pages.json` 注册
- `@Component` = 内嵌组件，**不能**注册到 `main_pages.json`
- **`@Entry` 组件不能作为子组件嵌入其他页面**

```typescript
// ❌ 错误：@Entry 组件嵌入 TabContent
TabContent() {
  MyEntryPage()  // 编译报错
}

// ✅ 正确：@Component 组件嵌入
TabContent() {
  MyComponentPage()
}
```

### main_pages.json 只放 @Entry 页面
```json
{
  "src": [
    "pages/Index",       // @Entry — 主页
    "pages/QuizPage",    // @Entry — 路由页
    "pages/ResultPage"   // @Entry — 路由页
    // 不要放 HomePage、HistoryPage（它们是 @Component，嵌入在 Index 中）
  ]
}
```

### 页面跳转
```typescript
import { router } from '@kit.ArkUI'

// 跳转
router.pushUrl({ url: 'pages/QuizPage' })

// 替换（不保留返回栈）
router.replaceUrl({ url: 'pages/ResultPage' })

// 返回
router.back()

// 回到首页（清空栈）
router.clear()
router.pushUrl({ url: 'pages/Index' })
```

---

## 4. 项目结构规范

### 切换测试应用
修改根目录 `build-profile.json5` 的 `modules` 中的 `entry` `srcPath`：
```json5
{
  "modules": [
    { "name": "neo", "srcPath": "./neo" },
    { "name": "entry", "srcPath": "./examples/quiz-app/entry" }  // 改这里切换
  ]
}
```

### 每个示例 app 必须有根级配置文件
```
examples/my-app/
├── build-profile.json5   # 含 targetSdkVersion
├── oh-package.json5      # "neo": "file:../../neo" 或 entry/oh-package 里引用
├── hvigorfile.ts         # export { appTasks } from '@ohos/hvigor-ohos-plugin'
├── AppScope/
└── entry/
    ├── oh-package.json5  # "neo": "file:../../../neo"
    ├── hvigorfile.ts     # export { entryTasks } from '@ohos/hvigor-ohos-plugin'
    └── src/main/
```

### build-profile.json5 必须有 targetSdkVersion
```json5
{
  "app": {
    "products": [{
      "name": "default",
      "compatibleSdkVersion": "6.0.2(22)",
      "runtimeOS": "HarmonyOS",
      "targetSdkVersion": "6.0.2(22)"  // 必须有，否则警告
    }]
  }
}
```

---

## 5. Neo 框架 Phase 速查

| Phase | 优先级 | 执行方式 | 适用场景 |
|-------|--------|---------|---------|
| GLOBAL_PHASE | 10 | 串行等待 | 基础设施：Config, Security, DB, Network |
| BUSINESS_PHASE | 20 | 串行等待 | 业务核心：Auth, User, IM, Match |
| FEATURE_PHASE | 30 | 并行不等待 | 功能服务：Search, Analytics, Theme |
| LAZY_PHASE | 40 | 并行不等待 | 非关键：Game, Story |

### NeoModule 声明模板
```typescript
import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE } from 'neo'

export const appModule = new NeoModule('App', [
  {
    tag: 'AppInitService',
    phase: GLOBAL_PHASE,
    factory: () => new AppInitService(),
  },
  {
    tag: 'AuthService',
    phase: BUSINESS_PHASE,
    factory: () => new AuthService(),
    dependencies: ['NetworkService', 'SecurityService', 'StorageService'],
  },
  {
    tag: 'ThemeService',
    phase: FEATURE_PHASE,
    factory: () => new ThemeService(),
    dependencies: ['StorageService'],
  },
])
```
