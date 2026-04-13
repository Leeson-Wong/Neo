import type { DataRepository, SaveAllItem } from "./DataRepository";
import http from "@ohos:net.http";
/**
 * NetworkRepository — 基于 HTTP 网络请求的 DataRepository
 */
/** 默认 HTTP 头 */
const DEFAULT_CONTENT_TYPE: Record<string, string> = {};
export interface NetworkConfig {
    baseUrl: string;
    headers?: Record<string, string>;
    timeout?: number;
}
export class NetworkRepository<T> implements DataRepository<T> {
    private config: NetworkConfig;
    constructor(config: NetworkConfig) {
        this.config = config;
        DEFAULT_CONTENT_TYPE['Content-Type'] = 'application/json';
    }
    private buildUrl(id?: string): string {
        if (id) {
            const base = this.config.baseUrl.endsWith('/')
                ? this.config.baseUrl.slice(0, -1)
                : this.config.baseUrl;
            return `${base}/${id}`;
        }
        return this.config.baseUrl;
    }
    private async request(method: http.RequestMethod, url: string, body?: Object): Promise<Object | undefined> {
        const httpRequest = http.createHttp();
        try {
            const options: http.HttpRequestOptions = {
                method,
                header: this.config.headers ?? DEFAULT_CONTENT_TYPE,
                readTimeout: this.config.timeout ?? 10000,
                connectTimeout: this.config.timeout ?? 10000,
            };
            if (body) {
                options.extraData = JSON.stringify(body);
            }
            const response = await httpRequest.request(url, options);
            if (response.responseCode === 200 || response.responseCode === 201) {
                if (response.result) {
                    return typeof response.result === 'string'
                        ? JSON.parse(response.result)
                        : response.result;
                }
                return undefined;
            }
            throw new Error(`HTTP ${response.responseCode}: ${response.result}`);
        }
        finally {
            httpRequest.destroy();
        }
    }
    async save(id: string, entity: T): Promise<void> {
        await this.request(http.RequestMethod.PUT, this.buildUrl(id), entity as Object);
    }
    async saveAll(entities: SaveAllItem<T>[]): Promise<void> {
        await Promise.all(entities.map(e => this.save(e.id, e.data)));
    }
    async findById(id: string): Promise<T | undefined> {
        const result = await this.request(http.RequestMethod.GET, this.buildUrl(id));
        return result as T | undefined;
    }
    async findAll(): Promise<T[]> {
        const result = await this.request(http.RequestMethod.GET, this.buildUrl());
        if (Array.isArray(result)) {
            return result as T[];
        }
        return [];
    }
    async deleteById(id: string): Promise<void> {
        await this.request(http.RequestMethod.DELETE, this.buildUrl(id));
    }
    async deleteAll(): Promise<void> {
        await this.request(http.RequestMethod.DELETE, this.buildUrl());
    }
    async count(): Promise<number> {
        const all = await this.findAll();
        return all.length;
    }
    async existsById(id: string): Promise<boolean> {
        try {
            const result = await this.findById(id);
            return result !== undefined;
        }
        catch (_e) {
            return false;
        }
    }
}
