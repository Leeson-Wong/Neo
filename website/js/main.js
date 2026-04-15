// Neo Website — Main JavaScript

// ====== Theme Toggle ======
function initTheme() {
  const toggle = document.getElementById('theme-toggle')
  if (!toggle) return

  // Check saved preference or system preference
  const saved = localStorage.getItem('neo-theme')
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark')
  }

  toggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark')
    const isDark = document.documentElement.classList.contains('dark')
    localStorage.setItem('neo-theme', isDark ? 'dark' : 'light')
  })
}

// ====== Feature Data ======
const featuresEN = [
  { icon: '🏗️', title: 'ServiceManager', desc: 'Central DI container with lifecycle management' },
  { icon: '📦', title: 'NeoModule', desc: 'Declarative module composition with merge support' },
  { icon: '⏱️', title: 'Phase Loading', desc: 'Deterministic GLOBAL → BUSINESS → FEATURE → LAZY loading' },
  { icon: '🔀', title: 'Scope & ScopeManager', desc: 'Page-level service lifecycle with automatic cleanup' },
  { icon: '👁️', title: 'Observable & StateBinder', desc: 'Reactive state binding to ArkUI @State variables' },
  { icon: '💾', title: 'Repository Pattern', desc: 'Preference, RDB, Memory, Network, and Composite repos' },
  { icon: '⚡', title: 'CacheService', desc: 'TTL-based in-memory cache with auto eviction' },
  { icon: '📡', title: 'EventBus', desc: 'Global pub/sub for decoupled service communication' },
  { icon: '🔗', title: 'InterceptorChain', desc: 'AOP-style logging, performance, and error interceptors' },
  { icon: '🔄', title: 'RetryPolicy', desc: 'Exponential backoff with circuit breaker pattern' },
  { icon: '🎨', title: 'ThemeManager', desc: 'Light/dark theme switching with design tokens' },
  { icon: '🌐', title: 'LocalizationService', desc: 'Multi-language support with reactive lang switching' },
  { icon: '📊', title: 'AnalyticsService', desc: 'Event tracking with pluggable backends' },
  { icon: '🔔', title: 'NotificationService', desc: 'System notification integration' },
  { icon: '✅', title: 'ValidationService', desc: 'Declarative field validation with custom rules' },
  { icon: '🔧', title: 'ConfigService', desc: 'JSON config loading with multi-environment profiles' },
]

const featuresZH = [
  { icon: '🏗️', title: 'ServiceManager', desc: '中央 DI 容器，完整生命周期管理' },
  { icon: '📦', title: 'NeoModule', desc: '声明式模块组合，支持 merge 合并' },
  { icon: '⏱️', title: 'Phase 分阶段加载', desc: 'GLOBAL → BUSINESS → FEATURE → LAZY 确定性加载' },
  { icon: '🔀', title: 'Scope & ScopeManager', desc: '页面级服务生命周期，自动资源清理' },
  { icon: '👁️', title: 'Observable & StateBinder', desc: '响应式状态绑定到 ArkUI @State 变量' },
  { icon: '💾', title: 'Repository 数据仓储', desc: 'Preference、RDB、内存、网络、组合仓储' },
  { icon: '⚡', title: 'CacheService', desc: 'TTL 内存缓存，自动过期清理' },
  { icon: '📡', title: 'EventBus', desc: '全局发布/订阅，服务间解耦通信' },
  { icon: '🔗', title: 'InterceptorChain', desc: 'AOP 拦截器：日志、性能、错误处理' },
  { icon: '🔄', title: 'RetryPolicy', desc: '指数退避重试 + 熔断器模式' },
  { icon: '🎨', title: 'ThemeManager', desc: '亮色/暗色主题切换，设计令牌系统' },
  { icon: '🌐', title: 'LocalizationService', desc: '多语言支持，响应式语言切换' },
  { icon: '📊', title: 'AnalyticsService', desc: '事件追踪，可插拔后端' },
  { icon: '🔔', title: 'NotificationService', desc: '系统通知集成' },
  { icon: '✅', title: 'ValidationService', desc: '声明式字段校验，支持自定义规则' },
  { icon: '🔧', title: 'ConfigService', desc: 'JSON 配置加载，多环境 Profile 切换' },
]

