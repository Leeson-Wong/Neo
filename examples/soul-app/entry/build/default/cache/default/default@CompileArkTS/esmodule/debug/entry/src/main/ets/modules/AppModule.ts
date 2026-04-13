import { NeoModule, GLOBAL_PHASE, BUSINESS_PHASE, FEATURE_PHASE, LAZY_PHASE } from "@normalized:N&&&neo/Index&0.0.1";
import { AppInitService } from "@normalized:N&&&entry/src/main/ets/services/infra/AppInitService&";
import { SecurityService } from "@normalized:N&&&entry/src/main/ets/services/infra/SecurityService&";
import { DatabaseService } from "@normalized:N&&&entry/src/main/ets/services/infra/DatabaseService&";
import { AppLogService } from "@normalized:N&&&entry/src/main/ets/services/infra/LogService&";
import { NetworkService } from "@normalized:N&&&entry/src/main/ets/services/infra/NetworkService&";
import { CacheService } from "@normalized:N&&&entry/src/main/ets/services/infra/CacheService&";
import { LifecycleService } from "@normalized:N&&&entry/src/main/ets/services/infra/LifecycleService&";
import { StorageService } from "@normalized:N&&&entry/src/main/ets/services/infra/StorageService&";
import { AuthService } from "@normalized:N&&&entry/src/main/ets/services/business/AuthService&";
import { UserService } from "@normalized:N&&&entry/src/main/ets/services/business/UserService&";
import { IMService } from "@normalized:N&&&entry/src/main/ets/services/business/IMService&";
import { ContactService } from "@normalized:N&&&entry/src/main/ets/services/business/ContactService&";
import { MomentService } from "@normalized:N&&&entry/src/main/ets/services/business/MomentService&";
import { MatchService } from "@normalized:N&&&entry/src/main/ets/services/business/MatchService&";
import { LocationService } from "@normalized:N&&&entry/src/main/ets/services/business/LocationService&";
import { MediaService } from "@normalized:N&&&entry/src/main/ets/services/business/MediaService&";
import { GiftService } from "@normalized:N&&&entry/src/main/ets/services/business/GiftService&";
import { PushService } from "@normalized:N&&&entry/src/main/ets/services/business/PushService&";
import { ChatRoomService } from "@normalized:N&&&entry/src/main/ets/services/business/ChatRoomService&";
import { EmojiService } from "@normalized:N&&&entry/src/main/ets/services/business/EmojiService&";
import { SearchService } from "@normalized:N&&&entry/src/main/ets/services/feature/SearchService&";
import { ReportService } from "@normalized:N&&&entry/src/main/ets/services/feature/ReportService&";
import { AnalyticsService } from "@normalized:N&&&entry/src/main/ets/services/feature/AnalyticsService&";
import { ThemeService } from "@normalized:N&&&entry/src/main/ets/services/feature/ThemeService&";
import { LocalizationService } from "@normalized:N&&&entry/src/main/ets/services/feature/LocalizationService&";
import { GameService } from "@normalized:N&&&entry/src/main/ets/services/lazy/GameService&";
import { StoryService } from "@normalized:N&&&entry/src/main/ets/services/lazy/StoryService&";
export const appModule = new NeoModule('SoulApp', [
    // ===== GLOBAL_PHASE (serial, p10) — 8 infra services =====
    {
        tag: 'AppInitService',
        phase: GLOBAL_PHASE,
        factory: () => new AppInitService(),
    },
    {
        tag: 'SecurityService',
        phase: GLOBAL_PHASE,
        factory: () => new SecurityService(),
        dependencies: ['AppInitService'],
    },
    {
        tag: 'DatabaseService',
        phase: GLOBAL_PHASE,
        factory: () => new DatabaseService(),
        dependencies: ['AppInitService'],
    },
    {
        tag: 'LogService',
        phase: GLOBAL_PHASE,
        factory: () => new AppLogService(),
    },
    {
        tag: 'NetworkService',
        phase: GLOBAL_PHASE,
        factory: () => new NetworkService(),
        dependencies: ['AppInitService', 'SecurityService'],
    },
    {
        tag: 'CacheService',
        phase: GLOBAL_PHASE,
        factory: () => new CacheService(),
    },
    {
        tag: 'LifecycleService',
        phase: GLOBAL_PHASE,
        factory: () => new LifecycleService(),
    },
    {
        tag: 'StorageService',
        phase: GLOBAL_PHASE,
        factory: () => new StorageService(),
        dependencies: ['AppInitService'],
    },
    // ===== BUSINESS_PHASE (serial, p20) — 12 business services =====
    {
        tag: 'AuthService',
        phase: BUSINESS_PHASE,
        factory: () => new AuthService(),
        dependencies: ['NetworkService', 'SecurityService', 'StorageService'],
    },
    {
        tag: 'UserService',
        phase: BUSINESS_PHASE,
        factory: () => new UserService(),
        dependencies: ['AuthService', 'DatabaseService'],
    },
    {
        tag: 'IMService',
        phase: BUSINESS_PHASE,
        factory: () => new IMService(),
        dependencies: ['AuthService', 'NetworkService', 'DatabaseService'],
    },
    {
        tag: 'ContactService',
        phase: BUSINESS_PHASE,
        factory: () => new ContactService(),
        dependencies: ['AuthService', 'DatabaseService', 'NetworkService'],
    },
    {
        tag: 'MomentService',
        phase: BUSINESS_PHASE,
        factory: () => new MomentService(),
        dependencies: ['AuthService', 'NetworkService', 'CacheService'],
    },
    {
        tag: 'MatchService',
        phase: BUSINESS_PHASE,
        factory: () => new MatchService(),
        dependencies: ['AuthService', 'NetworkService', 'CacheService'],
    },
    {
        tag: 'LocationService',
        phase: BUSINESS_PHASE,
        factory: () => new LocationService(),
        dependencies: ['AuthService'],
    },
    {
        tag: 'MediaService',
        phase: BUSINESS_PHASE,
        factory: () => new MediaService(),
        dependencies: ['NetworkService', 'CacheService'],
    },
    {
        tag: 'GiftService',
        phase: BUSINESS_PHASE,
        factory: () => new GiftService(),
        dependencies: ['AuthService', 'NetworkService', 'DatabaseService'],
    },
    {
        tag: 'PushService',
        phase: BUSINESS_PHASE,
        factory: () => new PushService(),
        dependencies: ['AuthService', 'NetworkService'],
    },
    {
        tag: 'ChatRoomService',
        phase: BUSINESS_PHASE,
        factory: () => new ChatRoomService(),
        dependencies: ['AuthService', 'NetworkService'],
    },
    {
        tag: 'EmojiService',
        phase: BUSINESS_PHASE,
        factory: () => new EmojiService(),
        dependencies: ['DatabaseService', 'CacheService'],
    },
    // ===== FEATURE_PHASE (parallel, p30) — 5 feature services =====
    {
        tag: 'SearchService',
        phase: FEATURE_PHASE,
        factory: () => new SearchService(),
        dependencies: ['NetworkService', 'CacheService'],
    },
    {
        tag: 'ReportService',
        phase: FEATURE_PHASE,
        factory: () => new ReportService(),
        dependencies: ['AuthService', 'NetworkService'],
    },
    {
        tag: 'AnalyticsService',
        phase: FEATURE_PHASE,
        factory: () => new AnalyticsService(),
    },
    {
        tag: 'ThemeService',
        phase: FEATURE_PHASE,
        factory: () => new ThemeService(),
        dependencies: ['StorageService'],
    },
    {
        tag: 'LocalizationService',
        phase: FEATURE_PHASE,
        factory: () => new LocalizationService(),
        dependencies: ['StorageService'],
    },
    // ===== LAZY_PHASE (parallel, p40) — 2 lazy services =====
    {
        tag: 'GameService',
        phase: LAZY_PHASE,
        factory: () => new GameService(),
        dependencies: ['MatchService', 'IMService'],
    },
    {
        tag: 'StoryService',
        phase: LAZY_PHASE,
        factory: () => new StoryService(),
        dependencies: ['AuthService', 'NetworkService', 'MediaService'],
    },
]);
