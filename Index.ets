// ark-layer — Lightweight DI + Ecosystem for HarmonyOS ArkUI

// ========================
// Core — DI Container & Lifecycle
// ========================
export { AppPropagation } from "./core/AppPropagation"
export { ServiceLifeCycle } from "./core/ServiceLifeCycle"
export { Service } from "./core/Service"
export { serviceManager, ServiceManager } from "./core/ServiceManager"
export { Phase, PhaseConfig, comparePhases } from "./core/PhaseConfig"
export {
  GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE,
  DefaultPhases, createPhase, createPhases
} from "./core/DefaultPhases"
export { Scene } from "./core/Scene"

// ========================
// Core — Module & Scope
// ========================
export { ArkLayerModule, ModuleDeclaration } from "./core/ArkLayerModule"
export { Scope, ScopeManager, scopeManager } from "./core/Scope"

// ========================
// Core — State Binding
// ========================
export { StateBinder } from "./core/StateBinder"

// ========================
// Core — Interceptor
// ========================
export { Interceptor, InterceptorContext, InterceptorChain } from "./core/Interceptor"

// ========================
// Infra — Data Repository
// ========================
export { DataRepository, RepositoryFactory } from "./infra/data/DataRepository"
export { PreferenceRepository } from "./infra/data/PreferenceRepository"
export { RdbRepository } from "./infra/data/RdbRepository"
export { MemoryRepository } from "./infra/data/MemoryRepository"

// ========================
// Infra — Config
// ========================
export { ConfigService } from "./infra/config/ConfigService"
export { ProfileManager } from "./infra/config/ProfileManager"

// ========================
// Infra — Event Bus
// ========================
export { EventBus, eventBus } from "./infra/event/EventBus"

// ========================
// Infra — Cache
// ========================
export { CacheService } from "./infra/cache/CacheService"

// ========================
// Infra — Log
// ========================
export { LogService, LogLevel } from "./infra/log/LogService"

// ========================
// Infra — Scheduler
// ========================
export { SchedulerService } from "./infra/scheduler/SchedulerService"

// ========================
// Infra — Interceptors
// ========================
export { LogInterceptor } from "./infra/interceptors/LogInterceptor"
export { PerfInterceptor } from "./infra/interceptors/PerfInterceptor"
export { ErrorInterceptor } from "./infra/interceptors/ErrorInterceptor"

// ========================
// Infra — Validation
// ========================
export { ValidationService, ValidationRule, ValidationError } from "./infra/validation/ValidationService"

// ========================
// Infra — Converter
// ========================
export { ConverterService } from "./infra/converter/Converter"

// ========================
// Infra — Test
// ========================
export { TestHarness, MockServiceManager, MockContext } from "./infra/test/TestHarness"

// ========================
// Infra — Serialization
// ========================
export { SerializationService, TypeSerializer } from "./infra/serialization/SerializationService"

// ========================
// Infra — Navigation
// ========================
export { NavigationService } from "./infra/navigation/NavigationService"

// ========================
// Infra — Permission
// ========================
export { PermissionService } from "./infra/permission/PermissionService"

// ========================
// Infra — Storage
// ========================
export { StorageService } from "./infra/storage/StorageService"

// ========================
// Infra — Localization
// ========================
export { LocalizationService } from "./infra/localization/LocalizationService"

// ========================
// Infra — Notification
// ========================
export { NotificationService } from "./infra/notification/NotificationService"

// ========================
// Infra — Analytics
// ========================
export { AnalyticsService, consoleAnalyticsBackend } from "./infra/analytics/AnalyticsService"
export type { AnalyticsBackend, AnalyticsEvent } from "./infra/analytics/AnalyticsService"

// ========================
// Infra — Lifecycle
// ========================
export { LifecycleService } from "./infra/lifecycle/LifecycleService"

// ========================
// Infra — Retry
// ========================
export { RetryPolicy, CircuitState } from "./infra/retry/RetryPolicy"
export type { RetryConfig } from "./infra/retry/RetryPolicy"

// ========================
// Infra — Coroutine
// ========================
export { CoroutineScope } from "./infra/coroutine/CoroutineScope"

// ========================
// Infra — Data (additional)
// ========================
export { NetworkRepository } from "./infra/data/NetworkRepository"
export type { NetworkConfig } from "./infra/data/NetworkRepository"
export { CompositeRepository } from "./infra/data/CompositeRepository"
export type { CompositeConfig } from "./infra/data/CompositeRepository"

// ========================
// Theme
// ========================
export { ThemeTokens, ColorTokens, TypographyTokens, SpacingTokens, RadiusTokens, TextStyle, defaultLightTheme, defaultDarkTheme } from "./theme/Theme"
export { ThemeManager, themeManager } from "./theme/ThemeManager"
