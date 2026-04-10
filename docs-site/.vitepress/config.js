// VitePress 配置 — ark-layer 文档站
export default {
  title: 'ark-layer',
  description: '鸿蒙生态的 Koin + Spring 精华',
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: 'API', link: '/api/service-manager' },
      { text: '示例', link: '/examples/minimal' },
      { text: 'GitHub', link: 'https://github.com/ark-layer/ark-layer' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '入门',
          items: [
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '安装', link: '/guide/installation' },
            { text: '项目结构', link: '/guide/project-structure' },
          ],
        },
        {
          text: '核心概念',
          items: [
            { text: 'Service & ServiceManager', link: '/guide/service' },
            { text: 'Module 系统', link: '/guide/module' },
            { text: 'Scope 作用域', link: '/guide/scope' },
            { text: 'StateBinder', link: '/guide/state-binder' },
            { text: '多阶段加载', link: '/guide/phases' },
          ],
        },
        {
          text: '基础设施',
          items: [
            { text: 'DataRepository', link: '/guide/data-repository' },
            { text: 'ConfigService', link: '/guide/config' },
            { text: 'EventBus', link: '/guide/event-bus' },
            { text: 'CacheService', link: '/guide/cache' },
            { text: 'ThemeManager', link: '/guide/theme' },
            { text: '拦截器', link: '/guide/interceptor' },
          ],
        },
        {
          text: '进阶',
          items: [
            { text: '迁移指南', link: '/guide/migration' },
            { text: '最佳实践', link: '/guide/best-practices' },
            { text: '架构设计', link: '/guide/architecture' },
          ],
        },
      ],
      '/api/': [
        { text: 'ServiceManager', link: '/api/service-manager' },
        { text: 'ArkLayerModule', link: '/api/module' },
        { text: 'Scope', link: '/api/scope' },
        { text: 'StateBinder', link: '/api/state-binder' },
        { text: 'DataRepository', link: '/api/data-repository' },
        { text: 'ConfigService', link: '/api/config' },
        { text: 'EventBus', link: '/api/event-bus' },
        { text: 'CacheService', link: '/api/cache' },
        { text: 'ThemeManager', link: '/api/theme' },
      ],
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/ark-layer/ark-layer' },
    ],
  },
}
