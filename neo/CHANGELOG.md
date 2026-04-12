# Changelog

## 0.3.0

- Extract Observable as standalone class
- Fix StateBinder for ArkTS compliance (no `any`/`unknown`)
- Add Scope-based page lifecycle management
- Add EventBus pub/sub system
- Add Interceptor chain middleware
- Add full infra layer: Config, Cache, Log, Scheduler, Validation, Serialization, Navigation, Permission, Storage, Localization, Notification, Analytics, Lifecycle, Retry, Coroutine
- Add Theme system with dark/light defaults
- Add Repository pattern: Memory, Preference, RDB, Network, Composite

## 0.2.0

- Add NeoModule declarative DI
- Add Service lifecycle (init/load/unload)
- Add phase-based initialization order

## 0.1.0

- Initial release
- Core DI container with ServiceManager
- Basic Service abstraction