// ====== Comparison Data ======
const comparisonEN = [
  ['Platform', 'HarmonyOS ArkUI', 'Android/Kotlin', 'JVM/Spring Boot'],
  ['DI Container', '✅ Built-in', '✅ Module-based', '✅ Annotation-based'],
  ['Phase Loading', '✅ 4 phases + custom', '❌', '❌'],
  ['State Binding', '✅ Observable→@State', '❌', '❌'],
  ['Repository Pattern', '✅ 5 implementations', '❌', '✅ Spring Data'],
  ['Event Bus', '✅ Built-in', '❌', '✅ ApplicationEvent'],
  ['AOP Interceptors', '✅ Chainable', '❌', '✅ @Aspect'],
  ['Theme System', '✅ Design tokens', '❌', '❌'],
  ['Circuit Breaker', '✅ Built-in', '✅ Resilience4j', '✅ Resilience4j'],
  ['Bundle Size', '~50KB', '~1MB', '~15MB'],
]

const comparisonZH = [
  ['平台', 'HarmonyOS ArkUI', 'Android/Kotlin', 'JVM/Spring Boot'],
  ['DI 容器', '✅ 内置', '✅ 基于模块', '✅ 基于注解'],
  ['分阶段加载', '✅ 4 阶段 + 自定义', '❌', '❌'],
  ['状态绑定', '✅ Observable→@State', '❌', '❌'],
  ['Repository 仓储', '✅ 5 种实现', '❌', '✅ Spring Data'],
  ['EventBus', '✅ 内置', '❌', '✅ ApplicationEvent'],
  ['AOP 拦截器', '✅ 可链式组合', '❌', '✅ @Aspect'],
  ['主题系统', '✅ 设计令牌', '❌', '❌'],
  ['熔断器', '✅ 内置', '✅ Resilience4j', '✅ Resilience4j'],
  ['包体积', '~50KB', '~1MB', '~15MB'],
]

// ====== API Data ======
const apiEN = [
  { name: 'ServiceManager', methods: ['register(context)', 'loadModule(module)', 'loginCallback()', 'get<T>(tag)', 'reset()'] },
  { name: 'NeoModule', methods: ['constructor(name, declarations)', 'merge(other)', 'validate()', 'load(context?)'] },
  { name: 'Observable<T>', methods: ['getValue()', 'setValue(v)', 'onChange(listener)'] },
  { name: 'StateBinder', methods: ['bind<T>(obs, comp, key)', 'bindAll(factories)'] },
  { name: 'EventBus', methods: ['on(event, cb)', 'once(event, cb)', 'emit(event, data)', 'off(event, cb)'] },
  { name: 'InterceptorChain', methods: ['add(interceptor)', 'execute(svc, method, target)'] },
  { name: 'CacheService', methods: ['set(key, val, ttl?)', 'get<T>(key)', 'getOrLoad(key, loader)', 'delete(key)'] },
  { name: 'RetryPolicy', methods: ['execute(fn)', 'getState()', 'reset()'] },
  { name: 'ThemeManager', methods: ['current()', 'setDarkMode(bool)', 'applyTheme(name)', 'observe()'] },
  { name: 'ConfigService', methods: ['load(file)', 'get<T>(path)', 'getString(path)', 'set(path, val)'] },
  { name: 'Scope', methods: ['register(service)', 'get(tag)', 'close()', 'bindTo(page)'] },
  { name: 'CoroutineScope', methods: ['launch(task)', 'launchWithTimeout(task, ms)', 'cancelAll()', 'joinAll()'] },
]

