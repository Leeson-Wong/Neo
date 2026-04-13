// ========== AppInitService — GLOBAL_PHASE ==========
import { Service, Observable } from 'neo'

export class AppInitService extends Service {
  override tag = 'AppInitService'
  private envObs = new Observable<string>('development')

  override init(): void {
    this.envObs.setValue('production')
  }

  async load(): Promise<boolean> {
    // Simulate config loading
    await new Promise(r => setTimeout(r, 100))
    this.envObs.setValue('production')
    console.info(`[AppInit] Environment: ${this.envObs.getValue()}`)
    return true
  }

  getEnvName(): string {
    return this.envObs.getValue()
  }

  getObservable(): Observable<string> {
    return this.envObs
  }
}
