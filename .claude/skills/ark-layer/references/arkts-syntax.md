# ArkTS 语法限制和替代方案

## 概述

ArkTS 是 TypeScript 的严格子集，为了优化性能和内存管理，某些 TypeScript/JavaScript 语法不被支持。本文档详细说明这些限制并提供替代方案。

## 严禁使用的语法

### 1. 对象展开运算符 (Object Spread)

**❌ 不支持**：

```typescript
const oldObj = { name: 'Alice', age: 25 }
const newObj = { ...oldObj, city: 'Beijing' }
```

**✅ 替代方案 1：使用 Object.assign**

```typescript
const oldObj = { name: 'Alice', age: 25 }
const newObj: Record<string, any> = Object.assign({}, oldObj, { city: 'Beijing' })
```

**✅ 替代方案 2：手动复制**

```typescript
const oldObj = { name: 'Alice', age: 25 }
const newObj: Record<string, any> = {}

// 复制原有属性
Object.keys(oldObj).forEach(key => {
  newObj[key] = oldObj[key]
})

// 添加新属性
newObj['city'] = 'Beijing'
```

**✅ 替代方案 3：逐个赋值**

```typescript
const oldObj = { name: 'Alice', age: 25 }
const newObj: Record<string, any> = {
  name: oldObj.name,
  age: oldObj.age,
  city: 'Beijing'
}
```

### 2. 数组展开运算符 (Array Spread)

**❌ 不支持**：

```typescript
const arr1 = [1, 2, 3]
const arr2 = [...arr1, 4, 5]
```

**✅ 替代方案 1：使用 concat**

```typescript
const arr1 = [1, 2, 3]
const arr2 = arr1.concat([4, 5])
```

**✅ 替代方案 2：使用 slice 和 push**

```typescript
const arr1 = [1, 2, 3]
const arr2: number[] = arr1.slice()  // 复制
arr2.push(4, 5)
```

**✅ 替代方案 3：手动复制**

```typescript
const arr1 = [1, 2, 3]
const arr2: number[] = []

arr1.forEach(item => {
  arr2.push(item)
})

arr2.push(4, 5)
```

### 3. 对象解构赋值 (Object Destructuring)

**❌ 不支持**：

```typescript
const user = { name: 'Alice', age: 25, email: 'alice@example.com' }
const { name, age } = user
```

**✅ 替代方案：使用点语法**

```typescript
const user = { name: 'Alice', age: 25, email: 'alice@example.com' }
const name = user.name
const age = user.age
```

**完整示例对比**：

```typescript
// ❌ 错误：解构赋值
function processUser(user: UserInfo): void {
  const { name, age, email } = user
  console.log(name, age, email)
}

// ✅ 正确：点语法
function processUser(user: UserInfo): void {
  const name = user.name
  const age = user.age
  const email = user.email
  console.log(name, age, email)
}
```

### 4. 数组解构赋值 (Array Destructuring)

**❌ 不支持**：

```typescript
const arr = [1, 2, 3, 4, 5]
const [first, second] = arr
```

**✅ 替代方案：使用索引访问**

```typescript
const arr = [1, 2, 3, 4, 5]
const first = arr[0]
const second = arr[1]
```

**完整示例对比**：

```typescript
// ❌ 错误：数组解构
function getFirstTwo(arr: number[]): void {
  const [first, second] = arr
  console.log(first, second)
}

// ✅ 正确：索引访问
function getFirstTwo(arr: number[]): void {
  const first = arr[0]
  const second = arr[1]
  console.log(first, second)
}
```

### 5. throw 语句

**❌ 不支持**：

```typescript
function validate(input: string): void {
  if (!input) {
    throw new Error('Input is required')
  }
}
```

**✅ 替代方案：返回错误状态**

```typescript
function validate(input: string): boolean {
  if (!input) {
    console.error('Input is required')
    return false
  }
  return true
}

// 使用时检查返回值
if (!validate(input)) {
  // 处理错误
}
```

**✅ 异步函数的替代方案**：

