// @vitest-environment jsdom
import React from 'react'
import { renderHook, act, waitFor } from '@testing-library/react'
import { beforeEach } from 'vitest'
import { vi } from 'vitest'
import { useAsync } from '../useAsync'
import { useForm } from '../useForm'
import { usePagination } from '../usePagination'
import { useSearch } from '../useSearch'
import { useToast } from '../useToast'
import { usePermission } from '../usePermission'

describe('useAsync', () => {
  it('should handle async operations', async () => {
    const mockFn = vi.fn().mockResolvedValue('data')
    const { result } = renderHook(() => useAsync(mockFn))

    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBeNull()

    await act(async () => {
      await result.current.execute()
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.data).toBe('data')
    expect(result.current.error).toBeNull()
  })

  it('should handle errors', async () => {
    const mockFn = vi.fn().mockRejectedValue(new Error('test error'))
    const { result } = renderHook(() => useAsync(mockFn))

    await act(async () => {
      await result.current.execute()
    })

    expect(result.current.error).toBeInstanceOf(Error)
    expect(result.current.data).toBeNull()
  })

  it('should reset state', async () => {
    const mockFn = vi.fn().mockResolvedValue('data')
    const { result } = renderHook(() => useAsync(mockFn))

    await act(async () => {
      await result.current.execute()
    })

    expect(result.current.data).toBe('data')

    act(() => {
      result.current.reset()
    })

    expect(result.current.data).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })
})

describe('useForm', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => useForm({ name: '', email: '' }))

    expect(result.current.formData.name).toBe('')
    expect(result.current.formData.email).toBe('')
    expect(result.current.isValid).toBe(true)
  })

  it('should update field values', () => {
    const { result } = renderHook(() => useForm({ name: '', email: '' }))

    act(() => {
      result.current.setFieldValue('name', 'John')
    })

    expect(result.current.formData.name).toBe('John')
  })

  it('should validate form', () => {
    const { result } = renderHook(() => useForm({ name: '', email: '' }))

    let valid = true
    act(() => {
      valid = result.current.validate({
        name: (value) => (value ? null : 'Name is required'),
        email: (value) => (value ? null : 'Email is required')
      })
    })

    expect(valid).toBe(false)
    expect(result.current.errors.name).toBe('Name is required')
    expect(result.current.errors.email).toBe('Email is required')
  })

  it('should clear errors', () => {
    const { result } = renderHook(() => useForm({ name: '', email: '' }))

    act(() => {
      result.current.validate({
        name: (value) => (value ? null : 'Name is required')
      })
    })

    expect(result.current.errors.name).toBe('Name is required')

    act(() => {
      result.current.clearErrors()
    })

    expect(result.current.errors.name).toBeUndefined()
  })
})

describe('usePagination', () => {
  it('should initialize with default values', () => {
    const { result } = renderHook(() => usePagination(1, 10))

    expect(result.current.page).toBe(1)
    expect(result.current.pageSize).toBe(10)
    expect(result.current.total).toBe(0)
    expect(result.current.totalPages).toBe(1)
  })

  it('should calculate total pages correctly', () => {
    const { result } = renderHook(() => usePagination())

    act(() => {
      result.current.setTotal(95)
    })

    expect(result.current.totalPages).toBe(10)
  })

  it('should navigate to next page', () => {
    const { result } = renderHook(() => usePagination())

    act(() => {
      result.current.setTotal(100)
      result.current.nextPage()
    })

    expect(result.current.page).toBe(2)
  })

  it('should navigate to previous page', () => {
    const { result } = renderHook(() => usePagination())

    act(() => {
      result.current.setTotal(100)
      result.current.nextPage()
      result.current.prevPage()
    })

    expect(result.current.page).toBe(1)
  })

  it('should not go beyond page boundaries', () => {
    const { result } = renderHook(() => usePagination())

    act(() => {
      result.current.setTotal(20)
      result.current.prevPage()
    })

    expect(result.current.page).toBe(1)

    act(() => {
      result.current.nextPage()
      result.current.nextPage()
    })

    expect(result.current.page).toBe(2)
  })
})

