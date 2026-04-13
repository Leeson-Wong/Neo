/**
 * Converter — 类型转换服务
 *
 * 用法:
 *   const converter = new ConverterService()
 *   converter.register('string', 'number', (v) => Number(v))
 *   converter.register('string', 'Date', (v) => new Date(v as string))
 *
 *   const num = converter.convert('42', 'number')   // 42 (number)
 *   const date = converter.convert('2024-01-01', 'Date')  // Date object
 */
export class ConverterService {
    private converters: Map<string, Map<string, (value: Object) => Object>> = new Map();
    /**
     * 注册类型转换器
     */
    register(fromType: string, toType: string, converter: (value: Object) => Object): ConverterService {
        if (!this.converters.has(fromType)) {
            this.converters.set(fromType, new Map());
        }
        this.converters.get(fromType)!.set(toType, converter);
        return this;
    }
    /**
     * 执行类型转换
     */
    convert(value: Object, toType: string): Object {
        const fromType = typeof value === 'object' ? (value?.constructor?.name ?? 'object') : typeof value;
        // 同类型直接返回
        if (fromType === toType) {
            return value;
        }
        const typeConverters = this.converters.get(fromType);
        if (!typeConverters) {
            throw new Error(`[Converter] No converters registered for source type '${fromType}'`);
        }
        const converter = typeConverters.get(toType);
        if (!converter) {
            throw new Error(`[Converter] No converter from '${fromType}' to '${toType}'`);
        }
        return converter(value);
    }
    /**
     * 尝试转换，失败返回 undefined
     */
    tryConvert(value: Object, toType: string): Object | undefined {
        try {
            return this.convert(value, toType);
        }
        catch (e) {
            return undefined;
        }
    }
    /**
     * 注册内置常用转换器
     */
    registerBuiltins(): ConverterService {
        // string → number
        this.register('string', 'number', (v) => {
            const n = Number(v);
            if (isNaN(n))
                throw new Error(`Cannot convert '${v}' to number`);
            return n;
        });
        // number → string
        this.register('number', 'string', (v) => String(v));
        // string → boolean
        this.register('string', 'boolean', (v) => {
            const s = (v as string).toLowerCase();
            return s === 'true' || s === '1' || s === 'yes';
        });
        // string → Date
        this.register('string', 'Date', (v) => new Date(v as string));
        // number → Date (timestamp)
        this.register('number', 'Date', (v) => new Date(v as number));
        return this;
    }
}
