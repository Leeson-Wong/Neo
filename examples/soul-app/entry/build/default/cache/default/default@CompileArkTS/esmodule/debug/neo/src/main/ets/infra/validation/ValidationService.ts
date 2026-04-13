/**
 * ValidationService — 数据校验框架
 *
 * 用法:
 *   const validator = new ValidationService()
 *   validator.addRule('name', { required: true, minLength: 2 })
 *   validator.addRule('email', { required: true, pattern: /^.+@.+\..+$/ })
 *   validator.addRule('age', { required: true, min: 0, max: 150 })
 *
 *   const errors = validator.validate({ name: 'A', email: 'bad', age: -1 })
 *   // [{ field: 'name', message: '...' }, { field: 'email', message: '...' }, ...]
 */
export interface ValidationRule {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: RegExp;
    custom?: (value: Object) => string | undefined;
    message?: string;
}
export interface ValidationError {
    field: string;
    message: string;
    value: Object | undefined;
}
export class ValidationService {
    private rules: Map<string, ValidationRule> = new Map();
    /**
     * 添加字段校验规则
     */
    addRule(field: string, rule: ValidationRule): ValidationService {
        this.rules.set(field, rule);
        return this;
    }
    /**
     * 批量添加规则
     */
    addRules(rules: Record<string, ValidationRule>): ValidationService {
        const fields = Object.keys(rules);
        for (const field of fields) {
            this.rules.set(field, rules[field]);
        }
        return this;
    }
    /**
     * 校验数据对象
     * @returns 错误列表，空数组表示校验通过
     */
    validate(data: Record<string, Object>): ValidationError[] {
        const errors: ValidationError[] = [];
        this.rules.forEach((rule, field) => {
            const value = data[field];
            const error = this.validateField(field, value, rule);
            if (error) {
                errors.push(error);
            }
        });
        return errors;
    }
    /**
     * 校验单个字段
     */
    validateField(field: string, value: Object | undefined, rule: ValidationRule): ValidationError | undefined {
        // required
        if (rule.required && (value === undefined || value === null || value === '')) {
            return {
                field,
                message: rule.message ?? `${field} is required`,
                value
            };
        }
        // 跳过后续校验如果值为空且非 required
        if (value === undefined || value === null || value === '') {
            return undefined;
        }
        // minLength (string)
        if (rule.minLength !== undefined && typeof value === 'string') {
            if (value.length < rule.minLength) {
                return { field, message: `${field} must be at least ${rule.minLength} characters`, value };
            }
        }
        // maxLength (string)
        if (rule.maxLength !== undefined && typeof value === 'string') {
            if (value.length > rule.maxLength) {
                return { field, message: `${field} must be at most ${rule.maxLength} characters`, value };
            }
        }
        // min (number)
        if (rule.min !== undefined && typeof value === 'number') {
            if (value < rule.min) {
                return { field, message: `${field} must be at least ${rule.min}`, value };
            }
        }
        // max (number)
        if (rule.max !== undefined && typeof value === 'number') {
            if (value > rule.max) {
                return { field, message: `${field} must be at most ${rule.max}`, value };
            }
        }
        // pattern (regex)
        if (rule.pattern && typeof value === 'string') {
            if (!rule.pattern.test(value)) {
                return { field, message: rule.message ?? `${field} format is invalid`, value };
            }
        }
        // custom validator
        if (rule.custom) {
            const customError = rule.custom(value);
            if (customError) {
                return { field, message: customError, value };
            }
        }
        return undefined;
    }
    /**
     * 清除所有规则
     */
    clear(): void {
        this.rules.clear();
    }
}
