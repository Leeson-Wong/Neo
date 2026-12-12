/**
 * Observable 与 StateBinder：Service 数据 → 页面状态 的响应式桥。
 */
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { loadCore, useQuietManager } from './_harness.mjs'

const { Observable } = await loadCore('Observable')
const { StateBinder } = await loadCore('StateBinder')

describe('Observable', () => {
  const logs = useQuietManager()

  test('setValue 用新值通知所有监听者', () => {
    const obs = new Observable('a')
    const seen = []
    obs.onChange((value) => seen.push(`one:${value}`))
    obs.onChange((value) => seen.push(`two:${value}`))

    assert.equal(obs.getValue(), 'a')
    obs.setValue('b')

    assert.equal(obs.getValue(), 'b')
    assert.deepEqual(seen, ['one:b', 'two:b'])
  })

  test('是同一个引用时不通知', () => {
    const obs = new Observable('a')
    let calls = 0
    obs.onChange(() => {
      calls += 1
    })

    obs.setValue('a')
    obs.setValue('b')
    obs.setValue('b')

    assert.equal(calls, 1)
  })

  test('取消监听后不再通知', () => {
    const obs = new Observable(0)
    let mine = 0
    let theirs = 0
    const unlisten = obs.onChange(() => {
      mine += 1
    })
    obs.onChange(() => {
      theirs += 1
    })

    obs.setValue(1)
    unlisten()
    obs.setValue(2)

    assert.equal(mine, 1)
    assert.equal(theirs, 2)
  })

  test('一个监听者抛错，不影响其他监听者', () => {
    const obs = new Observable(0)
    let ok = 0
    obs.onChange(() => {
      throw new Error('listener blew up')
    })
    obs.onChange(() => {
      ok += 1
    })

    obs.setValue(1)

    assert.equal(ok, 1)
    assert.ok(logs.error.some((line) => line.includes('Listener error')), logs.error.join('\n'))
  })
})

describe('StateBinder', () => {
  test('bind：先写入当前值，变化时更新，解绑后不再更新', () => {
    const obs = new Observable('a')
    const page = { text: 'unset' }

    const unbind = StateBinder.bind(obs, page, 'text')
    assert.equal(page.text, 'a', '绑定时就写入当前值')

    obs.setValue('b')
    assert.equal(page.text, 'b')

    unbind()
    obs.setValue('c')
    assert.equal(page.text, 'b', '解绑后不再更新')
  })

  test('bindAll：一次解绑全部', () => {
    const first = new Observable(1)
    const second = new Observable(2)
    const page = { a: 0, b: 0 }

    const unbindAll = StateBinder.bindAll([
      () => StateBinder.bind(first, page, 'a'),
      () => StateBinder.bind(second, page, 'b'),
    ])
    assert.deepEqual(page, { a: 1, b: 2 })

    unbindAll()
    first.setValue(10)
    second.setValue(20)

    assert.deepEqual(page, { a: 1, b: 2 })
  })
})
