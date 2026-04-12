import { Service, ConfigService, ProfileManager, LogService, LogLevel } from 'neo'

export class AppInitService extends Service {
  private log = new LogService('AppInitService')
  private configService: ConfigService | null = null
  private profileManager: ProfileManager | null = null
  private envName: string = 'dev'

  override tag = 'AppInitService'

  init(): void {
    this.log.info('AppInitService initializing')
  }

  override async load(): Promise<boolean> {
    if (!this.context) {
      this.log.error('Context not available')
      return false
    }

    // Load base config
    this.configService = new ConfigService(this.context)
    await this.configService.load('config.json')
    this.log.info('Base config loaded')

    // Setup ProfileManager for multi-environment support
    this.profileManager = new ProfileManager(this.context)
    await this.profileManager.loadProfiles({
      dev: 'config.json',
      staging: 'config.staging.json',
      prod: 'config.prod.json'
    })

    this.envName = this.configService.getString('app.env', 'dev')
    this.profileManager.setActiveProfile(this.envName)
    this.log.info(`Active profile: ${this.envName}`)

    LogService.setGlobalLevel(
      this.envName === 'prod' ? LogLevel.WARN : LogLevel.DEBUG
    )

    return true
  }

  getConfig(): ConfigService {
    if (!this.configService) {
      throw new Error('ConfigService not initialized')
    }
    return this.configService
  }

  getProfileManager(): ProfileManager {
    if (!this.profileManager) {
      throw new Error('ProfileManager not initialized')
    }
    return this.profileManager
  }

  getEnv(): string {
    return this.envName
  }

  async switchEnvironment(env: string): Promise<void> {
    if (!this.profileManager) return
    this.profileManager.setActiveProfile(env)
    this.envName = env
    this.log.info(`Switched to environment: ${env}`)
  }
}
