#!/usr/bin/env node
/**
 * 跑 neo core 的逻辑测试（node:test）。不需要 DevEco，也不需要设备：
 *
 *   node scripts/test-core.mjs              全部
 *   node scripts/test-core.mjs lifecycle    只跑文件名里带 lifecycle 的
 *
 * 需要 Node >= 22.7。
 *
 * core 是纯逻辑，不碰任何系统能力，所以把 .ets 拷成 .ts、交给 Node 自带的类型擦除就能直接执行，
 * 跑的就是打进 HAR 的那份源码。这里对源码只做两处机械改写：
 *   1. 相对导入补上 .ts 扩展名（Node 的 ESM 要求写全）
 *   2. 去掉 @kit.* 的导入。core 只把 kit 当类型用（common.Context），擦掉类型后本来就不剩什么。
 *      哪天 core 真的在运行时用到系统能力，这里会直接报「未定义」，到时再给那个能力做桩。
 *
 * 另外给导出的接口补一个同名占位导出：类型擦除后接口在运行时并不存在，
 * 而 ArkTS 的编译器会自动丢掉只当类型用的导入，Node 不会。
 *
 * ArkTS 的语法约束（any、展开运算符那些）这里不检查，仍然要靠 DevEco 编译 HAR 来保证。
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const coreDir = join(root, 'neo', 'src', 'main', 'ets', 'core')
const testsDir = join(root, 'tests', 'core')

const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 22 || (major === 22 && minor < 7)) {
  console.error(`需要 Node >= 22.7，当前是 ${process.versions.node}`)
  process.exit(1)
}

const outDir = mkdtempSync(join(tmpdir(), 'neo-core-'))
try {
  for (const name of readdirSync(coreDir)) {
    if (!name.endsWith('.ets')) {
      continue
    }
    const source = readFileSync(join(coreDir, name), 'utf8')
      .replace(/^import\s+\{[^}]*\}\s+from\s+["']@kit\.[^"']+["'];?[ \t]*\r?$/gm, '')
      .replace(/(from\s+["'])(\.{1,2}\/[^"']+)(["'])/g, '$1$2.ts$3')
    // 接口和类型别名擦掉类型后就不存在了，但源码里是照常 import 进来的（`import { AppPropagation }`）。
    // 给它们补一个同名占位导出，这些只在类型位置用的名字才链接得上。
    const interfaces = [...source.matchAll(/^export (?:interface|type) (\w+)/gm)].map(([, name]) => `export const ${name} = undefined;`)
    writeFileSync(join(outDir, name.replace(/\.ets$/, '.ts')), interfaces.length > 0 ? `${source}\n${interfaces.join('\n')}\n` : source)
  }

  const filter = process.argv[2] ?? ''
  const tests = readdirSync(testsDir)
    .filter((name) => name.endsWith('.test.mjs') && name.includes(filter))
    .sort()
    .map((name) => join(testsDir, name))
  if (tests.length === 0) {
    console.error(`tests/core 下没有文件名包含「${filter}」的 .test.mjs`)
    process.exit(1)
  }

  // 每个用例最多跑 10 秒：登录/登出一旦退化回「永远挂起」，测试会超时变红，而不是跟着一起挂死
  const result = spawnSync(
    process.execPath,
    [
      '--experimental-transform-types',
      '--disable-warning=ExperimentalWarning',
      '--test',
      '--test-timeout=10000',
      ...tests,
    ],
    { stdio: 'inherit', env: { ...process.env, NEO_CORE_DIR: outDir } },
  )
  process.exitCode = result.status ?? 1
} finally {
  rmSync(outDir, { recursive: true, force: true })
}
