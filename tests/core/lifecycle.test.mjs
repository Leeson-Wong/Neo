/**
 * ServiceManager 的登录 / 登出：依赖顺序、阶段、失败路径、循环依赖、重复登录。
 */
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  CONTEXT,
  Fake,
  GLOBAL_PHASE,
  BUSINESS_PHASE,
  FEATURE_PHASE,
  LAZY_PHASE,
  NeoModule,
  Service,
  deferred,
  serviceManager,
  tick,
  useQuietManager,
} from './_harness.mjs'

serviceManager.register(CONTEXT)

describe('登录：依赖顺序与阶段', () => {
  const logs = useQuietManager()

  test('依赖先加载完，依赖它的服务才开始加载', async () => {
    const order = []
    const gate = deferred()
    const dep = new Fake('Dep', [], {
      load: async () => {
        order.push('dep:load')
        await gate.promise
        order.push('dep:done')
        return true
      },
    })
    const user = new Fake('User', [dep], {
      load: async () => {
        order.push('user:load')
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [user, dep] })

    const login = serviceManager.loginCallback()
    await tick()
    assert.deepEqual(order, ['dep:load'], 'Dep 还没加载完，User 不该开始')
    assert.equal(serviceManager.ready(user), false)

    gate.resolve()
    await login
    assert.deepEqual(order, ['dep:load', 'dep:done', 'user:load'])
    assert.equal(serviceManager.ready(dep), true)
    assert.equal(serviceManager.ready(user), true)
  })

  test('需要等待的阶段全部就绪后，才轮到下一个阶段', async () => {
    const order = []
    const gate = deferred()
    const infra = new Fake('Infra', [], {
      load: async () => {
        order.push('infra')
        await gate.promise
        return true
      },
    })
    const biz = new Fake('Biz', [], {
      load: async () => {
        order.push('biz')
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [infra] })
    serviceManager.load({ phase: BUSINESS_PHASE, sceneList: [biz] })

    let done = false
    const login = serviceManager.loginCallback().then(() => {
      done = true
    })
    await tick()
    assert.deepEqual(order, ['infra'], 'GLOBAL 没完成，BUSINESS 不该开始')
    assert.equal(done, false)

    gate.resolve()
    await login
    assert.deepEqual(order, ['infra', 'biz'])
  })

  test('不等待的阶段只触发、不等待：它还没加载完，loginCallback 就已经结束', async () => {
    const lazyGate = deferred()
    const infra = new Fake('Infra')
    const lazy = new Fake('Lazy', [], { load: () => lazyGate.promise })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [infra] })
    serviceManager.load({ phase: LAZY_PHASE, sceneList: [lazy] })

    await serviceManager.loginCallback()

    assert.equal(serviceManager.ready(infra), true)
    assert.equal(lazy.loads, 1, 'LAZY 被触发了')
    assert.equal(serviceManager.ready(lazy), false, '但没有等它')

    lazyGate.resolve(true)
    await tick()
    assert.equal(serviceManager.ready(lazy), true)
  })

  test('加载模块时拿到上下文，init 只执行一次', async () => {
    const svc = new Fake('Svc')
    serviceManager.loadModule(new NeoModule('M', [{ tag: 'Svc', phase: GLOBAL_PHASE, factory: () => svc }]))
    assert.equal(svc.context, CONTEXT)
    assert.equal(svc.inits, 1)
    assert.equal(serviceManager.get('Svc'), svc)

    await serviceManager.loginCallback()
    assert.equal(svc.inits, 1)
  })

  test('tag 默认取类名，显式声明的优先', () => {
    class UserService extends Service {}
    class Explicit extends Service {
      tag = 'explicit'
    }
    assert.equal(new UserService([]).tag, 'UserService')
    assert.equal(new Explicit([]).tag, 'explicit')
  })
})

