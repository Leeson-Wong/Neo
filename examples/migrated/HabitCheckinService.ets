/**
 * 迁移示例：打卡 App → ark-layer v0.3
 */
import {
  Service, serviceManager, StateBinder, PreferenceRepository,
  BUSINESS_PHASE, ArkLayerModule, eventBus, LogService
} from 'ark-layer'

interface Habit {
  id: string
  name: string
  icon: string
  color: string
  frequency: string  // 'daily' | 'weekly'
  createdAt: string
}

interface CheckinRecord {
  habitId: string
  date: string
  completedAt: number
}

interface HabitProgress {
  habit: Habit
  streak: number
  todayChecked: boolean
  totalCheckins: number
}

export class HabitCheckinService extends Service {
  private log = new LogService('HabitCheckinService')
  private repo: PreferenceRepository<string> | undefined
  private habits: Habit[] = []
  private records: CheckinRecord[] = []
  private progressObs = new StateBinder.Observable<HabitProgress[]>([])

  getProgressObservable() { return this.progressObs }

  constructor(services: Service[]) { super(services) }

  init() {
    this.repo = new PreferenceRepository<string>('habits', this.context!)
  }

  async load(): Promise<boolean> {
    if (this.repo) {
      const hJson = await this.repo.findById('habits')
      if (hJson) this.habits = JSON.parse(hJson)
      const rJson = await this.repo.findById('records')
      if (rJson) this.records = JSON.parse(rJson)
    }
    this.updateProgress()
    return true
  }

  async unload(): Promise<boolean> {
    await this.saveData()
    return true
  }

  async addHabit(name: string, icon: string, color: string, frequency: string): Promise<void> {
    const habit: Habit = {
      id: String(Date.now()),
      name, icon, color, frequency,
      createdAt: new Date().toISOString().split('T')[0],
    }
    this.habits.push(habit)
    this.updateProgress()
    await this.saveData()
    eventBus.emit('habit:added', habit as Object)
  }

  async checkin(habitId: string): Promise<boolean> {
    const today = new Date().toISOString().split('T')[0]
    const already = this.records.some(r => r.habitId === habitId && r.date === today)
    if (already) return false

    this.records.push({ habitId, date: today, completedAt: Date.now() })
    this.updateProgress()
    await this.saveData()
    eventBus.emit('habit:checkin', { habitId, date: today } as Object)
    return true
  }

  async uncheckin(habitId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0]
    this.records = this.records.filter(r => !(r.habitId === habitId && r.date === today))
    this.updateProgress()
    await this.saveData()
  }

  async deleteHabit(habitId: string): Promise<void> {
    this.habits = this.habits.filter(h => h.id !== habitId)
    this.records = this.records.filter(r => r.habitId !== habitId)
    this.updateProgress()
    await this.saveData()
  }

  private updateProgress(): void {
    const today = new Date().toISOString().split('T')[0]
    const progress: HabitProgress[] = this.habits.map(habit => {
      const habitRecords = this.records.filter(r => r.habitId === habit.id)
      const todayChecked = habitRecords.some(r => r.date === today)
      return {
        habit,
        streak: this.calculateStreak(habit.id),
        todayChecked,
        totalCheckins: habitRecords.length,
      }
    })
    this.progressObs.setValue(progress)
  }

  private calculateStreak(habitId: string): number {
    const habitRecords = this.records
      .filter(r => r.habitId === habitId)
      .map(r => r.date)
      .sort()
      .reverse()

    if (habitRecords.length === 0) return 0

    let streak = 0
    let expectedDate = new Date()

    for (const dateStr of habitRecords) {
      const date = new Date(dateStr)
      const expected = expectedDate.toISOString().split('T')[0]
      if (dateStr === expected) {
        streak++
        expectedDate.setDate(expectedDate.getDate() - 1)
      } else if (dateStr < expected) {
        break
      }
    }
    return streak
  }

  private async saveData(): Promise<void> {
    if (!this.repo) return
    await this.repo.save('habits', JSON.stringify(this.habits))
    await this.repo.save('records', JSON.stringify(this.records))
  }
}

export const habitCheckinModule = new ArkLayerModule('HabitCheckinApp', [
  { tag: 'HabitCheckinService', phase: BUSINESS_PHASE, factory: () => new HabitCheckinService([]) },
])
