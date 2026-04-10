import { DataRepository } from "./DataRepository"
import { preferences } from "@kit.ArkData"

/**
 * PreferenceRepository — 基于 @ohos.data.preferences 的 KV 存储
 *
 * 适合存储：用户设置、小型配置、简单实体
 * 数据限制：单个 KV value 不超过 8KB，适合轻量数据
 */
export class PreferenceRepository<T> implements DataRepository<T> {
  private storeName: string
  private context: Context
  private prefs: preferences.Preferences | undefined
  private cache: Map<string, string> = new Map()

  constructor(storeName: string, context: Context) {
    this.storeName = storeName
    this.context = context
  }

  private async getStore(): Promise<preferences.Preferences> {
    if (!this.prefs) {
      this.prefs = await preferences.getPreferences(this.context, this.storeName)
    }
    return this.prefs
  }

  private serialize(entity: T): string {
    return JSON.stringify(entity)
  }

  private deserialize(json: string): T {
    return JSON.parse(json) as T
  }

  async save(id: string, entity: T): Promise<void> {
    const store = await this.getStore()
    const json = this.serialize(entity)
    this.cache.set(id, json)
    await store.put(id, json)
    await store.flush()
  }

  async saveAll(entities: Array<{ id: string, data: T }>): Promise<void> {
    const store = await this.getStore()
    for (const item of entities) {
      const json = this.serialize(item.data)
      this.cache.set(item.id, json)
      await store.put(item.id, json)
    }
    await store.flush()
  }

  async findById(id: string): Promise<T | undefined> {
    // 先查内存缓存
    const cached = this.cache.get(id)
    if (cached !== undefined) {
      return this.deserialize(cached)
    }
    const store = await this.getStore()
    const json = await store.get(id, '') as string
    if (!json) {
      return undefined
    }
    this.cache.set(id, json)
    return this.deserialize(json)
  }

  async findAll(): Promise<T[]> {
    const store = await this.getStore()
    const allKeys = store.getAllKeys()
    const results: T[] = []
    for (const key of allKeys) {
      const json = this.cache.get(key) ?? await store.get(key, '') as string
      if (json) {
        this.cache.set(key, json)
        results.push(this.deserialize(json))
      }
    }
    return results
  }

  async deleteById(id: string): Promise<void> {
    const store = await this.getStore()
    this.cache.delete(id)
    await store.delete(id)
    await store.flush()
  }

  async deleteAll(): Promise<void> {
    const store = await this.getStore()
    this.cache.clear()
    await store.clear()
    await store.flush()
  }

  async count(): Promise<number> {
    const store = await this.getStore()
    return store.getAllKeys().length
  }

  async existsById(id: string): Promise<boolean> {
    const store = await this.getStore()
    return store.has(id)
  }
}
