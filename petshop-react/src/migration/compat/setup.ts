import * as React from 'react'
import { router } from '@/router'
import { subscribeAllStores } from './stores'
import {
  activeInjectionStore,
  withCompatInstance,
  withCompatTracker,
  type CompatInstance,
} from './reactivity'

/**
 * 批量迁移生成的 React 函数组件统一入口。
 * 与 Vue setup 一致：setup 在组件实例生命周期内仅执行一次，创建持久化 ref/reactive/watch/生命周期；
 * 每次 React 重渲染仅调用返回的 __jsx() 渲染函数，从而保留状态并响应 cell 变化。
 */
export function useCompatSetup<T>(setup: () => T): T {
  const [, forceUpdate] = React.useReducer((count: number) => count + 1, 0)
  const instanceRef = React.useRef<CompatInstance | null>(null)
  const setupResultRef = React.useRef<T | undefined>(undefined)
  const unsubscribeRef = React.useRef<Array<() => void>>([])

  if (!instanceRef.current) {
    const instance: CompatInstance = {
      cells: new Set(),
      mountedFns: [],
      unmountedFns: [],
      effectFns: [],
      providedKeys: [],
    }
    instanceRef.current = instance
    setupResultRef.current = withCompatInstance(instance, setup)
    // defineExpose 记录的暴露对象挂到 setup 结果上，供生成的 forwardRef 包装读取
    if (instance.exposed !== undefined) {
      ;(setupResultRef.current as any).__exposed = instance.exposed
    }
    const subscribed = new Set<any>()
    const subscribeCell = (cell: any) => {
      if (subscribed.has(cell)) return
      subscribed.add(cell)
      unsubscribeRef.current.push(cell.subscribe(forceUpdate))
    }
    Array.from(instance.cells).forEach(subscribeCell)

    // __jsx 渲染期间读取到的外部 ref（setup 之外创建）也纳入订阅，避免模板状态更新丢失
    const vm = setupResultRef.current as any
    if (vm && typeof vm.__jsx === 'function') {
      const renderJsx = vm.__jsx
      vm.__jsx = () => {
        const [element, tracked] = withCompatTracker(renderJsx)
        tracked.forEach(subscribeCell)
        return element
      }
    }
  }

  React.useEffect(() => {
    const instance = instanceRef.current!
    const cleanups = instance.effectFns.map((start) => start())
    instance.mountedFns.forEach((fn) => void fn())
    const unsubscribes = unsubscribeRef.current
    const providedKeys = instance.providedKeys
    const unsubscribeRouter: (() => void) | undefined =
      typeof (router as any)?.subscribe === 'function'
        ? ((router as any).subscribe(() => forceUpdate()) as (() => void))
        : undefined
    const unsubscribeStores = subscribeAllStores(forceUpdate)
    return () => {
      if (typeof unsubscribeRouter === 'function') unsubscribeRouter()
      unsubscribeStores()
      cleanups.forEach((cleanup) => { if (typeof cleanup === 'function') cleanup() })
      instance.unmountedFns.forEach((fn) => void fn())
      unsubscribes.forEach((unsubscribe) => unsubscribe())
      providedKeys.forEach((key) => activeInjectionStore.delete(key))
    }
  }, [])

  return setupResultRef.current as T
}
