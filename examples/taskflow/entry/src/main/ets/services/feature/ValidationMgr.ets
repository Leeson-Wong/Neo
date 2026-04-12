import { Service, ValidationService, LogService } from 'neo'
import { TASK_VALIDATION_RULES, CATEGORY_VALIDATION_RULES } from '../../data/ValidationRules'

export class ValidationMgr extends Service {
  override tag = 'ValidationMgr'
  private log = new LogService('ValidationMgr')

  private taskValidation: ValidationService = new ValidationService()
  private categoryValidation: ValidationService = new ValidationService()

  init(): void {
    // Register validation rules
    this.taskValidation.addRules(TASK_VALIDATION_RULES)
    this.categoryValidation.addRules(CATEGORY_VALIDATION_RULES)

    this.log.info('ValidationMgr initialized with task and category rules')
  }

  override async load(): Promise<boolean> {
    return true
  }

  validateTask(data: Record<string, Object>): Object[] {
    return this.taskValidation.validate(data) as Object[]
  }

  validateCategory(data: Record<string, Object>): Object[] {
    return this.categoryValidation.validate(data) as Object[]
  }

  validateField(field: string, value: Object | undefined, isCategory: boolean = false): Object | undefined {
    const rules = isCategory ? CATEGORY_VALIDATION_RULES : TASK_VALIDATION_RULES
    const rule = rules[field]
    if (!rule) return undefined

    const svc = isCategory ? this.categoryValidation : this.taskValidation
    return svc.validateField(field, value, rule) as Object | undefined
  }
}