describe('useSearch', () => {
  it('should initialize with empty values', () => {
    const { result } = renderHook(() => useSearch())

    expect(result.current.keyword).toBe('')
    expect(result.current.debouncedKeyword).toBe('')
    expect(result.current.filters).toEqual({})
  })

  it('should update keyword', () => {
    const { result } = renderHook(() => useSearch())

    act(() => {
      result.current.setKeyword('test')
    })

    expect(result.current.keyword).toBe('test')
  })

  it('should debounce keyword', async () => {
    const { result } = renderHook(() => useSearch(100))

    act(() => {
      result.current.setKeyword('test')
    })

    expect(result.current.keyword).toBe('test')
    expect(result.current.debouncedKeyword).toBe('')

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 120))
    })

    expect(result.current.debouncedKeyword).toBe('test')
  })

  it('should manage filters', () => {
    const { result } = renderHook(() => useSearch())

    act(() => {
      result.current.setFilter('category', 'electronics')
    })

    expect(result.current.filters.category).toBe('electronics')

    act(() => {
      result.current.removeFilter('category')
    })

    expect(result.current.filters.category).toBeUndefined()
  })

  it('should reset search', () => {
    const { result } = renderHook(() => useSearch())

    act(() => {
      result.current.setKeyword('test')
      result.current.setFilter('category', 'electronics')
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.keyword).toBe('')
    expect(result.current.filters).toEqual({})
  })
})

describe('useToast', () => {
  beforeEach(() => {
    const { result, unmount } = renderHook(() => useToast())
    act(() => {
      result.current.toasts.forEach((toast) => result.current.removeToast(toast.id))
    })
    unmount()
  })

  it('should add and remove toasts', async () => {
    const { result } = renderHook(() => useToast())

    expect(result.current.toasts).toHaveLength(0)

    act(() => {
      result.current.success('Success message')
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].type).toBe('success')
    expect(result.current.toasts[0].message).toBe('Success message')

    await waitFor(() => {
      expect(result.current.toasts).toHaveLength(0)
    }, { timeout: 3500 })
  })

  it('should support different toast types', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.error('Error message')
      result.current.warning('Warning message')
      result.current.info('Info message')
    })

    expect(result.current.toasts).toHaveLength(3)
    expect(result.current.toasts.map(t => t.type)).toEqual(['error', 'warning', 'info'])
  })

  it('should remove toast manually', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success('Test')
    })

    const toastId = result.current.toasts[0].id

    act(() => {
      result.current.removeToast(toastId)
    })

    expect(result.current.toasts).toHaveLength(0)
  })
})

describe('usePermission', () => {
  it('should initialize with permissions', () => {
    const { result } = renderHook(() => usePermission(['user:read', 'user:write']))

    expect(result.current.permissions).toEqual(['user:read', 'user:write'])
  })

  it('should check single permission', () => {
    const { result } = renderHook(() => usePermission(['user:read', 'user:write']))

    expect(result.current.hasPermission('user:read')).toBe(true)
    expect(result.current.hasPermission('user:delete')).toBe(false)
  })

  it('should check any permission', () => {
    const { result } = renderHook(() => usePermission(['user:read', 'user:write']))

    expect(result.current.hasAnyPermission(['user:read', 'admin:read'])).toBe(true)
    expect(result.current.hasAnyPermission(['admin:read', 'admin:write'])).toBe(false)
  })

  it('should check all permissions', () => {
    const { result } = renderHook(() => usePermission(['user:read', 'user:write']))

    expect(result.current.hasAllPermissions(['user:read', 'user:write'])).toBe(true)
    expect(result.current.hasAllPermissions(['user:read', 'admin:read'])).toBe(false)
  })

  it('should update permissions', () => {
    const { result } = renderHook(() => usePermission(['user:read']))

    act(() => {
      result.current.setPermissions(['user:read', 'user:write', 'admin:read'])
    })

    expect(result.current.permissions).toEqual(['user:read', 'user:write', 'admin:read'])
  })

  it('should clear permissions', () => {
    const { result } = renderHook(() => usePermission(['user:read', 'user:write']))

    act(() => {
      result.current.clearPermissions()
    })

    expect(result.current.permissions).toEqual([])
  })
})
