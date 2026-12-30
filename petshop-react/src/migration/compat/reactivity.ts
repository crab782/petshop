import * as React from 'react'
import * as ReactDOM from 'react-dom'

/**
 * Vue 响应式 API 的 React hooks 兼容层。
 * 用于由 Vue SFC 批量转换而来的 React 函数组件：不依赖 vue 运行时，
 * 通过 cell 订阅 + useReducer 触发组件重渲染，保持 ref/reactive/computed/watch 语义。
 */
export type Listener = () => void

export interface ReactiveCell {
  get: () => any
  set: (value: any) => void
  notify: () => void
  subscribe: (listener: Listener) => () => void
  track: () => void
}

export interface CompatInstance {
  cells: Set<ReactiveCell>
  mountedFns: Array<() => any>
  unmountedFns: Array<() => any>
  effectFns: Array<() => (() => void) | void>
  providedKeys: any[]
  /** defineExpose 记录的对外暴露对象，供组件模板 ref（forwardRef）读取 */
  exposed?: any
}

let activeCollector: Set<ReactiveCell> | null = null
let activeTracker: Set<ReactiveCell> | null = null
let activeInstance: CompatInstance | null = null
let activeProvideScope: any[] | null = null

export function withCompatInstance<T>(instance: CompatInstance, fn: () => T): T {
  const previousInstance = activeInstance
  const previousCollector = activeCollector
  const previousProvideScope = activeProvideScope
  activeInstance = instance
  activeCollector = instance.cells
  activeProvideScope = instance.providedKeys
  try {
    return fn()
  } finally {
    activeInstance = previousInstance
    activeCollector = previousCollector
    activeProvideScope = previousProvideScope
  }
}

/** 保留向后兼容的 collector 包装 */
export function withCompatCollector(cells: ReactiveCell[], fn: () => void): void {
  const collected = new Set(cells)
  withCompatInstance(
    { cells: collected, mountedFns: [], unmountedFns: [], effectFns: [], providedKeys: [] },
    fn
  )
  cells.length = 0
  collected.forEach((cell) => cells.push(cell))
}

export function withCompatTracker<T>(fn: () => T): [T, ReactiveCell[]] {
  const previous = activeTracker
  const tracked = new Set<ReactiveCell>()
  activeTracker = tracked
  try {
    return [fn(), Array.from(tracked)]
  } finally {
    activeTracker = previous
  }
}

function createCell(getter: () => any, setter: (value: any) => void): ReactiveCell {
  const listeners = new Set<Listener>()
  const cell: ReactiveCell = {
    get: () => {
      activeTracker?.add(cell)
      return getter()
    },
    set: (value: any) => {
      setter(value)
      listeners.forEach((listener) => listener())
    },
    notify: () => {
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener: Listener) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    track: () => { activeCollector?.add(cell) },
  }
  activeCollector?.add(cell)
  return cell
}

export interface Ref<T = any> {
  value: T
  __cell?: ReactiveCell
}

export interface ComputedRef<T = any> {
  value: T
}

export type UnwrapRef<T> = T extends Ref<infer U> ? U : T

export function ref<T = any>(initial?: T): Ref<T> {
  let current = initial
  const cell = createCell(() => current, (next) => { current = next })
  return {
    get value() { return cell.get() as T },
    set value(next: T) { cell.set(next) },
    __cell: cell,
  }
}

export function shallowRef<T>(initial: T): Ref<T> {
  return ref(initial)
}

export function computed<T>(getterOrOptions: (() => T) | { get: () => T; set: (value: any) => void }): ComputedRef<T> {
  if (typeof getterOrOptions === 'function') {
    return { get value() { return (getterOrOptions as () => T)() } }
  }
  const options = getterOrOptions as { get: () => T; set: (value: any) => void }
  return {
    get value() { return options.get() },
    set value(v: any) { options.set(v) }
  }
}

export function reactive<T extends object>(target: T): T {
  let current = target
  const cell = createCell(() => current, (next) => { current = next })
  return new Proxy(current, {
    get(obj, key, receiver) {
      activeTracker?.add(cell)
      return Reflect.get(obj, key, receiver)
    },
    set(obj, key, value, receiver) {
      const result = Reflect.set(obj, key, value, receiver)
      cell.notify()
      return result
    },
    deleteProperty(obj, key) {
      const result = Reflect.deleteProperty(obj, key)
      cell.notify()
      return result
    },
  }) as T
}

export function readonly<T extends object>(target: T): Readonly<T> {
  return target as Readonly<T>
}

export function isRef(value: any): value is Ref {
  return Boolean(value && typeof value === 'object' && '__cell' in value)
}

export function unref<T>(value: T | Ref<T>): T {
  return isRef(value) ? value.value : value
}

export function toRef<T extends object, K extends keyof T>(target: T, key: K): Ref<T[K]> {
  return {
    get value() { return target[key] },
    set value(next: T[K]) { target[key] = next },
  }
}

