/**
 * Scope：页面级作用域。
 */
import { beforeEach, test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { CONTEXT, Fake, GLOBAL_PHASE, loadCore, serviceManager, tick, useQuietManager } from './_harness.mjs'

const { scopeManager } = await loadCore('Scope')

serviceManager.register(CONTEXT)

describe('Scope', () => {
  const logs = useQuietManager()
  beforeEach(async () => {
    await scopeManager.removeAllScopes()
  })

  test('register() 给还没有上下文的服务补上上下文，并执行 init()', () => {
    const svc = new Fake('Scoped')
    const scope = scopeManager.createScope('page')

    scope.register(svc)

    assert.equal(svc.context, CONTEXT)
    assert.equal(svc.inits, 1)
    assert.equal(scope.get('Scoped'), svc)
  })

  test('已经注册过的服务不会被重复 init', () => {
    const svc = new Fake('Scoped')
    svc.register(CONTEXT)
    const scope = scopeManager.createScope('page')

    scope.register(svc)
    scope.register(svc)

    assert.equal(svc.inits, 1)
  })

  test('ServiceManager 还没有上下文：打 warning，服务照样放进作用域', () => {
    const previous = serviceManager.context
    serviceManager.context = undefined
    try {
      const svc = new Fake('Scoped')
      const scope = scopeManager.createScope('page')

      scope.register(svc)

      assert.equal(svc.context, undefined)
      assert.equal(svc.inits, 0)
      assert.equal(scope.get('Scoped'), svc)
      assert.ok(logs.warn.some((line) => line.includes("No context for 'Scoped'")), logs.warn.join('\n'))
    } finally {
      serviceManager.context = previous
    }
  })

  test('get() 先找作用域里的，找不到再回退到全局', () => {
    const global = new Fake('GlobalSvc')
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [global] })
    const local = new Fake('LocalSvc')
    const scope = scopeManager.createScope('page')
    scope.register(local)

    assert.equal(scope.get('LocalSvc'), local)
    assert.equal(scope.get('GlobalSvc'), global)
    assert.equal(scope.get('Nope'), undefined)
  })

  test('close() 走卸载流程：unload 被调用一次，作用域变为不可用', async () => {
    const svc = new Fake('Scoped')
    const scope = scopeManager.createScope('page')
    scope.register(svc)

    await scope.close()

    assert.equal(svc.unloads, 1)
    assert.equal(scope.isActive(), false)
    assert.equal(scope.get('Scoped'), undefined)
  })

  test('close() 时 unload() 抛错：照样结束，并留下日志', async () => {
    const svc = new Fake('Scoped', [], {
      unload: async () => {
        throw new Error('boom')
      },
    })
    const scope = scopeManager.createScope('page')
    scope.register(svc)

    await scope.close()

    assert.equal(scope.isActive(), false)
    assert.ok(logs.error.some((line) => line.includes("'Scoped' unload() threw an error")), logs.error.join('\n'))
  })

  test('关闭后再 register()：无效，并打 warning', async () => {
    const svc = new Fake('Scoped')
    const scope = scopeManager.createScope('page')
    await scope.close()

    scope.register(svc)

    assert.equal(scope.get('Scoped'), undefined)
    assert.ok(
      logs.warn.some((line) => line.includes("Attempted to register service on closed scope 'page'")),
      logs.warn.join('\n'),
    )
  })
})

describe('Scope.bindTo()', () => {
  const logs = useQuietManager()
  beforeEach(async () => {
    await scopeManager.removeAllScopes()
  })

  test('页面自己的 aboutToDisappear 会带着正确的 this 被调用', async () => {
    const scope = scopeManager.createScope('page')
    const page = {
      seenOn: null,
      aboutToDisappear() {
        this.seenOn = this
      },
    }
    const original = page.aboutToDisappear

    scope.bindTo(page)
    page.aboutToDisappear() // ArkUI 在页面消失时就是这样调的
    await tick()

    assert.equal(page.seenOn, page, 'this 必须是页面自己')
    assert.equal(scope.isActive(), false, '作用域已关闭')
    assert.equal(page.aboutToDisappear, original, '钩子用完即撤，页面回到原样')
  })

  test('页面没有 aboutToDisappear：只关闭作用域，不报错', () => {
    const scope = scopeManager.createScope('page')
    const page = {}

    scope.bindTo(page)

    assert.doesNotThrow(() => page.aboutToDisappear())
    assert.equal(scope.isActive(), false)
  })

  test('已关闭的作用域不再挂钩子', async () => {
    const scope = scopeManager.createScope('page')
    await scope.close()
    const page = {}

    scope.bindTo(page)

    assert.equal(page.aboutToDisappear, undefined)
  })
})
