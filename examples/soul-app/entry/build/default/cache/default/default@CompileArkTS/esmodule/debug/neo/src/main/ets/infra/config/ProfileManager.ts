import { ConfigService } from "@normalized:N&&&neo/src/main/ets/infra/config/ConfigService&0.0.1";
/**
 * ProfileManager — 多环境 Profile 管理
 *
 * 对标 Spring Profiles（dev / staging / prod）
 *
 * 用法:
 *   const profileManager = new ProfileManager(context)
 *
 *   // 加载所有环境配置
 *   await profileManager.loadProfiles({
 *     base: 'config/base.json',
 *     dev: 'config/dev.json',
 *     staging: 'config/staging.json',
 *     prod: 'config/prod.json',
 *   })
 *
 *   // 切换环境
 *   profileManager.setActiveProfile('dev')
 *
 *   // 获取当前环境的配置（base + 当前 profile 叠加）
 *   const config = profileManager.getConfig()
 *   const host = config.get<string>('database.host')
 */
export class ProfileManager {
    private context: Context;
    private profiles: Map<string, ConfigService> = new Map();
    private baseConfig: ConfigService;
    private activeProfile: string = 'dev';
    private mergedConfig: ConfigService;
    constructor(context: Context) {
        this.context = context;
        this.baseConfig = new ConfigService(context);
        this.mergedConfig = new ConfigService(context);
    }
    /**
     * 批量加载环境配置文件
     * key 为环境名（'base' 为公共基础配置，其余为环境特定配置）
     */
    async loadProfiles(profileFiles: Record<string, string>): Promise<void> {
        const names = Object.keys(profileFiles);
        for (const name of names) {
            const file = profileFiles[name];
            const config = new ConfigService(this.context);
            await config.load(file);
            if (name === 'base') {
                this.baseConfig = config;
            }
            else {
                this.profiles.set(name, config);
            }
        }
        // 初始合并
        await this.applyProfile(this.activeProfile);
        console.info(`[ProfileManager] Profiles loaded: ${Array.from(this.profiles.keys()).join(', ')}, active: ${this.activeProfile}`);
    }
    /**
     * 设置当前活跃 Profile
     * 会自动重新合并 base + active profile 配置
     */
    setActiveProfile(profile: string): void {
        if (!this.profiles.has(profile)) {
            console.warn(`[ProfileManager] Profile '${profile}' not found, available: ${Array.from(this.profiles.keys()).join(', ')}`);
            return;
        }
        this.activeProfile = profile;
        this.applyProfile(profile);
        console.info(`[ProfileManager] Switched to profile: ${profile}`);
    }
    /**
     * 获取当前活跃 Profile 名称
     */
    getActiveProfile(): string {
        return this.activeProfile;
    }
    /**
     * 获取合并后的配置
     * 配置优先级：active profile > base
     */
    getConfig(): ConfigService {
        return this.mergedConfig;
    }
    /**
     * 获取所有可用的 Profile 名称
     */
    getAvailableProfiles(): string[] {
        return Array.from(this.profiles.keys());
    }
    private applyProfile(profile: string): void {
        // 创建新的合并配置：先加载 base，再覆盖 profile 特有配置
        this.mergedConfig = new ConfigService(this.context);
        const baseData = this.baseConfig.getAll();
        this.mergedConfig.loadFromObject(baseData);
        const profileConfig = this.profiles.get(profile);
        if (profileConfig) {
            const profileData = profileConfig.getAll();
            this.mergedConfig.loadFromObject(profileData);
        }
    }
}
