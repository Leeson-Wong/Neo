// ========== SecurityService — GLOBAL_PHASE ==========
import { Service, Observable } from 'neo'
import { AuthToken } from '../../data/Models'
import { MOCK_TOKEN } from '../../data/MockData'

export class SecurityService extends Service {
  override tag = 'SecurityService'
  constructor() { super([]) }
  private tokenObs = new Observable<AuthToken | null>(null)
  private lockedObs = new Observable<boolean>(false)

  override init(): void {}

  async load(): Promise<boolean> {
    this.tokenObs.setValue(MOCK_TOKEN)
    return true
  }

  getToken(): AuthToken | null {
    return this.tokenObs.getValue()
  }

  setToken(token: AuthToken): void {
    this.tokenObs.setValue(token)
  }

  isLocked(): boolean {
    return this.lockedObs.getValue()
  }

  setLocked(locked: boolean): void {
    this.lockedObs.setValue(locked)
  }

  encrypt(data: string): string {
    // mock: simple encoding (btoa/atob not available in ArkTS)
    let result: string = ''
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) + 1)
    }
    return result
  }

  decrypt(data: string): string {
    // mock: simple decoding
    let result: string = ''
    for (let i = 0; i < data.length; i++) {
      result += String.fromCharCode(data.charCodeAt(i) - 1)
    }
    return result
  }

  isTokenValid(): boolean {
    const token = this.tokenObs.getValue()
    return token !== null && token.expiresAt > Date.now()
  }

  getTokenObservable(): Observable<AuthToken | null> {
    return this.tokenObs
  }
}
