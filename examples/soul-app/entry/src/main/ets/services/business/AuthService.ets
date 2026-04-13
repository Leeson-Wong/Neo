// ========== AuthService — BUSINESS_PHASE ==========
import { Service, Observable, eventBus } from 'neo'
import { UserProfile, AuthToken } from '../../data/Models'
import { MOCK_CURRENT_USER, MOCK_TOKEN, MOCK_USERS } from '../../data/MockData'
import { MockApi } from '../../data/MockApi'

export class AuthService extends Service {
  override tag = 'AuthService'
  private userObs = new Observable<UserProfile | null>(null)
  private loggedInObs = new Observable<boolean>(false)

  override init(): void {}

  async load(): Promise<boolean> {
    // Auto-login with mock
    this.userObs.setValue(MOCK_CURRENT_USER)
    this.loggedInObs.setValue(true)
    eventBus.emit('auth:login', { userId: MOCK_CURRENT_USER.id })
    return true
  }

  async login(phone: string, code: string): Promise<UserProfile> {
    await MockApi.delay(500)
    this.userObs.setValue(MOCK_CURRENT_USER)
    this.loggedInObs.setValue(true)
    eventBus.emit('auth:login', { userId: MOCK_CURRENT_USER.id })
    return MOCK_CURRENT_USER
  }

  async logout(): Promise<void> {
    this.userObs.setValue(null)
    this.loggedInObs.setValue(false)
    eventBus.emit('auth:logout', {})
  }

  async register(nickname: string): Promise<UserProfile> {
    await MockApi.delay(600)
    const newUser: UserProfile = { ...MOCK_CURRENT_USER, nickname, id: MockApi.generateId() }
    this.userObs.setValue(newUser)
    this.loggedInObs.setValue(true)
    eventBus.emit('auth:login', { userId: newUser.id })
    return newUser
  }

  async refreshToken(): Promise<AuthToken> {
    await MockApi.delay(200)
    const token: AuthToken = { ...MOCK_TOKEN, expiresAt: Date.now() + 7200000 }
    eventBus.emit('auth:tokenRefresh', { token })
    return token
  }

  getCurrentUser(): UserProfile | null {
    return this.userObs.getValue()
  }

  isLoggedIn(): boolean {
    return this.loggedInObs.getValue()
  }

  getUserObservable(): Observable<UserProfile | null> {
    return this.userObs
  }

  getLoggedInObservable(): Observable<boolean> {
    return this.loggedInObs
  }
}
