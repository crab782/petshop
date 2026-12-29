import { create } from 'zustand'

/** 对应 Pinia useCounterStore('counter') */
export const useCounterStore = create<CounterState>()((set) => ({
  count: 0,
  doubleCount: 0,
  increment: () =>
    set((state) => ({ count: state.count + 1, doubleCount: (state.count + 1) * 2 })),
}))

interface CounterState {
  count: number
  doubleCount: number
  increment: () => void
}
