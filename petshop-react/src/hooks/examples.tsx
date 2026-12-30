import { useRef } from 'react'
/**
 * Hooks 使用示例
 * 
 * 此文件展示了如何使用 petshop-react 项目中的自定义 hooks
 */

import React, { useState } from 'react'
import { useAsync } from './useAsync'
import { useForm } from './useForm'
import { usePagination } from './usePagination'
import { useSearch } from './useSearch'
import { useToast } from './useToast'
import { usePermission } from './usePermission'

// ============================================
// 1. useAsync 使用示例 - 异步操作
// ============================================

interface UserData {
  id: number
  name: string
  email: string
}

async function fetchUser(id: number): Promise<UserData> {
  const response = await fetch(`/api/users/${id}`)
  return response.json()
}

function UserExample() {
  const { data, loading, error, execute, reset } = useAsync(fetchUser)

  const handleLoad = async () => {
    await execute(123)
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  if (!data) return <div>No data</div>

  return (
    <div>
      <h2>{data.name}</h2>
      <p>{data.email}</p>
      <button onClick={handleLoad}>Reload</button>
      <button onClick={reset}>Reset</button>
    </div>
  )
}

// ============================================
// 2. useForm 使用示例 - 表单处理
// ============================================

interface LoginForm {
  username: string
  password: string
}

function LoginFormExample() {
  const { formData, errors, isSubmitting, setFieldValue, validate, handleSubmit } = useForm<LoginForm>({
    username: '',
    password: ''
  })

  const onSubmit = async (data: LoginForm) => {
    console.log('Submitting:', data)
    // API call here
  }

  const handleValidate = () => {
    const valid = validate({
      username: (value) => (value ? null : 'Username is required'),
      password: (value) => (value && value.length >= 6 ? null : 'Password must be at least 6 characters')
    })

    if (valid) {
      handleSubmit(onSubmit)
    }
  }

  return (
    <form>
      <input
        type="text"
        value={formData.username}
        onChange={(e) => setFieldValue('username', e.target.value)}
        placeholder="Username"
      />
      {errors.username && <span className="error">{errors.username}</span>}

      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFieldValue('password', e.target.value)}
        placeholder="Password"
      />
      {errors.password && <span className="error">{errors.password}</span>}

      <button type="button" onClick={handleValidate} disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Login'}
      </button>
    </form>
  )
}

// ============================================
// 3. usePagination 使用示例 - 分页
// ============================================

interface Product {
  id: number
  name: string
  price: number
}

function ProductListExample() {
  const [products, setProducts] = useState<Product[]>([])
  const pagination = usePagination(1, 10)

  const loadProducts = async () => {
    const response = await fetch(
      `/api/products?page=${pagination.page}&size=${pagination.pageSize}`
    )
    const data = await response.json()
    setProducts(data.items)
    pagination.setTotal(data.total)
  }
  const loadProductsRef = useRef(loadProducts)
  loadProductsRef.current = loadProducts

  React.useEffect(() => {
    loadProductsRef.current()
  }, [pagination.page, pagination.pageSize, loadProductsRef])

  return (
    <div>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            {product.name} - ${product.price}
          </li>
        ))}
      </ul>

      <div className="pagination">
        <button onClick={pagination.firstPage} disabled={!pagination.hasPrevPage}>
          First
        </button>
        <button onClick={pagination.prevPage} disabled={!pagination.hasPrevPage}>
          Prev
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button onClick={pagination.nextPage} disabled={!pagination.hasNextPage}>
          Next
        </button>
        <button onClick={pagination.lastPage} disabled={!pagination.hasNextPage}>
          Last
        </button>
      </div>
    </div>
  )
}

// ============================================
// 4. useSearch 使用示例 - 搜索
// ============================================

