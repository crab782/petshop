/** Pinia 兼容层：React 侧 store 已由 Zustand 实现，直接透传 storeToRefs / defineStore 语义 */
export function storeToRefs<T extends object>(store: T): T {
  return store
}

export function defineStore<T>(id: string, setup: () => T): () => T {
  let instance: T | null = null
  return () => {
    if (!instance) instance = setup()
    return instance
  }
}

export function createPinia(): object {
  return {}
}
