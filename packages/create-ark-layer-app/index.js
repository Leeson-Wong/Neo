#!/usr/bin/env node

/**
 * create-ark-layer-app — 脚手架工具
 *
 * 用法: npx create-ark-layer-app my-app
 *
 * 生成一个新的 HarmonyOS 项目，预配置 ark-layer：
 * - Service 模板（domain/）
 * - 基础设施层（infra/）
 * - 入口页面（pages/）
 * - Module 声明
 * - oh-package.json5（已依赖 ark-layer）
 */

const fs = require('fs')
const path = require('path')

const appName = process.argv[2]
if (!appName) {
  console.error('Usage: npx create-ark-layer-app <app-name>')
  process.exit(1)
}

const base = path.join(process.cwd(), appName)

// 目录结构
const dirs = [
  'entry/src/main/ets/core',
  'entry/src/main/ets/domain/app',
  'entry/src/main/ets/infra',
  'entry/src/main/ets/pages',
  'entry/src/main/resources/base/element',
  'entry/src/main/resources/base/media',
  'entry/src/main/resources/rawfile',
]

// 创建目录
dirs.forEach(dir => {
  fs.mkdirSync(path.join(base, dir), { recursive: true })
})

// ========================
// 文件模板
// ========================

const templates: Record<string, string> = {}

// oh-package.json5
templates['oh-package.json5'] = `{
  "name": "${appName}",
  "version": "1.0.0",
  "description": "A HarmonyOS app built with ark-layer",
  "main": "",
  "author": "",
  "license": "MIT",
  "dependencies": {
    "ark-layer": "^0.3.0"
  }
}`

// MyApp.ets — 应用入口
templates['entry/src/main/ets/MyApp.ets'] = `import {
  serviceManager, ArkLayerModule, GLOBAL_PHASE, BUSINESS_PHASE
} from 'ark-layer'
import { AppService } from './domain/app/AppService'

const appModule = new ArkLayerModule('App', [
  { tag: 'AppService', phase: BUSINESS_PHASE, factory: () => new AppService([]) },
])

export class MyApp {
  static async init(context: Context): Promise<void> {
    serviceManager.register(context)
    serviceManager.loadModule(appModule)
    await serviceManager.loginCallback()
  }
}`

// AppService.ets — 业务 Service 模板
templates['entry/src/main/ets/domain/app/AppService.ets'] = `import { Service, LogService, StateBinder } from 'ark-layer'

interface AppData {
  title: string
  version: string
}

export class AppService extends Service {
  private log = new LogService('AppService')
  private dataObs = new StateBinder.Observable<AppData>({
    title: '${appName}',
    version: '1.0.0',
  })

  getDataObservable() { return this.dataObs }

  init() {
    this.log.info('AppService initialized')
  }

  async load(): Promise<boolean> {
    this.log.info('AppService loaded')
    return true
  }

  async unload(): Promise<boolean> {
    return true
  }
}`

// Index.ets — 首页
templates['entry/src/main/ets/pages/Index.ets'] = `import { serviceManager, StateBinder } from 'ark-layer'
import { AppService } from '../domain/app/AppService'

@Entry
@Component
struct Index {
  @State title: string = ''

  aboutToAppear() {
    const appService = serviceManager.get<AppService>('AppService')!
    StateBinder.bind(appService.getDataObservable(), this, 'title')
  }

  build() {
    Column() {
      Text(this.title)
        .fontSize(28)
        .fontWeight(FontWeight.Bold)
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }
}`

// 写入文件
for (const [filePath, content] of Object.entries(templates)) {
  const fullPath = path.join(base, filePath)
  fs.writeFileSync(fullPath, content, 'utf-8')
}

console.log(`
✅ Created ${appName} with ark-layer!

Next steps:
  cd ${appName}
  # Open in DevEco Studio
  # Build & Run

Project structure:
  entry/src/main/ets/
  ├── MyApp.ets           # App entry (Module + ServiceManager)
  ├── domain/app/         # Business services
  ├── infra/              # Infrastructure (add as needed)
  └── pages/              # ArkUI pages
`)
