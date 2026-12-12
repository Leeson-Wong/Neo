# Changelog

## 0.2.0

- Fix: public API types its context as explicit `common.Context`. The bare global `Context` left the HAR's
  declarations without an import, and consumer projects saw it inferred as `any` (core + 9 infra modules)
- Fix: a failing `load()` / `unload()` (returning false or throwing) no longer hangs startup or shutdown.
  The service is marked `ServiceLifeCycle.FAILED`, an error is logged, and services waiting for it are released
- Fix: circular dependencies are detected and reported (`Circular dependency detected: A -> B -> A`)
  instead of overflowing the stack
- Fix: calling `loginCallback()` again now waits for the new load to finish (the stale WORKING mark is cleared first)
- Fix: `Scope.bindTo()` calls the page's own `aboutToDisappear` with the page as `this`, and removes itself afterwards
- Add: `ServiceLifeCycle.FAILED`, `serviceManager.getFailedTags()`, `serviceManager.slowWarningMs`
- Add: logic tests for core that run without a device: `node scripts/test-core.mjs`
- Change: in a phase with `waitForComplete`, later phases are not started if a service does not become WORKING
- Change: logout is best-effort. One service failing to unload does not stop the others from releasing resources
- Change: `Service.reload()` returns `Promise<void>` and resolves after the reload; it skips loading if unloading failed
- Change: `Scope.register()` gives a contextless service the app context and runs `init()`; `Scope.close()` goes through `logoutCallback()`
- Change: `NeoModule.validate()` rejects duplicate tags; `NeoModule.load(context)` registers the context when the manager has none

## 0.1.0

- Core DI container with ServiceManager
- Service base class with lifecycle (init/load/unload)
- NeoModule declarative DI with merge/validate/load
- Phase-based initialization (GLOBAL/BUSINESS/FEATURE/LAZY)
- Observable as standalone class
- StateBinder for ArkTS @State reactive binding
- Scope-based page lifecycle management
- EventBus pub/sub system
- Interceptor chain middleware
- Full infra layer: Config, Cache, Log, Scheduler, Validation, Serialization, Navigation, Permission, Storage, Localization, Notification, Analytics, Lifecycle, Retry, Coroutine
- Theme system with dark/light defaults
- Repository pattern: Memory, Preference, RDB, Network, Composite
