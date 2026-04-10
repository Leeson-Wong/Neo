/**
 * 迁移示例：番茄钟 App → ark-layer v0.3
 */
import {
  Service, serviceManager, StateBinder, PreferenceRepository,
  BUSINESS_PHASE, ArkLayerModule, eventBus, LogService, SchedulerService
} from 'ark-layer'

interface PomodoroSession {
  id: string
  duration: number      // 实际专注时长（秒）
  completedAt: number
  type: string          // 'work' | 'break'
}

interface PomodoroStats {
  totalSessions: number
  totalMinutes: number
  streak: number
  todaySessions: number
}

export class PomodoroService extends Service {
  private log = new LogService('PomodoroService')
  private repo: PreferenceRepository<string> | undefined
  private sessions: PomodoroSession[] = []
  private statsObs = new StateBinder.Observable<PomodoroStats>({
    totalSessions: 0, totalMinutes: 0, streak: 0, todaySessions: 0
  })
  private timerObs = new StateBinder.Observable<number>(0)
  private scheduler = new SchedulerService()

  getStatsObservable() { return this.statsObs }
  getTimerObservable() { return this.timerObs }

  constructor(services: Service[]) { super(services) }

  init() {
    this.repo = new PreferenceRepository<string>('pomodoro', this.context!)
  }

  async load(): Promise<boolean> {
    if (this.repo) {
      const json = await this.repo.findById('sessions')
      if (json) this.sessions = JSON.parse(json)
    }
    this.updateStats()
    return true
  }

  async unload(): Promise<boolean> {
    this.scheduler.cancelAll()
    await this.saveSessions()
    return true
  }

  startTimer(durationSec: number): void {
    this.timerObs.setValue(durationSec)
    this.scheduler.cancel('pomodoro_tick')
    let remaining = durationSec
    this.scheduler.scheduleInterval('pomodoro_tick', 1000, () => {
      remaining--
      this.timerObs.setValue(remaining)
      if (remaining <= 0) {
        this.scheduler.cancel('pomodoro_tick')
        this.completeSession(durationSec, 'work')
      }
    })
  }

  stopTimer(): void {
    this.scheduler.cancel('pomodoro_tick')
  }

  private async completeSession(duration: number, type: string): Promise<void> {
    const session: PomodoroSession = {
      id: String(Date.now()),
      duration,
      completedAt: Date.now(),
      type,
    }
    this.sessions.push(session)
    this.updateStats()
    await this.saveSessions()
    eventBus.emit('pomodoro:complete', session as Object)
  }

  getSessions(): PomodoroSession[] { return this.sessions }

  private updateStats(): void {
    const today = new Date().toDateString()
    const todaySessions = this.sessions.filter(s => new Date(s.completedAt).toDateString() === today).length
    const totalMinutes = Math.floor(this.sessions.reduce((sum, s) => sum + s.duration, 0) / 60)

    this.statsObs.setValue({
      totalSessions: this.sessions.length,
      totalMinutes,
      streak: this.calculateStreak(),
      todaySessions,
    })
  }

  private calculateStreak(): number {
    if (this.sessions.length === 0) return 0
    let streak = 1
    const dates = [...new Set(this.sessions.map(s => new Date(s.completedAt).toDateString()))].sort()
    for (let i = dates.length - 1; i > 0; i--) {
      const diff = (new Date(dates[i]).getTime() - new Date(dates[i - 1]).getTime()) / 86400000
      if (Math.abs(diff - 1) < 0.1) streak++
      else break
    }
    return streak
  }

  private async saveSessions(): Promise<void> {
    if (this.repo) await this.repo.save('sessions', JSON.stringify(this.sessions))
  }
}

export const pomodoroModule = new ArkLayerModule('PomodoroApp', [
  { tag: 'PomodoroService', phase: BUSINESS_PHASE, factory: () => new PomodoroService([]) },
])
