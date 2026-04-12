# neo

Lightweight DI framework + utility ecosystem for HarmonyOS ArkUI — Koin meets Spring.

## Installation

```bash
ohpm install neo
```

## Quick Start

### 1. Define Services

```typescript
import { Service, Observable } from 'neo'

export class QuizService extends Service {
  private questionObs = new Observable<string>('')

  init() {
    this.log.info('QuizService ready')
  }

  getQuestionObservable() { return this.questionObs }
}
```

### 2. Declare Modules

```typescript
import { NeoModule, BUSINESS_PHASE } from 'neo'

export const AppModule = new NeoModule('AppModule')
  .phase(GLOBAL_PHASE)
  .provides({ tag: 'ThemeService', factory: () => new ThemeService() })

export const BusinessModule = new NeoModule('BusinessModule')
  .phase(BUSINESS_PHASE)
  .provides({ tag: 'QuizService', factory: () => new QuizService() })
  .dependsOn('QuizDataService')
```

### 3. Load Modules

```typescript
import { serviceManager } from 'neo'
import { AppModule, BusinessModule } from './modules'

// In EntryAbility.onCreate():
await serviceManager.loadModules([AppModule, BusinessModule])
```

### 4. Bind State to UI

```typescript
import { serviceManager, StateBinder } from 'neo'

@Component
struct QuizPage {
  @State question: string = ''
  private unbind: (() => void) | undefined

  aboutToAppear() {
    const quizService = serviceManager.get<QuizService>('QuizService')!
    this.unbind = StateBinder.bind(quizService.getQuestionObservable(), this, 'question')
  }

  aboutToDisappear() {
    this.unbind?.()
  }
}
```

## Architecture

```
neo
├── core/           DI Container, Service Lifecycle, Modules, Scope
├── infra/
│   ├── data/       Repository pattern (Memory, Preference, RDB, Network, Composite)
│   ├── config/     ConfigService, ProfileManager
│   ├── event/      EventBus (pub/sub)
│   ├── cache/      CacheService
│   ├── log/        LogService
│   ├── scheduler/  SchedulerService
│   ├── interceptors/ Log, Perf, Error interceptors
│   ├── validation/ ValidationService
│   ├── serialization/ SerializationService
│   ├── navigation/ NavigationService
│   ├── permission/ PermissionService
│   ├── storage/    StorageService
│   ├── localization/ LocalizationService
│   ├── notification/ NotificationService
│   ├── analytics/  AnalyticsService
│   ├── lifecycle/  LifecycleService
│   ├── retry/      RetryPolicy, CircuitState
│   └── coroutine/  CoroutineScope
└── theme/          ThemeManager, ThemeTokens, dark/light defaults
```

## Core Concepts

| Concept | Description |
|---------|-------------|
| **ServiceManager** | Global DI container with phase-based initialization |
| **Service** | Base class with lifecycle (init → load → unload) |
| **NeoModule** | Declarative module with phase, providers, and dependencies |
| **Observable** | Reactive value container for UI binding |
| **StateBinder** | Binds Observable → @State with auto-cleanup |
| **Scope** | Page-level service lifecycle management |
| **EventBus** | Type-safe pub/sub event system |
| **Interceptor** | Middleware chain for cross-cutting concerns |

## License

MIT
