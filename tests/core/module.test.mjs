/**
 * NeoModule：声明校验、加载、合并。
 */
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { BUSINESS_PHASE, CONTEXT, Fake, GLOBAL_PHASE, NeoModule, serviceManager, useQuietManager } from './_harness.mjs'

serviceManager.register(CONTEXT)

function decl(tag, factory = () => new Fake(tag), extra = {}) {
  return { tag, phase: GLOBAL_PHASE, factory, ...extra }
}

describe('NeoModule.validate()', () => {
  const logs = useQuietManager()

  test('依赖齐全时没有错误', () => {
    const module = new NeoModule('M', [decl('A'), decl('B', undefined, { dependencies: ['A'] })])
    assert.deepEqual(module.validate(), [])
  })

  test('依赖不在模块里：报出来', () => {
    const module = new NeoModule('M', [decl('A'), decl('B', undefined, { dependencies: ['NotFound'] })])
    assert.ok(module.validate().some((line) => line.includes("'B' depends on 'NotFound'")), module.validate().join('\n'))
  })

  test('依赖成环：报出来', () => {
    const module = new NeoModule('M', [
      decl('A', undefined, { dependencies: ['B'] }),
      decl('B', undefined, { dependencies: ['A'] }),
    ])
    assert.ok(module.validate().some((line) => line.includes('Circular dependency')), module.validate().join('\n'))
  })

  test('同一个 tag 声明两次：报出来', () => {
    const module = new NeoModule('M', [decl('A'), decl('A', undefined, { phase: BUSINESS_PHASE })])
    assert.ok(
      module.validate().some((line) => line.includes("'A' is declared more than once")),
      module.validate().join('\n'),
    )
  })

  test('校验不过时不加载任何东西，工厂也不会被调用', () => {
    let created = 0
    const factory = () => {
      created += 1
      return new Fake('A')
    }
    serviceManager.loadModule(new NeoModule('M', [decl('A', factory), decl('A', factory)]))

    assert.equal(created, 0)
    assert.equal(serviceManager.get('A'), undefined)
  })
})

describe('NeoModule.load()', () => {
  const logs = useQuietManager()

  test('按声明注入依赖，get(tag) 拿到的是工厂创建的那个实例', async () => {
    const a = new Fake('A')
    const b = new Fake('B')
    serviceManager.loadModule(
      new NeoModule('M', [decl('B', () => b, { dependencies: ['A'], phase: BUSINESS_PHASE }), decl('A', () => a)]),
    )

    assert.equal(serviceManager.get('A'), a)
    assert.equal(serviceManager.get('B'), b)
    assert.deepEqual(b.depServices, [a])

    await serviceManager.loginCallback()
    assert.equal(serviceManager.ready(a), true)
    assert.equal(serviceManager.ready(b), true)
  })

  test('被多个服务依赖的声明只创建一个实例', () => {
    let created = 0
    const shared = () => {
      created += 1
      return new Fake('Shared')
    }
    serviceManager.loadModule(
      new NeoModule('M', [
        decl('Shared', shared),
        decl('X', undefined, { dependencies: ['Shared'] }),
        decl('Y', undefined, { dependencies: ['Shared'] }),
      ]),
    )

    assert.equal(created, 1)
    assert.equal(serviceManager.get('X').depServices[0], serviceManager.get('Y').depServices[0])
  })

  test('声明的 tag 和服务自己的 tag 不一致：打 error 指出两个名字', () => {
    const svc = new Fake('RealName')
    serviceManager.loadModule(new NeoModule('M', [decl('declared', () => svc)]))

    // 以服务自己的 tag 为准（一直如此），所以按声明里的名字去 get() 会拿不到
    assert.equal(serviceManager.get('RealName'), svc)
    assert.equal(serviceManager.get('declared'), undefined)
    assert.ok(
      logs.error.some((line) => line.includes("Declaration 'declared' creates a service whose tag is 'RealName'")),
      logs.error.join('\n'),
    )
  })

  test('传了 context 而 ServiceManager 还没有上下文：顺手注册上', () => {
    const previous = serviceManager.context
    serviceManager.context = undefined
    try {
      const svc = new Fake('Svc')
      new NeoModule('M', [decl('Svc', () => svc)]).load(CONTEXT)

      assert.equal(serviceManager.context, CONTEXT)
      assert.equal(svc.context, CONTEXT)
      assert.equal(svc.inits, 1)
    } finally {
      serviceManager.context = previous
    }
  })

  test('ServiceManager 已有上下文时，不会被模块传进来的 context 覆盖', () => {
    const svc = new Fake('Svc')
    new NeoModule('M', [decl('Svc', () => svc)]).load({ name: 'another-context' })

    assert.equal(serviceManager.context, CONTEXT)
    assert.equal(svc.context, CONTEXT)
  })
})

describe('NeoModule.merge()', () => {
  const logs = useQuietManager()

  test('两边的声明都在；同名的以当前模块为准', () => {
    const mine = new Fake('Shared-mine')
    const theirs = new Fake('Shared-theirs')
    const merged = new NeoModule('Left', [decl('Shared', () => mine)]).merge(
      new NeoModule('Right', [decl('Shared', () => theirs), decl('OnlyRight', () => new Fake('OnlyRight'))]),
    )

    assert.deepEqual(
      merged.declarations.map((d) => d.tag).sort(),
      ['OnlyRight', 'Shared'],
    )
    serviceManager.loadModule(merged)
    assert.equal(serviceManager.get('Shared-mine'), mine)
    assert.equal(serviceManager.get('Shared-theirs'), undefined)
  })
})