```typescript
// ❌ 错误
async function loadData(): Promise<Data> {
  const response = await fetch('/data')
  if (!response.ok) {
    throw new Error('Failed to load data')
  }
  return response.json()
}

// ✅ 正确
async function loadData(): Promise<Data | null> {
  try {
    const response = await fetch('/data')
    if (!response.ok) {
      console.error('Failed to load data')
      return null
    }
    return await response.json()
  } catch (error) {
    console.error('Load data error:', error)
    return null
  }
}
```

## 常见场景的完整示例

### 场景 1：合并多个对象

```typescript
// ❌ 错误
const config = { ...defaultConfig, ...userConfig, theme: 'dark' }

// ✅ 正确
const config: Record<string, any> = Object.assign({}, defaultConfig, userConfig)
config['theme'] = 'dark'
```

### 场景 2：复制数组并添加元素

```typescript
// ❌ 错误
const newArr = [...oldArr, newItem]

// ✅ 正确
const newArr = oldArr.slice()
newArr.push(newItem)
```

### 场景 3：函数参数解构

```typescript
// ❌ 错误
function createUser({ name, age, email }: UserInfo): void {
  console.log(name, age, email)
}

// ✅ 正确
function createUser(user: UserInfo): void {
  console.log(user.name, user.age, user.email)
}
```

### 场景 4：交换变量

```typescript
// ❌ 错误
let a = 1, b = 2
[a, b] = [b, a]

// ✅ 正确
let a = 1, b = 2
const temp = a
a = b
b = temp
```

### 场景 5：从对象中提取部分属性

```typescript
// ❌ 错误
const user = { id: 1, name: 'Alice', age: 25, email: 'alice@example.com' }
const { id, name } = user

// ✅ 正确
const user = { id: 1, name: 'Alice', age: 25, email: 'alice@example.com' }
const id = user.id
const name = user.name
```

### 场景 6：Service 中的错误处理

```typescript
// ❌ 错误
async load(): Promise<boolean> {
  const response = await this.networkService.get('/data')
  if (!response.success) {
    throw new Error('Failed to load data')
  }
  return true
}

// ✅ 正确
async load(): Promise<boolean> {
  try {
    const response = await this.networkService.get('/data')
    if (!response.success) {
      console.error('Failed to load data')
      return false
    }
    return true
  } catch (error) {
    console.error('Load error:', error)
    return false
  }
}
```

## 实用工具函数

### 对象操作工具

```typescript
// 工具类：ObjectUtils
export class ObjectUtils {
  /**
   * 合并多个对象
   */
  static merge<T extends Record<string, any>>(...objects: T[]): T {
    const result: Record<string, any> = {}
    objects.forEach(obj => {
      Object.keys(obj).forEach(key => {
        result[key] = obj[key]
      })
    })
    return result as T
  }

  /**
   * 复制对象
   */
  static copy<T extends Record<string, any>>(obj: T): T {
    const copy: Record<string, any> = {}
    Object.keys(obj).forEach(key => {
      copy[key] = obj[key]
    })
    return copy as T
  }

  /**
   * 获取对象的多个属性
   */
  static pick<T extends Record<string, any>, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Pick<T, K> {
    const result: Partial<T> = {}
    keys.forEach(key => {
      if (key in obj) {
        result[key] = obj[key]
      }
    })
    return result as Pick<T, K>
  }

  /**
   * 排除对象的某些属性
   */
  static omit<T extends Record<string, any>, K extends keyof T>(
    obj: T,
    keys: K[]
  ): Omit<T, K> {
    const result: Record<string, any> = {}
    Object.keys(obj).forEach(key => {
      if (!keys.includes(key as K)) {
        result[key] = obj[key]
      }
    })
    return result as Omit<T, K>
  }
}
```

### 数组操作工具

