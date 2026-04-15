# Neo

**Lightweight DI framework + utility ecosystem** — for HarmonyOS ArkTS

[中文文档](README.md)

## Core Concepts

Neo borrows ideas from Spring IoC and Koin, bringing dependency injection, modular orchestration, reactive state binding, data access, event bus, and more to HarmonyOS apps.

## Quick Start

### Install

```bash
ohpm install neo
```

### Define a Service

```typescript
import { Service } from 'neo'

class UserService extends Service {
  constructor(services: Service[]) { super(services) }

  init() { /* initialize */ }

  async load(): Promise<boolean> { return true }
  async unload(): Promise<boolean> { return true }
}
```

### Module Declaration & Bootstrap

```typescript
import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, serviceManager } from 'neo'

const appModule = new NeoModule('App', [
  { tag: 'ApiService', phase: GLOBAL_PHASE, factory: () => new ApiService([]) },
  { tag: 'AuthService', phase: GLOBAL_PHASE, factory: () => new AuthService([]) },
  { tag: 'UserService', phase: BUSINESS_PHASE, factory: () => new UserService([]),
    dependencies: ['AuthService'] },
])

// In EntryAbility.onCreate
serviceManager.register(context)
serviceManager.loadModule(appModule)
await serviceManager.loginCallback()
```

### Reactive State Binding

```typescript
import { Observable, StateBinder, serviceManager } from 'neo'

// Service side
class UserService extends Service {
  private userObs = new Observable<User[]>([])

  async loadUsers() {
    this.userObs.setValue(await fetchUsers())  // auto-notify UI
  }
}

// Page side
aboutToAppear() {
  const svc = serviceManager.get<UserService>('UserService')!
  this.unbind = StateBinder.bind<User[]>(svc.getObservable(), this as Object, 'userList')
}

aboutToDisappear() { this.unbind?.() }
```

## Built-in Modules

| Module | Description |
|--------|-------------|
| ServiceManager | IoC container, phased loading, dependency resolution |
| NeoModule | Koin-style composable modules |
| Scope | Page-level scope with lifecycle binding |
| StateBinder + Observable | Service → ArkUI @State reactive bridge |
| DataRepository | Unified CRUD for Preferences / RDB / Memory |
| ConfigService | rawfile JSON config loading |
| ProfileManager | Multi-environment dev/staging/prod |
| EventBus | Pub/sub event bus |
| CacheService | LRU + TTL in-memory cache |
| SchedulerService | Scheduled task runner |
| InterceptorChain | Interceptor chain (log/perf/error) |
| ThemeManager | Design tokens + dark mode |
| ValidationService | Data validation framework |
| ConverterService | Type conversion |
| SerializationService | Unified serialization (Date/Set/Map) |
| TestHarness | Testing utilities |

## Phased Loading

| Phase | Priority | Strategy | Use case |
|-------|----------|----------|----------|
| GLOBAL | 10 | Serial | Infrastructure |
| BUSINESS | 20 | Serial | Core business |
| FEATURE | 30 | Parallel | Feature services |
| LAZY | 40 | Parallel | Non-critical services |

```typescript
import { createPhase } from 'neo'

const CACHE_PHASE = createPhase({
  name: 'CACHE', priority: 25, waitForComplete: false, description: 'Cache warm-up'
})
```

## Examples

- **soul-app** — Soul-style social app with 27 services, 4 phases, 10 pages
- **quiz-app** — Simple quiz app for beginners

Switch examples via `modules.srcPath` in the root `build-profile.json5`.

## Design Philosophy

> Full article: [A General-Purpose HarmonyOS App Development Framework Based on ArkTS](https://developer.huawei.com/consumer/cn/blog/topic/03202123323591269)

In small-to-medium HarmonyOS teams, business logic is often flat-spread across pages and components — shallow layering, high coupling, low cohesion. Neo introduces two constraints to tackle this:

**1. Four-Layer Architecture**

- **entry**: Page entry, routing, multi-device adaptation
- **features**: Page interaction layer only — no data logic
- **domains**: Domain modeling, data acquisition, cross-feature services
- **infra**: Stateless infrastructure — 3rd-party SDKs, databases, networking

**2. Modular Service Constraints**

All features are defined as Services, aggregated into NeoModules, and orchestrated by ServiceManager with phased, dependency-aware startup. Core services load synchronously so the UI is interactive immediately; non-critical services load asynchronously in the background.

## License

MIT
