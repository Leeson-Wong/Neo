import { DataRepository } from "./DataRepository"
import { http } from "@kit.NetworkKit"

/**
 * NetworkRepository — 基于 HTTP 网络请求的 DataRepository
 *
 * 适合 RESTful API 数据源，自动 JSON 序列化
 *
 * 用法:
 *   const userRepo = new NetworkRepository<User>({
 *     baseUrl: 'https://api.example.com/users',
 *     headers: { 'Authorization': 'Bearer xxx' },
 *   })
 *   const user = await userRepo.findById('u1')
 */
export interface NetworkConfig {
  baseUrl: string
  headers?: Record<string, string>
  timeout?: number
}

export class NetworkRepository<T> implements DataRepository<T> {
  private config: NetworkConfig

  constructor(config: NetworkConfig) {
    this.config = config
  }

  private buildUrl(id?: string): string {
    if (id) {
      const base = this.config.baseUrl.endsWith('/')
        ? this.config.baseUrl.slice(0, -1)
        : this.config.baseUrl
      return `${base}/${id}`
    }
    return this.config.baseUrl
  }

  private async request(method: http.RequestMethod, url: string, body?: Object): Promise<Object | undefined> {
    const httpRequest = http.createHttp()
    try {
      const options: http.HttpRequestOptions = {
        method,
        header: this.config.headers ?? { 'Content-Type': 'application/json' },
        readTimeout: this.config.timeout ?? 10000,
        connectTimeout: this.config.timeout ?? 10000,
      }
      if (body) {
        options.extraData = JSON.stringify(body)
      }
      const response = await httpRequest.request(url, options)
      if (response.responseCode === 200 || response.responseCode === 201) {
        if (response.result) {
          return typeof response.result === 'string'
            ? JSON.parse(response.result)
            : response.result
        }
        return undefined
      }
      throw new Error(`HTTP ${response.responseCode}: ${response.result}`)
    } finally {
      httpRequest.destroy()
    }
  }

  async save(id: string, entity: T): Promise<void> {
    await this.request(http.RequestMethod.PUT, this.buildUrl(id), entity as Object)
  }

  async saveAll(entities: Array<{ id: string, data: T }>): Promise<void> {
    await Promise.all(entities.map(e => this.save(e.id, e.data)))
  }

  async findById(id: string): Promise<T | undefined> {
    const result = await this.request(http.RequestMethod.GET, this.buildUrl(id))
    return result as T | undefined
  }

  async findAll(): Promise<T[]> {
    const result = await this.request(http.RequestMethod.GET, this.buildUrl())
    if (Array.isArray(result)) {
      return result as T[]
    }
    return []
  }

  async deleteById(id: string): Promise<void> {
    await this.request(http.RequestMethod.DELETE, this.buildUrl(id))
  }

  async deleteAll(): Promise<void> {
    await this.request(http.RequestMethod.DELETE, this.buildUrl())
  }

  async count(): Promise<number> {
    const all = await this.findAll()
    return all.length
  }

  async existsById(id: string): Promise<boolean> {
    try {
      const result = await this.findById(id)
      return result !== undefined
    } catch {
      return false
    }
  }
}
