import type { ValidationRule } from 'neo'

export const TASK_VALIDATION_RULES: Record<string, ValidationRule> = {
  title: {
    required: true,
    minLength: 1,
    maxLength: 100,
    message: 'Title must be 1-100 characters'
  },
  description: {
    maxLength: 500,
    message: 'Description must be under 500 characters'
  },
  categoryId: {
    required: true,
    message: 'Category is required'
  },
  dueDate: {
    custom: (value: Object) => {
      const num = value as number
      if (num > 0 && num < Date.now()) {
        return 'Due date cannot be in the past'
      }
      return undefined
    }
  }
}

export const CATEGORY_VALIDATION_RULES: Record<string, ValidationRule> = {
  name: {
    required: true,
    minLength: 1,
    maxLength: 30,
    message: 'Category name must be 1-30 characters'
  },
  color: {
    required: true,
    pattern: /^#[0-9A-Fa-f]{6}$/,
    message: 'Color must be a valid hex color'
  }
}
