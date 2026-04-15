// Neo Website — i18n Language Toggle (English page)

const translations = {
  en: {
    hero_badge: 'Open-source DI for HarmonyOS',
    hero_title: 'Build HarmonyOS Apps',
    hero_title_sub: 'with Managed Lifecycle',
    hero_desc: 'Neo is a lightweight dependency injection framework with 30+ utility modules — everything you need to build scalable HarmonyOS applications.',
    features_title: 'Everything You Need',
    features_desc: '30+ production-ready modules covering DI, state, data, networking, and more.',
    qs_title: 'Get Started in 3 Steps',
    qs1_title: 'Install',
    qs2_title: 'Define Modules',
    qs3_title: 'Bootstrap',
    arch_title: 'Phase-Based Loading',
    arch_desc: 'Services load in deterministic phases, ensuring dependencies are ready before use.',
    cmp_title: 'Why Neo?',
    cmp_feature: 'Feature',
    ex_title: 'Real-World Example',
    ex_desc: 'SoulApp — a Soul-style social app showcasing 27 services across 4 phases with 10 pages.',
    ex_services: 'Services',
    ex_pages: 'UI Pages',
    ex_phases: 'Loading Phases',
    ex_files: 'Source Files',
    phil_article: 'Read the full article on Huawei Developer',
    api_title: 'API at a Glance',
    phil_title: 'Design Philosophy',
    phil_desc: 'Born from real-world HarmonyOS projects — structuring small & medium teams against chaotic codebases.',
    phil_problem_title: 'The Problem',
    phil_problem: 'In small-to-medium HarmonyOS teams, business logic is often flat-spread across pages and components. Layering is shallow, coupling is high, and cohesion is low. As features pile up, maintenance cost grows exponentially — making the codebase a "patch-covered garment" that no one dares to refactor.',
    phil_solution_title: 'The Solution',
    phil_solution: 'Neo applies two constraints: (1) a structured 4-layer architecture (infra → domains → features → app entry) with clear boundary permeation rules; (2) modular service constraints with phased, dependency-aware startup ordering — borrowing IoC concepts from the Java/Bean world, adapted for ArkUI.',
    phil_layers_title: '4-Layer Architecture',
    phil_l1: 'Pages, routing, multi-device adaptation',
    phil_l2: 'Feature modules — page interaction only, no data logic',
    phil_l3: 'Business domain modeling, data acquisition, cross-feature services',
    phil_l4: 'Stateless infrastructure — 3rd-party SDKs, databases, networking',
    phil_perf_title: 'Controllable Startup',
    phil_perf: 'Neo makes app startup controllable and predictable through phased loading. Core infrastructure services load synchronously so the app is interactive immediately, while non-critical services continue loading in the background. Each service declares its phase and dependencies — the framework resolves ordering automatically. Every module\'s lifecycle is observable and individually reloadable.',
    phil_p1: 'Sync First',
    phil_p1d: 'Core services ready before UI',
    phil_p2: 'Async Rest',
    phil_p2d: 'Non-critical in background',
    phil_p3: 'Auto Ordering',
    phil_p3d: 'Dependencies resolved',
  },
  zh: {
    hero_badge: '面向鸿蒙的开源 DI 框架',
    hero_title: '构建生命周期更可用的',
    hero_title_sub: '鸿蒙应用',
    hero_desc: 'Neo 是一个轻量级依赖注入框架，内置 30+ 实用模块，助你构建可扩展的鸿蒙应用。',
    features_title: '一站式工具集',
    features_desc: '30+ 生产就绪模块，覆盖 DI、状态管理、数据持久化、网络、主题等。',
    qs_title: '三步快速上手',
    qs1_title: '安装',
    qs2_title: '定义模块',
    qs3_title: '启动',
    arch_title: '分阶段加载',
    arch_desc: '服务按确定性阶段加载，确保依赖在使用前已就绪。',
    cmp_title: '为什么选择 Neo？',
    cmp_feature: '特性',
    ex_title: '真实项目示例',
    ex_desc: 'SoulApp — Soul 风格社交应用，27 个服务横跨 4 个阶段，10 个页面。',
    ex_services: '服务',
    ex_pages: 'UI 页面',
    ex_phases: '加载阶段',
    ex_files: '源码文件',
    phil_article: '阅读华为开发者联盟完整文章',
    api_title: 'API 速览',
    phil_title: '设计理念',
    phil_desc: '源自真实鸿蒙项目的实战沉淀——为中小团队对抗混乱代码而生。',
    phil_problem_title: '问题',
    phil_problem: '在中小型鸿蒙开发团队中，业务逻辑往往平铺在组件和页面中。层级浅、耦合高、内聚差。随着功能叠加，维护成本指数级增长——代码变成一件"百衲衣"，谁也不敢重构。',
    phil_solution_title: '方案',
    phil_solution: 'Neo 施加两种约束：(1) 结构化的四层架构（基础设施 → 领域 → 功能 → 应用入口），层级边界有明确的渗透规则；(2) 模块化服务约束，通过分阶段、依赖感知的启动编排——借鉴 Java/Bean 世界的 IoC 概念，适配 ArkUI。',
    phil_layers_title: '四层架构',
    phil_l1: '页面、路由、一多适配',
    phil_l2: '功能模块页面层——只处理页面交互，不处理数据逻辑',
    phil_l3: '领域建模层——业务数据获取与跨功能服务',
    phil_l4: '基础设施层——无状态设计，三方 SDK、数据库、网络',
    phil_perf_title: '可控的启动过程',
    phil_perf: 'Neo 通过分阶段加载让应用启动过程可控且可预测。核心基础设施服务同步加载，确保应用立即可交互；非关键服务在后台异步加载。每个服务声明自己的阶段和依赖——框架自动解析加载顺序，保证没有服务在依赖就绪前启动。每个模块的生命周期可观测、可独立重载。',
    phil_p1: '核心先行',
    phil_p1d: '核心服务在 UI 前就绪',
    phil_p2: '非核心异步',
    phil_p2d: '非关键服务后台加载',
    phil_p3: '自动排序',
    phil_p3d: '依赖关系自动解析',
  }
}

let currentLang = 'en'

function applyTranslations(lang) {
  currentLang = lang
  const t = translations[lang]

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n')
    if (t[key]) {
      el.textContent = t[key]
    }
  })

  // Update toggle button text
  const toggle = document.getElementById('lang-toggle')
  if (toggle) {
    toggle.textContent = lang === 'en' ? '中文' : 'English'
  }

  // Re-render dynamic content
  if (typeof renderFeatures === 'function') {
    const features = lang === 'zh' ? featuresZH : featuresEN
    renderFeatures('feature-grid', features)
  }
  if (typeof renderComparison === 'function') {
    const cmp = lang === 'zh' ? comparisonZH : comparisonEN
    renderComparison('comparison-body', cmp)
  }
  if (typeof renderApi === 'function') {
    const api = lang === 'zh' ? apiZH : apiEN
    renderApi('api-grid', api)
  }

  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
}

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('lang-toggle')
  if (!toggle) return

  // Check saved preference
  const saved = localStorage.getItem('neo-lang')
  if (saved && translations[saved]) {
    applyTranslations(saved)
  }

  toggle.addEventListener('click', () => {
    const newLang = currentLang === 'en' ? 'zh' : 'en'
    applyTranslations(newLang)
    localStorage.setItem('neo-lang', newLang)
  })
})