const apiZH = [
  { name: 'ServiceManager', methods: ['register(context) — 注册上下文', 'loadModule(module) — 加载模块', 'loginCallback() — 启动回调', 'get<T>(tag) — 获取服务', 'reset() — 重置'] },
  { name: 'NeoModule', methods: ['constructor(name, declarations)', 'merge(other) — 合并模块', 'validate() — 验证完整性', 'load(context?) — 加载'] },
  { name: 'Observable<T>', methods: ['getValue() — 获取当前值', 'setValue(v) — 设置值', 'onChange(listener) — 监听变化'] },
  { name: 'StateBinder', methods: ['bind<T>(obs, comp, key) — 绑定状态', 'bindAll(factories) — 批量绑定'] },
  { name: 'EventBus', methods: ['on(event, cb) — 订阅', 'once(event, cb) — 一次性订阅', 'emit(event, data) — 发送事件', 'off(event, cb) — 取消订阅'] },
  { name: 'InterceptorChain', methods: ['add(interceptor) — 添加拦截器', 'execute(svc, method, target) — 执行'] },
  { name: 'CacheService', methods: ['set(key, val, ttl?) — 设置缓存', 'get<T>(key) — 获取缓存', 'getOrLoad(key, loader) — 获取或加载', 'delete(key) — 删除'] },
  { name: 'RetryPolicy', methods: ['execute(fn) — 执行（带重试）', 'getState() — 获取熔断状态', 'reset() — 重置熔断器'] },
  { name: 'ThemeManager', methods: ['current() — 当前主题', 'setDarkMode(bool) — 暗色模式', 'applyTheme(name) — 应用主题', 'observe() — 观察变化'] },
  { name: 'ConfigService', methods: ['load(file) — 加载配置文件', 'get<T>(path) — 获取配置值', 'getString(path) — 获取字符串', 'set(path, val) — 设置配置'] },
  { name: 'Scope', methods: ['register(service) — 注册服务', 'get(tag) — 获取服务', 'close() — 关闭作用域', 'bindTo(page) — 绑定页面'] },
  { name: 'CoroutineScope', methods: ['launch(task) — 启动异步任务', 'launchWithTimeout(task, ms)', 'cancelAll() — 取消所有', 'joinAll() — 等待全部完成'] },
]

// ====== Renderers ======
function renderFeatures(containerId, features) {
  const grid = document.getElementById(containerId)
  if (!grid) return

  grid.innerHTML = features.map(f => `
    <div class="feature-card bg-white dark:bg-neo-card rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
      <div class="text-2xl mb-3">${f.icon}</div>
      <h3 class="font-semibold text-base mb-2">${f.title}</h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">${f.desc}</p>
    </div>
  `).join('')
}

function renderComparison(containerId, data) {
  const tbody = document.getElementById(containerId)
  if (!tbody) return

  tbody.innerHTML = data.map((row, i) => `
    <tr class="border-b border-gray-100 dark:border-gray-800 ${i % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-800/30'}">
      <td class="py-3 px-4 font-medium">${row[0]}</td>
      <td class="py-3 px-4 text-center font-semibold text-primary-600">${row[1]}</td>
      <td class="py-3 px-4 text-center text-gray-500">${row[2]}</td>
      <td class="py-3 px-4 text-center text-gray-500">${row[3]}</td>
    </tr>
  `).join('')
}

function renderApi(containerId, apis) {
  const grid = document.getElementById(containerId)
  if (!grid) return

  grid.innerHTML = apis.map(api => `
    <div class="api-card bg-white dark:bg-neo-card rounded-xl p-6 border border-gray-100 dark:border-gray-700">
      <h4 class="font-bold text-primary-600 mb-3 font-mono text-sm">${api.name}</h4>
      <ul class="space-y-1.5">
        ${api.methods.map(m => `<li class="text-xs font-mono text-gray-600 dark:text-gray-400">${m}</li>`).join('')}
      </ul>
    </div>
  `).join('')
}

// ====== Scroll Animations ======
function observeSections() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
      }
    })
  }, { threshold: 0.1 })

  document.querySelectorAll('section').forEach(section => {
    section.classList.add('fade-in')
    observer.observe(section)
  })
}

// ====== Initialize ======
document.addEventListener('DOMContentLoaded', () => {
  initTheme()

  // Render English page features
  renderFeatures('feature-grid', featuresEN)
  renderComparison('comparison-body', comparisonEN)
  renderApi('api-grid', apiEN)

  observeSections()
})
