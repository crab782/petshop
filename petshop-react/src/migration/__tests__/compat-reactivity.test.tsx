// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { ref, reactive, watch, provide, inject } from '@/migration/compat'
import { useCompatSetup } from '@/migration/compat/setup'

describe('Vue 响应式兼容层修复回归', () => {
  it('useCompatSetup 订阅后续渲染新增的 cell，并在卸载后清理订阅', () => {
    const listeners: Array<() => void> = []
    const external = ref(0)
    const origSubscribe = external.__cell!.subscribe
    external.__cell!.subscribe = (listener) => {
      listeners.push(listener)
      return origSubscribe(listener)
    }

    function Demo() {
      const __vm = useCompatSetup(() => {
        const extra = ref('init')
        return {
          __jsx: () => (
            <button onClick={() => { external.value += 1; extra.value = `v${external.value}` }}>
              {external.value}:{extra.value}
            </button>
          ),
        }
      })
      return __vm.__jsx()
    }

    const { unmount } = render(<Demo />)
    expect(screen.getByRole('button').textContent).toBe('0:init')
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button').textContent).toBe('1:v1')
    expect(listeners.length).toBe(1)
    unmount()
    expect(listeners.length).toBe(1)
  })

  it('reactive 多次修改不会产生滞后一拍的旧值', () => {
    function Demo() {
      const __vm = useCompatSetup(() => {
        const form = reactive({ count: 0 })
        return {
          __jsx: () => (
            <button onClick={() => { form.count += 1; form.count += 1 }}>
              {form.count}
            </button>
          ),
        }
      })
      return __vm.__jsx()
    }

    render(<Demo />)
    expect(screen.getByRole('button').textContent).toBe('0')
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button').textContent).toBe('2')
  })

  it('watch 返回可调用的停止函数', () => {
    const source = ref(0)
    const spy = vi.fn()
    function Demo() {
      const __vm = useCompatSetup(() => {
        const stop = watch(source, (val) => spy(val))
        return { __jsx: () => <button onClick={stop}>stop</button> }
      })
      return __vm.__jsx()
    }

    render(<Demo />)
    act(() => { source.value = 1 })
    expect(spy).toHaveBeenCalledWith(1)
    fireEvent.click(screen.getByRole('button'))
    act(() => { source.value = 2 })
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('provide 的键在组件卸载后被清理，不残留全局存储', () => {
    const KEY = Symbol('compat-provide-test')
    function Child() {
      return <span>{String(inject(KEY, 'missing'))}</span>
    }
    function Demo() {
      const __vm = useCompatSetup(() => {
        provide(KEY, 'value')
        return { __jsx: () => <Child /> }
      })
      return __vm.__jsx()
    }

    const { unmount } = render(<Demo />)
    expect(screen.getByText('value')).toBeTruthy()
    unmount()
    expect(inject(KEY, 'missing')).toBe('missing')
  })
})
