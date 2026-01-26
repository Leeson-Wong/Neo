# FocusStudy 项目架构准则 (Single HAP 版) 📜

## 1. 核心定位与原则 🎯
本项目采用基于 ArkTS 的结构化开发框架。所有代码必须严格遵守“分层隔离”和“控制反转”原则。
- **物理边界**：由于体量较小（<5w行），在 `entry` 模块内通过文件夹划分 `domain`、`infra` 和 `pages`。
- **逻辑边界**：UI 仅负责渲染，业务逻辑必须下沉至 Service 层。

## 2. 目录层级规范 📂
- `src/main/ets/infra/`: 基础设施层。存放无状态、通用的工具类（如音频播放器封装、Preferences 数据库适配）。
- `src/main/ets/domain/`: 业务领域层。按功能划分文件夹（如 `/focus`, `/achievement`），存放实现 `IService` 的业务逻辑。
- `src/main/ets/pages/`: 表现层。仅存放 ArkUI 组件，通过 `ServiceManager` 获取数据。

## 3. Service 生命周期与依赖 🌳
- **Service 契约**：所有服务必须继承 `Service` 抽象类，实现 `init()`、`load()` 和 `unload()`。
- **依赖声明**：必须通过构造函数中的 `depServices` 显式声明依赖。
- **多阶段加载**：
    - **GLOBAL (priority: 10)**：核心服务，同步初始化，必须完成
        - 示例：数据存储、核心业务服务
    - **BUSINESS (priority: 20)**：业务服务，同步初始化，必须完成
        - 示例：用户服务、认证服务
    - **FEATURE (priority: 30)**：功能服务，并行初始化，不阻塞
        - 示例：统计服务、通知服务
    - **LAZY (priority: 40)**：延迟服务，最后加载
        - 示例：日志服务、分析服务
    - 支持自定义阶段：使用 `createPhase()` 创建自定义配置

### 3.1 ServiceManager API
- **`get<T>(tag: string): T | undefined`** - 根据 tag 获取 Service 实例
    - 类似 Spring 的 `getBean()` 方法
    - 示例：`serviceManager.get<FocusService>('FocusService')`

## 4. 应用层建模 🏗️
- **顶层控制器**：在 `app/` 目录下创建应用层控制器类（非业务代码）
- **职责**：
    - 从 EntryAbility 捕获 Context
    - 声明 Scene 列表（declareScenes）
    - 初始化 ServiceManager
    - 管理全局配置
- **设计原则**：
    - 不可被 domain 层业务依赖
    - 仅作为启动编排者，单向控制 ServiceManager

## 5. 页面路由方案 🧭
- **官方推荐**：Navigation + NavDestination
- **主页面**：
    - 使用 `Navigation` 组件包裹页面内容
    - 创建 `NavPathStack` 实例管理导航栈
    - 使用 `.navDestination()` 注册路由构建器
- **子页面**：
    - 使用 `@NavDestination` 装饰器
    - 声明 `NavPathStack` 成员变量（自动注入）
- **路由跳转**：
    - `navPathStack.pushPathByName(name, param)` - 跳转到子页面
    - `navPathStack.pop()` - 返回上一页
- **不推荐**：使用 `router.pushUrl()`（旧方案）

## 6. 架构规范辅助工具 🛠️

### 6.1 使用 ark-layer Skill

项目提供了专门的 Skill 来帮助检查和生成符合规范的代码：

**调用方式：**
```
/ark-layer
```

**主要功能：**
1. **检查 Service 合规性**
    - 验证是否继承 Service 类
    - 检查依赖声明是否正确
    - 验证生命周期方法实现
    - 检查是否违反 ArkTS 语法限制

2. **生成 Service 模板**
    - 根据需求生成符合规范的 Service 类
    - 自动添加正确的生命周期方法
    - 确保符合 ArkTS 语法

3. **配置 Scene 和 Phase**
    - 帮助选择合适的 Phase
    - 验证 Scene 配置
    - 创建自定义 Phase

4. **检查依赖关系**
    - 检测循环依赖
    - 验证依赖关系完整性
    - 分析依赖合理性

5. **验证分层规范**
    - 检查文件是否放在正确目录
    - 检测跨层引用
    - 验证是否符合分层原则

**使用示例：**
```
/ark-layer 检查 FocusService 是否符合规范
/ark-layer 创建一个 UserProfileService，依赖 StorageService
/ark-layer 检查是否有循环依赖
/ark-layer 验证 Scene 配置是否正确
```

## 7. 严禁事项 🚫
- 严禁在 `@Component` 中直接编写复杂的定时器逻辑或数据库读写。
- 严禁 Service 之间出现循环依赖。
- 严禁跨层级直接引用（如 Infra 层不能引用 Domain 层代码）。
- 严禁使用 ArkTS 不支持的语法（对象展开运算符）。

**提示：** 开发时可以随时使用 `/ark-layer` 检查代码是否违反规范。