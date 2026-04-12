import { Service, ConfigService, LogService, LogLevel } from 'neo'

export class AppInitService extends Service {
  private log = new LogService('AppInitService')
  private configService: ConfigService | null = null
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

    this.configService = new ConfigService(this.context)
    await this.configService.load('config.json')
    this.log.info('Config loaded')

    this.envName = this.configService.getString('app.env', 'dev')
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

  getEnv(): string {
    return this.envName
  }

  async switchEnvironment(env: string): Promise<void> {
    this.envName = env
    this.log.info(`Switched to environment: ${env}`)
  }
}
