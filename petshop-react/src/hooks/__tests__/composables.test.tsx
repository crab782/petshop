// @vitest-environment jsdom
import React from 'react'
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useAsync } from '../useAsync'
import { useForm } from '../useForm'
import { usePagination } from '../usePagination'
import { useSearch } from '../useSearch'
import { useToast } from '../useToast'

describe('Vue composables → React Hooks 生命周期与依赖对齐', () => {
  describe('useAsync', () => {
    it('卸载后忽略异步结果，不触发状态更新', async () => {
      let resolveFn!: (value: string) => void
      const asyncFn = vi.fn(() => new Promise<string>((resolve) => { resolveFn = resolve }))
      const { result, unmount } = renderHook(() => useAsync(asyncFn))

      let executePromise!: Promise<string | null>
      act(() => {
        executePromise = result.current.execute()
      })

      expect(result.current.loading).toBe(true)
      unmount()

      await act(async () => {
        resolveFn('late')
        await executePromise
      })

      expect(asyncFn).toHaveBeenCalledTimes(1)
    })

    it('始终调用最新的 asyncFn 且 reset 恢复初始值', async () => {
      const first = vi.fn().mockResolvedValue('first')
      const second = vi.fn().mockResolvedValue('second')
      const { result, rerender } = renderHook(
        ({ fn }) => useAsync(fn, 'init'),
        { initialProps: { fn: first } }
      )

      rerender({ fn: second })
      await act(async () => {
        await result.current.execute()
      })

      expect(first).not.toHaveBeenCalled()
      expect(second).toHaveBeenCalledTimes(1)
      expect(result.current.data).toBe('second')

      act(() => { result.current.reset() })
      expect(result.current.data).toBe('init')
      expect(result.current.error).toBeNull()
    })
  })

  describe('useForm', () => {
    it('阻止同一时刻重复提交并传递最新表单数据', async () => {
      let resolveSubmit!: () => void
      const submitFn = vi.fn(() => new Promise<void>((resolve) => { resolveSubmit = resolve }))
      const { result } = renderHook(() => useForm({ name: '' }))

      act(() => { result.current.setFieldValue('name', 'Alice') })

      let first!: Promise<void>
      let second!: Promise<void>
      act(() => {
        first = result.current.handleSubmit(submitFn)
        second = result.current.handleSubmit(submitFn)
      })

      expect(result.current.isSubmitting).toBe(true)
      expect(submitFn).toHaveBeenCalledTimes(1)
      expect(submitFn).toHaveBeenCalledWith({ name: 'Alice' })

      await act(async () => {
        resolveSubmit()
        await Promise.all([first, second])
      })

      expect(result.current.isSubmitting).toBe(false)
    })

    it('validate 使用最新 formData，reset 支持覆盖初始值', () => {
      const { result } = renderHook(() => useForm({ name: '', age: 0 }))

      act(() => { result.current.setFieldValue('name', 'Bob') })
      let valid = false
      act(() => {
        valid = result.current.validate({
          name: (v) => (v ? null : '姓名必填'),
          age: (v) => (v > 0 ? null : '年龄必填')
        })
      })

      expect(valid).toBe(false)
      expect(result.current.errors).toEqual({ age: '年龄必填' })
      expect(result.current.isValid).toBe(false)

      act(() => { result.current.reset({ age: 18 }) })
      expect(result.current.formData).toEqual({ name: '', age: 18 })
      expect(result.current.errors).toEqual({})
      expect(result.current.isValid).toBe(true)
    })
  })

  describe('usePagination', () => {
    it('与 Vue usePagination 的同步派生和边界行为一致', () => {
      const { result } = renderHook(() => usePagination(1, 10))

      act(() => {
        result.current.setTotal(95)
        result.current.nextPage()
      })
      expect(result.current.page).toBe(2)
      expect(result.current.totalPages).toBe(10)
      expect(result.current.hasNextPage).toBe(true)

      act(() => { result.current.lastPage() })
      expect(result.current.page).toBe(10)
      expect(result.current.hasNextPage).toBe(false)

      act(() => { result.current.setPageSize(20) })
      expect(result.current.pageSize).toBe(20)
      expect(result.current.page).toBe(1)
      expect(result.current.totalPages).toBe(5)

      act(() => { result.current.setTotal(5) })
      expect(result.current.totalPages).toBe(1)
      expect(result.current.page).toBe(1)

      act(() => { result.current.reset() })
      expect(result.current.pageSize).toBe(10)
      expect(result.current.total).toBe(0)
    })
  })

  describe('useSearch', () => {
    beforeEach(() => { vi.useFakeTimers() })
    afterEach(() => { vi.useRealTimers() })

    it('按 Vue watch 语义仅在 keyword 变化时防抖，reset 取消待执行定时器', () => {
      const { result, unmount } = renderHook(() => useSearch(300))

      act(() => { vi.advanceTimersByTime(500) })
      expect(result.current.debouncedKeyword).toBe('')

      act(() => { result.current.setKeyword('abc') })
      act(() => { vi.advanceTimersByTime(200) })
      expect(result.current.debouncedKeyword).toBe('')

      act(() => { result.current.setKeyword('abcd') })
      act(() => { vi.advanceTimersByTime(299) })
      expect(result.current.debouncedKeyword).toBe('')

      act(() => { vi.advanceTimersByTime(1) })
      expect(result.current.debouncedKeyword).toBe('abcd')

      act(() => {
        result.current.setKeyword('pending')
        result.current.reset()
      })
      act(() => { vi.advanceTimersByTime(500) })
      expect(result.current.keyword).toBe('')
      expect(result.current.debouncedKeyword).toBe('')
      expect(result.current.filters).toEqual({})

      unmount()
    })
  })

  describe('useToast', () => {
    it('所有组件实例共享同一 toast 队列（对应 Vue 模块级 ref）', () => {
      const first = renderHook(() => useToast())
      const second = renderHook(() => useToast())

      act(() => { first.result.current.success('shared') })

      expect(first.result.current.toasts).toHaveLength(1)
      expect(second.result.current.toasts).toHaveLength(1)
      expect(second.result.current.toasts[0].message).toBe('shared')

      const id = second.result.current.toasts[0].id
      act(() => { second.result.current.removeToast(id) })
      expect(first.result.current.toasts).toHaveLength(0)
      expect(second.result.current.toasts).toHaveLength(0)

      first.unmount()
      second.unmount()
    })
  })
})