describe('登录：失败路径', () => {
  const logs = useQuietManager()

  test('load() 返回 false：标成 FAILED、打日志，loginCallback 照常结束', async () => {
    const bad = new Fake('Bad', [], { load: async () => false })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [bad] })

    await serviceManager.loginCallback()

    assert.equal(serviceManager.ready(bad), false)
    assert.deepEqual(serviceManager.getFailedTags(), ['Bad'])
    assert.ok(logs.error.some((line) => line.includes("'Bad' load() returned false")), logs.error.join('\n'))
  })

  test('load() 抛错：同样标成 FAILED，日志里带着错误', async () => {
    const bad = new Fake('Bad', [], {
      load: async () => {
        throw new Error('network down')
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [bad] })

    await serviceManager.loginCallback()

    assert.deepEqual(serviceManager.getFailedTags(), ['Bad'])
    assert.ok(
      logs.error.some((line) => line.includes("'Bad' load() threw an error") && line.includes('network down')),
      logs.error.join('\n'),
    )
  })

  test('依赖失败的服务：依赖它的不启动，后面需要等待的阶段也不触发，不相干的照常启动', async () => {
    const bad = new Fake('Bad', [], { load: async () => false })
    const dependent = new Fake('Dependent', [bad])
    const sibling = new Fake('Sibling')
    const later = new Fake('Later')
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [dependent, bad, sibling] })
    serviceManager.load({ phase: BUSINESS_PHASE, sceneList: [later] })

    await serviceManager.loginCallback()

    assert.equal(dependent.loads, 0)
    assert.equal(later.loads, 0)
    assert.equal(serviceManager.ready(sibling), true)
    assert.deepEqual(serviceManager.getFailedTags(), ['Bad'])
    assert.ok(
      logs.error.some((line) => line.includes("Service 'Dependent' was not started: Service 'Bad' failed to load")),
      logs.error.join('\n'),
    )
    assert.ok(logs.error.some((line) => line.includes('Phase [BUSINESS] is not started')), logs.error.join('\n'))
  })

  test('不等待的阶段里失败：只打日志，不挡后面的阶段', async () => {
    const bad = new Fake('Bad', [], { load: async () => false })
    const fast = new Fake('Fast')
    const later = new Fake('Later')
    serviceManager.load({ phase: FEATURE_PHASE, sceneList: [bad, fast] })
    serviceManager.load({ phase: LAZY_PHASE, sceneList: [later] })

    await serviceManager.loginCallback()
    await tick()

    assert.equal(later.loads, 1)
    assert.equal(serviceManager.ready(fast), true)
    assert.deepEqual(serviceManager.getFailedTags(), ['Bad'])
    assert.ok(!logs.error.some((line) => line.includes('is not started')), logs.error.join('\n'))
  })

  test('init() 抛错：日志带上服务名，并从 loadModule 抛出来', () => {
    const svc = new Fake('Boom')
    svc.init = () => {
      throw new Error('bad init')
    }

    assert.throws(
      () => serviceManager.loadModule(new NeoModule('M', [{ tag: 'Boom', phase: GLOBAL_PHASE, factory: () => svc }])),
      /bad init/,
    )
    assert.ok(logs.error.some((line) => line.includes("'Boom' init() threw an error")), logs.error.join('\n'))
  })

  test('失败后再登录一次会重试', async () => {
    let healthy = false
    const svc = new Fake('Svc', [], { load: async () => healthy })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    await serviceManager.loginCallback()
    assert.deepEqual(serviceManager.getFailedTags(), ['Svc'])

    healthy = true
    await serviceManager.loginCallback()

    assert.equal(serviceManager.ready(svc), true)
    assert.deepEqual(serviceManager.getFailedTags(), [])
  })

  test('load() 一直不返回：超时后打 warning 指出卡在谁身上', async () => {
    serviceManager.slowWarningMs = 5
    const never = new Fake('Never', [], { load: () => new Promise(() => {}) })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [never] })

    serviceManager.loginCallback()
    await tick(30)

    assert.equal(serviceManager.ready(never), false)
    assert.ok(
      logs.warn.some((line) => line.includes("'Never' is still INITIALIZED after 5ms")),
      logs.warn.join('\n'),
    )
    serviceManager.reset() // 放弃这次登录
  })

  test('加载完才挂上的依赖（ServiceManager 不认识它）：不启动，并说明原因', async () => {
    const ghost = new Fake('Ghost')
    const svc = new Fake('Svc')
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    svc.depServices = [ghost]

    await serviceManager.loginCallback()

    assert.equal(svc.loads, 0)
    assert.equal(ghost.loads, 0)
    assert.ok(
      logs.error.some((line) => line.includes("Service 'Svc' depends on 'Ghost', which is not registered")),
      logs.error.join('\n'),
    )
  })
})

