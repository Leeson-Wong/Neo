/**
 * 迁移示例：记账 App → ark-layer v0.3
 */
import {
  Service, serviceManager, StateBinder, PreferenceRepository,
  BUSINESS_PHASE, ArkLayerModule, eventBus, LogService
} from 'ark-layer'

interface Expense {
  id: string
  amount: number
  category: string
  note: string
  date: string
  type: string  // 'income' | 'expense'
}

interface ExpenseSummary {
  totalExpense: number
  totalIncome: number
  balance: number
  byCategory: Record<string, number>
}

export class ExpenseTrackerService extends Service {
  private log = new LogService('ExpenseTrackerService')
  private repo: PreferenceRepository<string> | undefined
  private expenses: Expense[] = []
  private summaryObs = new StateBinder.Observable<ExpenseSummary>({
    totalExpense: 0, totalIncome: 0, balance: 0, byCategory: {}
  })

  getSummaryObservable() { return this.summaryObs }

  constructor(services: Service[]) { super(services) }

  init() {
    this.repo = new PreferenceRepository<string>('expenses', this.context!)
  }

  async load(): Promise<boolean> {
    if (this.repo) {
      const json = await this.repo.findById('expenses')
      if (json) this.expenses = JSON.parse(json)
    }
    this.updateSummary()
    return true
  }

  async unload(): Promise<boolean> {
    await this.saveExpenses()
    return true
  }

  async addExpense(amount: number, category: string, note: string, type: string): Promise<void> {
    const expense: Expense = {
      id: String(Date.now()),
      amount,
      category,
      note,
      date: new Date().toISOString().split('T')[0],
      type,
    }
    this.expenses.push(expense)
    this.updateSummary()
    await this.saveExpenses()
    eventBus.emit('expense:added', expense as Object)
  }

  async deleteExpense(id: string): Promise<void> {
    this.expenses = this.expenses.filter(e => e.id !== id)
    this.updateSummary()
    await this.saveExpenses()
  }

  getExpensesByDate(date: string): Expense[] {
    return this.expenses.filter(e => e.date === date)
  }

  getExpensesByMonth(yearMonth: string): Expense[] {
    return this.expenses.filter(e => e.date.startsWith(yearMonth))
  }

  private updateSummary(): void {
    let totalExpense = 0
    let totalIncome = 0
    const byCategory: Record<string, number> = {}

    for (const e of this.expenses) {
      if (e.type === 'expense') {
        totalExpense += e.amount
        byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount
      } else {
        totalIncome += e.amount
      }
    }

    this.summaryObs.setValue({
      totalExpense,
      totalIncome,
      balance: totalIncome - totalExpense,
      byCategory,
    })
  }

  private async saveExpenses(): Promise<void> {
    if (this.repo) await this.repo.save('expenses', JSON.stringify(this.expenses))
  }
}

export const expenseTrackerModule = new ArkLayerModule('ExpenseTrackerApp', [
  { tag: 'ExpenseTrackerService', phase: BUSINESS_PHASE, factory: () => new ExpenseTrackerService([]) },
])
