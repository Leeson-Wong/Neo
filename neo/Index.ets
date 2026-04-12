// neo — Lightweight DI + Ecosystem for HarmonyOS ArkUI

// ========================
// Core — DI Container & Lifecycle
// ========================
export { AppPropagation } from "./src/main/ets/core/AppPropagation"
export { ServiceLifeCycle } from "./src/main/ets/core/ServiceLifeCycle"
export { Service } from "./src/main/ets/core/Service"
export { serviceManager, ServiceManager } from "./src/main/ets/core/ServiceManager"
export { Phase, PhaseConfig, comparePhases } from "./src/main/ets/core/PhaseConfig"
export {
  GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE,
  DefaultPhases, createPhase, createPhases
} from "./src/main/ets/core/DefaultPhases"
export { Scene } from "./src/main/ets/core/Scene"

// ========================
// Core — Module & Scope
// ========================
export { NeoModule, ModuleDeclaration } from "./src/main/ets/core/NeoModule"
export { Scope, ScopeManager, scopeManager } from "./src/main/ets/core/Scope"

// ========================
// Core — State Binding
// ========================
export { Observable } from "./src/main/ets/core/Observable"
export { StateBinder } from "./src/main/ets/core/StateBinder"

// ========================
// Core — Interceptor
// ========================
export { Interceptor, InterceptorContext, InterceptorChain } from "./src/main/ets/core/Interceptor"

// ========================
// Infra — Data Repository
// ========================
export { DataRepository, RepositoryFactory } from "./src/main/ets/infra/data/DataRepository"
export { PreferenceRepository } from "./src/main/ets/infra/data/PreferenceRepository"
export { RdbRepository } from "./src/main/ets/infra/data/RdbRepository"
export { MemoryRepository } from "./src/main/ets/infra/data/MemoryRepository"

// ========================
// Infra — Config
// ========================
export { ConfigService } from "./src/main/ets/infra/config/ConfigService"
export { ProfileManager } from "./src/main/ets/infra/config/ProfileManager"

// ========================
// Infra — Event Bus
// ========================
export { EventBus, eventBus } from "./src/main/ets/infra/event/EventBus"

// ========================
// Infra — Cache
// ========================
export { CacheService } from "./src/main/ets/infra/cache/CacheService"

// ========================
// Infra — Log
// ========================
export { LogService, LogLevel } from "./src/main/ets/infra/log/LogService"

// ========================
// Infra — Scheduler
// ========================
export { SchedulerService } from "./src/main/ets/infra/scheduler/SchedulerService"

// ========================
// Infra — Interceptors
// ========================
export { LogInterceptor } from "./src/main/ets/infra/interceptors/LogInterceptor"
export { PerfInterceptor } from "./src/main/ets/infra/interceptors/PerfInterceptor"
export { ErrorInterceptor } from "./src/main/ets/infra/interceptors/ErrorInterceptor"

// ========================
// Infra — Validation
// ========================
export { ValidationService, ValidationRule, ValidationError } from "./src/main/ets/infra/validation/ValidationService"

// ========================
// Infra — Converter
// ========================
export { ConverterService } from "./src/main/ets/infra/converter/Converter"

// ========================
// Infra — Test
// ========================
export { TestHarness, MockServiceManager, MockContext } from "./src/main/ets/infra/test/TestHarness"

// ========================
// Infra — Serialization
// ========================
export { SerializationService, TypeSerializer } from "./src/main/ets/infra/serialization/SerializationService"

// ========================
// Infra — Navigation
// ========================
export { NavigationService } from "./src/main/ets/infra/navigation/NavigationService"

// ========================
// Infra — Permission
// ========================
export { PermissionService } from "./src/main/ets/infra/permission/PermissionService"

// ========================
// Infra — Storage
// ========================
export { StorageService } from "./src/main/ets/infra/storage/StorageService"

// ========================
// Infra — Localization
// ========================
export { LocalizationService } from "./src/main/ets/infra/localization/LocalizationService"

// ========================
// Infra — Notification
// ========================
export { NotificationService } from "./src/main/ets/infra/notification/NotificationService"

// ========================
// Infra — Analytics
// ========================
export { AnalyticsService, consoleAnalyticsBackend } from "./src/main/ets/infra/analytics/AnalyticsService"
export type { AnalyticsBackend, AnalyticsEvent } from "./src/main/ets/infra/analytics/AnalyticsService"

// ========================
// Infra — Lifecycle
// ========================
export { LifecycleService } from "./src/main/ets/infra/lifecycle/LifecycleService"

// ========================
// Infra — Retry
// ========================
export { RetryPolicy, CircuitState } from "./src/main/ets/infra/retry/RetryPolicy"
export type { RetryConfig } from "./src/main/ets/infra/retry/RetryPolicy"

// ========================
// Infra — Coroutine
// ========================
export { CoroutineScope } from "./src/main/ets/infra/coroutine/CoroutineScope"

// ========================
// Infra — Data (additional)
// ========================
export { NetworkRepository } from "./src/main/ets/infra/data/NetworkRepository"
export type { NetworkConfig } from "./src/main/ets/infra/data/NetworkRepository"
export { CompositeRepository } from "./src/main/ets/infra/data/CompositeRepository"
export type { CompositeConfig } from "./src/main/ets/infra/data/CompositeRepository"

// ========================
// Theme
// ========================
export { ThemeTokens, ColorTokens, TypographyTokens, SpacingTokens, RadiusTokens, TextStyle, defaultLightTheme, defaultDarkTheme } from "./src/main/ets/theme/Theme"
export { ThemeManager, themeManager } from "./src/main/ets/theme/ThemeManager"