export function toRefs<T extends object>(target: T): { [K in keyof T]: Ref<T[K]> } {
  const cache = new Map<keyof T, Ref<any>>()
  return new Proxy({} as any, {
    get(_, key: string | symbol) {
      if (!cache.has(key as keyof T)) cache.set(key as keyof T, toRef(target, key as keyof T))
      return cache.get(key as keyof T)
    },
    has(_, key: string | symbol) { return key in target },
    ownKeys() { return Reflect.ownKeys(target) },
    getOwnPropertyDescriptor(_, key: string | symbol) {
      return { enumerable: true, configurable: true, value: toRef(target, key as keyof T) }
    },
  })
}

export function triggerRef(target: Ref): void {
  target.__cell?.set(target.value)
}

export function markRaw<T extends object>(target: T): T {
  return target
}

export function toRaw<T>(target: T): T {
  return isRef(target) ? (target.value as T) : target
}

export function customRef<T>(factory: (track: () => void, trigger: () => void) => { get: () => T; set: (value: T) => void }): Ref<T> {
  // eslint-disable-next-line prefer-const
  let cell!: ReactiveCell
  const instance = factory(
    () => activeTracker?.add(cell),
    () => cell.notify()
  )
  cell = createCell(() => instance.get(), (next) => instance.set(next))
  return {
    get value() { return cell.get() as T },
    set value(next: T) { cell.set(next) },
    __cell: cell,
  }
}

function changed(a: any, b: any, deep: boolean): boolean {
  if (Object.is(a, b)) return false
  if (!deep) return true
  try {
    return JSON.stringify(a) !== JSON.stringify(b)
  } catch {
    return true
  }
}

function readSource(source: any): any {
  if (typeof source === 'function') return source()
  if (Array.isArray(source)) return source.map((item) => unref(item))
  return unref(source)
}

export function watch(
  source: any,
  callback: (...args: any[]) => any,
  options?: { immediate?: boolean; deep?: boolean; flush?: string }
): () => void {
  const [initial, tracked] = withCompatTracker(() => readSource(source))
  let prev = initial
  let stopped = false
  let unsubs: Array<() => void> = []

  const start = () => {
    if (options?.immediate) callback(initial, undefined, () => {})
    const dispatch = () => {
      if (stopped) return
      const [next] = withCompatTracker(() => readSource(source))
      if (changed(prev, next, Boolean(options?.deep))) {
        const old = prev
        prev = next
        callback(next, old, () => {})
      }
    }
    unsubs = tracked.map((cell) => cell.subscribe(dispatch))
  }
  const stop = () => {
    stopped = true
    unsubs.forEach((unsubscribe) => unsubscribe())
    unsubs = []
  }

  if (activeInstance) activeInstance.effectFns.push(start)
  else start()

  return stop
}

export function watchEffect(effect: (onCleanup: (fn: () => void) => void) => any, options?: { flush?: string }): () => void {
  void options
  let cleanup: (() => void) | undefined = undefined
  let unsubs: Array<() => void> = []
  let stopped = false
  const run = () => {
    if (stopped) return
    if (cleanup) cleanup()
    const [result, tracked] = withCompatTracker(() =>
      effect((fn) => { cleanup = fn })
    )
    if (result && typeof (result as any).then === 'function') return
    unsubs.forEach((u) => u())
    unsubs = tracked.map((cell) => cell.subscribe(run))
  }
  const stop = () => {
    stopped = true
    if (cleanup) cleanup()
    unsubs.forEach((u) => u())
    unsubs = []
  }

  if (activeInstance) activeInstance.effectFns.push(run)
  else run()

  return stop
}

export function onMounted(fn: () => any): void {
  if (activeInstance) activeInstance.mountedFns.push(fn)
  else void fn()
}

export function onBeforeMount(fn: () => any): void {
  onMounted(fn)
}

export function onUnmounted(fn: () => any): void {
  if (activeInstance) activeInstance.unmountedFns.push(fn)
}

export function onBeforeUnmount(fn: () => any): void {
  onUnmounted(fn)
}

export function onActivated(fn: () => any): void {
  onMounted(fn)
}

export function onDeactivated(fn: () => any): void {
  onUnmounted(fn)
}

export function onErrorCaptured(fn: (...args: any[]) => any): void {
  void fn
}

export const nextTick = (): Promise<void> => Promise.resolve()

/** 组件实例级 provide/inject 存储：卸载时由 useCompatSetup 清理，避免全局 Map 泄漏 */
export const activeInjectionStore = new Map<any, any>()

export function withCompatProvideScope<T>(ownedKeys: any[], fn: () => T): T {
  const previous = activeProvideScope
  activeProvideScope = ownedKeys
  try {
    return fn()
  } finally {
    activeProvideScope = previous
  }
}

export function provide<T>(key: any, value: T): void {
  activeInjectionStore.set(key, value)
  activeProvideScope?.push(key)
}
export function inject<T>(key: any, defaultValue?: T): T | undefined {
  return activeInjectionStore.has(key) ? activeInjectionStore.get(key) : defaultValue
}

