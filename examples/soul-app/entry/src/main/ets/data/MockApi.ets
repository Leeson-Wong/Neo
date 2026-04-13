// ========== Mock API Utilities ==========
// Simulates network delay and random errors for all service calls

export class MockApi {
  private static defaultDelay = 300
  private static errorRate = 0.05 // 5% chance of mock error

  static async delay(ms?: number): Promise<void> {
    const d = ms ?? MockApi.defaultDelay + Math.random() * 200
    return new Promise(resolve => setTimeout(resolve, d))
  }

  static async call<T>(mockData: T, options?: {
    delay?: number
    errorRate?: number
    errorMessage?: string
  }): Promise<T> {
    await MockApi.delay(options?.delay)
    const rate = options?.errorRate ?? MockApi.errorRate
    if (Math.random() < rate) {
      throw new Error(options?.errorMessage ?? 'Network error: simulated failure')
    }
    return mockData
  }

  static async paginate<T>(items: T[], page: number, pageSize: number): Promise<T[]> {
    await MockApi.delay(200)
    const start = (page - 1) * pageSize
    return items.slice(start, start + pageSize)
  }

  static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
  }

  static randomFrom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)]
  }

  static randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
}