```typescript
// 工具类：ArrayUtils
export class ArrayUtils {
  /**
   * 复制数组
   */
  static copy<T>(arr: T[]): T[] {
    return arr.slice()
  }

  /**
   * 合并数组
   */
  static concat<T>(...arrays: T[][]): T[] {
    const result: T[] = []
    arrays.forEach(arr => {
      arr.forEach(item => {
        result.push(item)
      })
    })
    return result
  }

  /**
   * 在数组开头添加元素
   */
  static unshift<T>(arr: T[], ...items: T[]): T[] {
    const result = arr.slice()
    result.unshift(...items)
    return result
  }

  /**
   * 在数组末尾添加元素
   */
  static push<T>(arr: T[], ...items: T[]): T[] {
    const result = arr.slice()
    result.push(...items)
    return result
  }

  /**
   * 获取数组前 N 个元素
   */
  static first<T>(arr: T[], n: number = 1): T[] {
    return arr.slice(0, n)
  }

  /**
   * 获取数组后 N 个元素
   */
  static last<T>(arr: T[], n: number = 1): T[] {
    return arr.slice(-n)
  }
}
```

## 检查清单

在代码审查或生成代码时，使用以下清单确保符合 ArkTS 语法：

### 对象操作检查

- [ ] 没有使用对象展开运算符 `{ ...obj }`
- [ ] 没有使用对象解构赋值 `const { name } = obj`
- [ ] 使用了 Object.assign 或手动复制来合并对象
- [ ] 使用了点语法来访问对象属性

### 数组操作检查

- [ ] 没有使用数组展开运算符 `[ ...arr ]`
- [ ] 没有使用数组解构赋值 `const [first] = arr`
- [ ] 使用了 concat、slice 等方法来操作数组
- [ ] 使用了索引访问来获取数组元素

### 错误处理检查

- [ ] 没有使用 throw 语句
- [ ] 使用了返回值来表示错误状态
- [ ] 异步函数使用 try-catch 捕获异常
- [ ] 错误信息使用 console.error 记录

## 迁移指南

### 从 TypeScript/JavaScript 迁移到 ArkTS

如果你有现有的 TypeScript/JavaScript 代码需要迁移到 ArkTS，遵循以下步骤：

#### 步骤 1：搜索和替换

**搜索对象展开**：
```bash
# 查找：\{\.\.\.(\w+)\}
# 替换为：Object.assign({}, $1)
```

**搜索数组展开**：
```bash
# 查找：\[\.\.\.(\w+)\]
# 替换为：$1.slice()
```

**搜索对象解构**：
```bash
# 查找：const \{ (\w+), (\w+) \} = (\w+)
# 替换为：const $1 = $3.$1; const $2 = $3.$2
```

**搜索数组解构**：
```bash
# 查找：const \[ (\w+), (\w+) \] = (\w+)
# 替换为：const $1 = $3[0]; const $2 = $3[1]
```

#### 步骤 2：手动检查

替换后，手动检查以下内容：
1. 确保类型声明正确
2. 确保逻辑没有改变
3. 测试代码功能是否正常

#### 步骤 3：使用工具函数

对于复杂的操作，考虑使用上面提供的工具函数来简化代码。

## 最佳实践

### 1. 优先使用内置方法

```typescript
// ✅ 好的做法：使用内置方法
const merged = Object.assign({}, obj1, obj2)
const combined = arr1.concat(arr2)

// ❌ 避免：手动实现（除非必要）
```

### 2. 创建工具函数复用

```typescript
// ✅ 好的做法：使用工具函数
const merged = ObjectUtils.merge(obj1, obj2, obj3)

// ❌ 避免：每次都写一遍复制逻辑
```

### 3. 保持代码简洁

```typescript
// ✅ 好的做法：简洁明了
const name = user.name
const email = user.email

// ❌ 避免：过度复杂
const name = user['name']
const email = user['email']
```

### 4. 统一错误处理模式

```typescript
// ✅ 好的做法：统一返回 boolean
async load(): Promise<boolean> {
  try {
    // 业务逻辑
    return true
  } catch (error) {
    console.error('Load failed:', error)
    return false
  }
}

// ❌ 避免：混合使用多种错误处理方式
```

## 返回主文档

[返回 SKILL.md](../SKILL.md)