/**
 * defineProps 兼容：把运行时选项对象解析为实际 props 值。
 * Vue 的 defineProps({ videoUrl: { type: String, default: '' } }) 中每个键是规则描述符，
 * 组件代码读取 props.videoUrl 应得到 default 值而非描述符对象（此前返回描述符导致
 * 恢复分支中 props.videoUrl.trim() 之类的调用崩溃）。
 */
export function defineProps<T = any>(options?: any): T {
  const out: Record<string, any> = {}
  if (Array.isArray(options)) {
    for (const key of options) out[key] = undefined
    return out as T
  }
  if (options && typeof options === 'object') {
    for (const [key, rule] of Object.entries(options)) {
      if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
        out[key] = 'default' in (rule as any) ? (rule as any).default : undefined
      } else {
        out[key] = rule
      }
    }
  }
  return out as T
}
export function withDefaults<T extends object, D extends object>(props: T, defaults: D): T & D {
  return { ...defaults, ...props }
}
export function defineEmits<T = any>(): T {
  return (() => {}) as T
}
export function defineExpose(exposed?: any): void {
  if (exposed && activeInstance) activeInstance.exposed = exposed
}

/**
 * 模板 ref 绑定：把 JSX ref 回调收到的 DOM 节点 / 组件实例写入兼容 ref 的 .value。
 * 返回按 ref 对象缓存的稳定回调，保证 React 重渲染时不会反复触发 detach/attach。
 */
export function __bindRef(refObj: { value?: any }): (node: any) => void {
  const holder = refObj as any
  if (!holder.__compatBindFn) {
    holder.__compatBindFn = (node: any) => { holder.value = node }
  }
  return holder.__compatBindFn
}

/**
 * v-for 内的模板 ref：按索引写入数组 ref，保持 Vue「ref in v-for 得到数组」语义。
 * 卸载时该索引位保留为 null，避免后续元素移位导致索引错乱。
 */
export function __bindIndexedRef(refObj: { value?: any }, index: number | string): (node: any) => void {
  const holder = refObj as any
  if (!holder.__compatBindByIndex) holder.__compatBindByIndex = new Map()
  const cache: Map<string, (node: any) => void> = holder.__compatBindByIndex
  const key = String(index)
  if (!cache.has(key)) {
    cache.set(key, (node: any) => {
      const arr = Array.isArray(holder.value) ? holder.value.slice() : []
      arr[Number(index)] = node
      holder.value = arr
    })
  }
  return cache.get(key)!
}

/**
 * $refs 语义：读取属性时自动解包模板 ref（返回 .value），与 Vue 的 $refs 行为一致。
 * 以 getter 传入模板 ref，避免在 setup 顶部引用尚未初始化的 const（TDZ）。
 */
export function __compatRefs(record: Record<string, any>): Record<string, any> {
  return new Proxy(record, {
    get(target, prop) {
      const value = Reflect.get(target, prop)
      return value && typeof value === 'object' && '__cell' in value ? value.value : value
    },
    has(target, prop) {
      return Reflect.has(target, prop)
    },
  })
}

/**
 * 动态函数式 ref 的稳定化：Vue 中 :ref 内联箭头只在挂载/卸载时触发，
 * 而 React 每次渲染若回调身份变化会反复 detach/attach 并触发重渲染死循环。
 * 生成器把 :ref 处理器提升到 setup 作用域的缓存 Map 中，按 (调用点, 索引) 缓存稳定回调。
 */
export function __compatFnRef(
  cache: Map<string, (el: any) => void>,
  key: string,
  handler: (el: any) => void
): (el: any) => void {
  let fn = cache.get(key)
  if (!fn) {
    fn = (el: any) => handler(el)
    cache.set(key, fn)
  }
  return fn
}
export function defineOptions(): void {}
export function defineModel<T = any>(options?: { default?: T }): Ref<T> {
  return ref(options?.default as T)
}
export function useAttrs(): Record<string, any> {
  return {}
}
export function useSlots(): Record<string, any> {
  return {}
}
export function getCurrentInstance(): null {
  return null
}
export function useCssModule(): Record<string, string> {
  return {}
}

export type PropType<T> = (() => T) | { type: any; required?: boolean; default?: any }
export type ComponentPublicInstance = any
export type Component<T = any> = T
export type VNode = React.ReactNode

/** Vue h() 与 Teleport 的 React 等价实现 */
export const h = React.createElement

export const Teleport: React.FC<{ to?: string | Element; disabled?: boolean; children?: React.ReactNode }> = ({
  to,
  disabled,
  children,
}) => {
  if (disabled || typeof document === 'undefined') return React.createElement(React.Fragment, null, children)
  const target = typeof to === 'string' ? document.querySelector(to) : to
  if (!target) return React.createElement(React.Fragment, null, children)
  return ReactDOM.createPortal(children, target)
}
