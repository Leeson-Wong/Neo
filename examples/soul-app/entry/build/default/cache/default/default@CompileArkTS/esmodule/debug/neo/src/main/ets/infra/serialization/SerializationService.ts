/**
 * SerializationService — 统一序列化服务
 *
 * 扩展 JSON.parse/stringify，支持自定义类型序列化器（Date, Set, Map 等）
 *
 * 用法:
 *   const ser = new SerializationService()
 *   ser.registerSerializer('Date', {
 *     serialize: (d) => (d as Date).toISOString(),
 *     deserialize: (s) => new Date(s as string),
 *   })
 *
 *   const json = ser.stringify({ created: new Date() })
 *   const obj = ser.parse(json)
 *   // obj.created 是 Date 实例
 */
export interface TypeSerializer {
    serialize: (value: Object) => Object;
    deserialize: (value: Object) => Object;
}
export class SerializationService {
    private serializers: Map<string, TypeSerializer> = new Map();
    private typeKey: string;
    constructor(typeKey: string = '__type') {
        this.typeKey = typeKey;
    }
    /**
     * 注册自定义类型序列化器
     */
    register(typeName: string, serializer: TypeSerializer): SerializationService {
        this.serializers.set(typeName, serializer);
        return this;
    }
    /**
     * 序列化为 JSON 字符串
     */
    stringify(value: Object, replacer?: (key: string, value: Object) => Object, space?: number): string {
        const processed = this.processSerialize(value);
        if (replacer) {
            return JSON.stringify(processed, replacer as (key: string, value: Object) => Object, space);
        }
        return JSON.stringify(processed, undefined, space);
    }
    /**
     * 从 JSON 字符串反序列化
     */
    parse<T>(json: string): T {
        const parsed: Object = JSON.parse(json) as Object;
        return this.processDeserialize(parsed) as T;
    }
    /**
     * 注册常用内置序列化器
     */
    registerBuiltins(): SerializationService {
        // Date
        this.register('Date', {
            serialize: (v) => (v as Date).toISOString(),
            deserialize: (v) => new Date(v as string),
        });
        return this;
    }
    private processSerialize(value: Object): Object {
        if (value === null || value === undefined) {
            return value as Object;
        }
        // 检查是否为已注册的自定义类型
        const serializerKeys = Array.from(this.serializers.keys());
        for (const typeName of serializerKeys) {
            const serializer = this.serializers.get(typeName)!;
            if (value.constructor && value.constructor.name === typeName) {
                const result: Record<string, Object> = {};
                result[this.typeKey] = typeName as Object;
                result['value'] = serializer.serialize(value);
                return result as Object;
            }
        }
        // 数组递归处理
        if (Array.isArray(value)) {
            return (value as Object[]).map(item => this.processSerialize(item)) as Object;
        }
        // 对象递归处理
        if (typeof value === 'object') {
            const result: Record<string, Object> = {};
            const obj = value as Record<string, Object>;
            for (const key of Object.keys(obj)) {
                result[key] = this.processSerialize(obj[key]);
            }
            return result as Object;
        }
        return value;
    }
    private processDeserialize(value: Object): Object {
        if (value === null || value === undefined) {
            return value;
        }
        // 检查是否为带类型标记的对象
        if (typeof value === 'object' && !Array.isArray(value)) {
            const obj = value as Record<string, Object>;
            const objKeys = Object.keys(obj);
            if (objKeys.includes(this.typeKey) && objKeys.includes('value')) {
                const typeName = obj[this.typeKey] as string;
                const serializer = this.serializers.get(typeName);
                if (serializer) {
                    return serializer.deserialize(obj['value']);
                }
            }
            // 递归处理普通对象
            const result: Record<string, Object> = {};
            for (const key of Object.keys(obj)) {
                result[key] = this.processDeserialize(obj[key]);
            }
            return result as Object;
        }
        // 数组递归处理
        if (Array.isArray(value)) {
            return (value as Object[]).map(item => this.processDeserialize(item)) as Object;
        }
        return value;
    }
}