describe('重复登录', () => {
  const logs = useQuietManager()

  test('阶段会等这一次的加载完成，而不是被上一次的 WORKING 标记放行', async () => {
    const gate = deferred()
    let slow = false
    const svc = new Fake('Svc', [], {
      load: async () => {
        if (slow) {
          await gate.promise
        }
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    await serviceManager.loginCallback()
    assert.equal(serviceManager.ready(svc), true)

    slow = true
    let done = false
    const second = serviceManager.loginCallback().then(() => {
      done = true
    })
    await tick()

    assert.equal(svc.loads, 2, '重新加载已经开始')
    assert.equal(done, false, '第二次登录不该被旧的 WORKING 标记立刻放行')
    assert.equal(serviceManager.ready(svc), false, '重新加载期间不算就绪')

    gate.resolve()
    await second
    assert.equal(serviceManager.ready(svc), true)
  })
})

describe('循环依赖', () => {
  const logs = useQuietManager()

  function loadCycle() {
    const b = new Fake('B')
    const a = new Fake('A', [b])
    b.depServices = [a]
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [a, b] })
    return { a, b }
  }

  test('登录：报出环在哪，两个服务都不启动（以前是栈溢出）', async () => {
    const { a, b } = loadCycle()

    await serviceManager.loginCallback()

    assert.equal(a.loads, 0)
    assert.equal(b.loads, 0)
    assert.ok(
      logs.error.some((line) => line.includes('Circular dependency detected: A -> B -> A')),
      logs.error.join('\n'),
    )
  })

  test('登出：各卸载一次，同样不再栈溢出', async () => {
    const { a, b } = loadCycle()

    await serviceManager.logoutCallback()

    assert.equal(a.unloads, 1)
    assert.equal(b.unloads, 1)
    assert.ok(
      logs.error.some((line) => line.includes('Circular dependency detected (unloading anyway): A -> B -> A')),
      logs.error.join('\n'),
    )
  })
})

describe('登出', () => {
  const logs = useQuietManager()

  test('依赖它的服务先卸载，卸载完不再是 WORKING', async () => {
    const order = []
    const dep = new Fake('Dep', [], {
      unload: async () => {
        order.push('dep')
        return true
      },
    })
    const user = new Fake('User', [dep], {
      unload: async () => {
        order.push('user')
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [user, dep] })
    await serviceManager.loginCallback()

    await serviceManager.logoutCallback()

    assert.deepEqual(order, ['user', 'dep'])
    assert.equal(serviceManager.ready(user), false)
    assert.equal(serviceManager.ready(dep), false)
  })

  test('unload() 返回 false 或抛错：标成 FAILED、打日志，不挡别的服务卸载', async () => {
    const bad = new Fake('Bad', [], { unload: async () => false })
    const throwing = new Fake('Throwing', [], {
      unload: async () => {
        throw new Error('disk full')
      },
    })
    const dependent = new Fake('Dependent', [bad])
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [bad, throwing, dependent] })
    await serviceManager.loginCallback()

    await serviceManager.logoutCallback()

    assert.equal(dependent.unloads, 1)
    assert.equal(bad.unloads, 1)
    assert.equal(throwing.unloads, 1)
    assert.deepEqual(serviceManager.getFailedTags().sort(), ['Bad', 'Throwing'])
    assert.ok(logs.error.some((line) => line.includes("'Bad' unload() returned false")), logs.error.join('\n'))
    assert.ok(
      logs.error.some((line) => line.includes("'Throwing' unload() threw an error") && line.includes('disk full')),
      logs.error.join('\n'),
    )
  })

  test('加载失败过的服务，登出时会等到它的 unload() 真正结束', async () => {
    const gate = deferred()
    const svc = new Fake('Svc', [], {
      load: async () => false,
      unload: async () => {
        await gate.promise
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    await serviceManager.loginCallback()
    assert.deepEqual(serviceManager.getFailedTags(), ['Svc'])

    let done = false
    const logout = serviceManager.logoutCallback().then(() => {
      done = true
    })
    await tick()
    assert.equal(done, false, 'unload() 还没结束，登出不该算完成')

    gate.resolve()
    await logout
    assert.deepEqual(serviceManager.getFailedTags(), [])
  })
})

describe('Service.reload()', () => {
  const logs = useQuietManager()

  test('先卸载再加载，两步都结束才 resolve', async () => {
    const order = []
    const gate = deferred()
    let first = true
    const svc = new Fake('Svc', [], {
      load: async () => {
        order.push('load')
        if (!first) {
          await gate.promise
        }
        first = false
        return true
      },
      unload: async () => {
        order.push('unload')
        return true
      },
    })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    await serviceManager.loginCallback()

    let done = false
    const reload = svc.reload().then(() => {
      done = true
    })
    await tick()

    assert.deepEqual(order, ['load', 'unload', 'load'])
    assert.equal(done, false)
    assert.equal(serviceManager.ready(svc), false, '重新加载期间不算就绪')

    gate.resolve()
    await reload
    assert.equal(serviceManager.ready(svc), true)
  })

  test('卸载失败就不再加载', async () => {
    const svc = new Fake('Svc', [], { unload: async () => false })
    serviceManager.load({ phase: GLOBAL_PHASE, sceneList: [svc] })
    await serviceManager.loginCallback()

    await svc.reload()

    assert.equal(svc.loads, 1, '只有第一次登录的那一次加载')
    assert.equal(svc.unloads, 1)
    assert.deepEqual(serviceManager.getFailedTags(), ['Svc'])
  })
})
