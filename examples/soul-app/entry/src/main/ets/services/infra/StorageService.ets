// ========== StorageService — GLOBAL_PHASE ==========
import { Service } from 'neo'

export class StorageService extends Service {
  override tag = 'StorageService'
  private store: Map<string, string> = new Map()

  override init(): void {}

  async load(): Promise<boolean> {
    // Mock: load persisted data
    this.store.set('theme', 'auto')
    this.store.set('language', 'zh-CN')
    return true
  }

  async put(key: string, value: string): Promise<void> {
    this.store.set(key, value)
  }

  async get(key: string, defaultValue?: string): Promise<string | undefined> {
    return this.store.get(key) ?? defaultValue
  }

  async remove(key: string): Promise<void> {
    this.store.delete(key)
  }

  async clear(): Promise<void> {
    this.store.clear()
  }

  async getAll(): Promise<Record<string, string>> {
    const result: Record<string, string> = {}
    this.store.forEach((v, k) => { result[k] = v })
    return result
  }
}