function SearchExample() {
  const search = useSearch(500) // 500ms debounce

  const loadResults = async () => {
    const params = new URLSearchParams({
      keyword: search.debouncedKeyword,
      ...search.filters
    })
    const response = await fetch(`/api/search?${params}`)
    const data = await response.json()
    void data
    // Handle results
  }
  const loadResultsRef = useRef(loadResults)
  loadResultsRef.current = loadResults

  React.useEffect(() => {
    loadResultsRef.current()
  }, [search.debouncedKeyword, search.filters, loadResultsRef])

  return (
    <div>
      <input
        type="text"
        value={search.keyword}
        onChange={(e) => search.setKeyword(e.target.value)}
        placeholder="Search..."
      />

      <select
        value={search.filters.category || ''}
        onChange={(e) => search.setFilter('category', e.target.value)}
      >
        <option value="">All Categories</option>
        <option value="electronics">Electronics</option>
        <option value="clothing">Clothing</option>
      </select>

      {search.filters.category && (
        <button onClick={() => search.removeFilter('category')}>
          Remove Category Filter
        </button>
      )}

      <button onClick={search.clearFilters}>Clear All Filters</button>
      <button onClick={search.reset}>Reset</button>
    </div>
  )
}

// ============================================
// 5. useToast 使用示例 - 提示消息
// ============================================

function ToastExample() {
  const { toasts, success, error, warning, info, removeToast } = useToast()

  return (
    <div>
      <div className="buttons">
        <button onClick={() => success('Operation successful!')}>
          Show Success
        </button>
        <button onClick={() => error('Something went wrong!')}>
          Show Error
        </button>
        <button onClick={() => warning('Please be careful!')}>
          Show Warning
        </button>
        <button onClick={() => info('Here is some information')}>
          Show Info
        </button>
      </div>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.message}
            <button onClick={() => removeToast(toast.id)}>×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================
// 6. usePermission 使用示例 - 权限检查
// ============================================

function PermissionExample() {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission([
    'user:read',
    'user:write',
    'order:read'
  ])

  return (
    <div>
      {hasPermission('user:read') && (
        <button>View User Details</button>
      )}

      {hasPermission('user:write') && (
        <button>Edit User</button>
      )}

      {hasAnyPermission(['user:write', 'user:delete']) && (
        <button>Manage Users</button>
      )}

      {hasAllPermissions(['order:read', 'order:write']) && (
        <button>Full Order Management</button>
      )}
    </div>
  )
}

// ============================================
// 7. 组合使用示例 - 完整的数据列表页面
// ============================================

interface User {
  id: number
  name: string
  email: string
  role: string
}

function UserManagementPage() {
  // 使用多个 hooks 组合
  const { data, loading, error, execute } = useAsync<User[]>(
    async (params) => {
      const response = await fetch(`/api/users?${params}`)
      return response.json()
    },
    []
  )

  const pagination = usePagination(1, 10)
  const search = useSearch(300)
  const { success, error: showError } = useToast()
  const { hasPermission } = usePermission(['user:read', 'user:write', 'user:delete'])

  // 当分页或搜索条件变化时重新加载数据
  React.useEffect(() => {
    let active = true
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      size: pagination.pageSize.toString(),
      keyword: search.debouncedKeyword,
      ...search.filters
    })

    execute(params)
      .then(() => {
        // Success
      })
      .catch(() => {
        if (active) showError('Failed to load users')
      })
    return () => {
      active = false
    }
  }, [pagination.page, pagination.pageSize, search.debouncedKeyword, search.filters, execute, showError])

  const handleDelete = async (userId: number) => {
    if (!hasPermission('user:delete')) {
      showError('No permission to delete users')
      return
    }

    try {
      await fetch(`/api/users/${userId}`, { method: 'DELETE' })
      success('User deleted successfully')
      execute() // Reload data
    } catch {
      showError('Failed to delete user')
    }
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <h1>User Management</h1>

      {/* Search Bar */}
      <div>
        <input
          type="text"
          value={search.keyword}
          onChange={(e) => search.setKeyword(e.target.value)}
          placeholder="Search users..."
        />
        <select
          value={search.filters.role || ''}
          onChange={(e) => search.setFilter('role', e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>

      {/* User List */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                {hasPermission('user:write') && (
                  <button>Edit</button>
                )}
                <button onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div>
        <button onClick={pagination.prevPage} disabled={!pagination.hasPrevPage}>
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button onClick={pagination.nextPage} disabled={!pagination.hasNextPage}>
          Next
        </button>
      </div>
    </div>
  )
}

export {
  UserExample,
  LoginFormExample,
  ProductListExample,
  SearchExample,
  ToastExample,
  PermissionExample,
  UserManagementPage
}
