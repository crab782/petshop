# Custom Hooks

本项目提供了一套可复用的自定义 React Hooks，用于简化常见的前端开发任务。

## 目录

- [useAsync](#useasync) - 异步操作管理
- [useForm](#useform) - 表单处理与验证
- [usePagination](#usepagination) - 分页逻辑管理
- [useSearch](#usesearch) - 搜索与防抖
- [useToast](#usetoast) - 提示消息管理
- [usePermission](#usepermission) - 权限检查

---

## useAsync

管理异步操作的 loading、error 和 data 状态。

### API

```typescript
function useAsync<T>(
  asyncFn: (...args: any[]) => Promise<T>,
  initialValue?: T
): {
  data: T | null
  loading: boolean
  error: Error | null
  execute: (...args: any[]) => Promise<T | null>
  reset: () => void
}
```

### 使用示例

```typescript
import { useAsync } from '@/hooks'

interface User {
  id: number
  name: string
  email: string
}

async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`)
  return response.json()
}

function UserComponent() {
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
```

---

## useForm

处理表单数据、验证和提交。

### API

```typescript
function useForm<T extends Record<string, any>>(
  initialData: T
): {
  formData: T
  errors: Record<string, string>
  isSubmitting: boolean
  isValid: boolean
  setFieldValue: (field: keyof T, value: any) => void
  setFieldError: (field: keyof T, error: string) => void
  clearErrors: () => void
  validate: (rules: Record<keyof T, (value: any) => string | null>) => boolean
  handleSubmit: (submitFn: (data: T) => Promise<void>) => Promise<void>
  reset: (initialData?: Partial<T>) => void
}
```

### 使用示例

```typescript
import { useForm } from '@/hooks'

interface LoginForm {
  username: string
  password: string
}

function LoginForm() {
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
```

---

## usePagination

管理分页逻辑和页码状态。

### API

```typescript
function usePagination(
  defaultPage?: number,
  defaultPageSize?: number
): {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
  setPage: (newPage: number) => void
  setPageSize: (newSize: number) => void
  setTotal: (newTotal: number) => void
  nextPage: () => void
  prevPage: () => void
  firstPage: () => void
  lastPage: () => void
  reset: () => void
}
```

### 使用示例

```typescript
import { usePagination } from '@/hooks'

function ProductList() {
  const pagination = usePagination(1, 10)
  const [products, setProducts] = useState([])

  const loadProducts = async () => {
    const response = await fetch(
      `/api/products?page=${pagination.page}&size=${pagination.pageSize}`
    )
    const data = await response.json()
    setProducts(data.items)
    pagination.setTotal(data.total)
  }

  useEffect(() => {
    loadProducts()
  }, [pagination.page, pagination.pageSize])

  return (
    <div>
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.name}</li>
        ))}
      </ul>

      <div className="pagination">
        <button onClick={pagination.firstPage} disabled={!pagination.hasPrevPage}>
          First
        </button>
        <button onClick={pagination.prevPage} disabled={!pagination.hasPrevPage}>
          Prev
        </button>
        <span>Page {pagination.page} of {pagination.totalPages}</span>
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
```

---

## useSearch

管理搜索条件和防抖。

### API

```typescript
function useSearch(debounceMs?: number): {
  keyword: string
  filters: Record<string, any>
  debouncedKeyword: string
  setKeyword: (value: string) => void
  setFilter: (key: string, value: any) => void
  removeFilter: (key: string) => void
  clearFilters: () => void
  reset: () => void
}
```

### 使用示例

```typescript
import { useSearch } from '@/hooks'

function SearchBar() {
  const search = useSearch(500) // 500ms debounce

  const loadResults = async () => {
    const params = new URLSearchParams({
      keyword: search.debouncedKeyword,
      ...search.filters
    })
    const response = await fetch(`/api/search?${params}`)
    const data = await response.json()
    // Handle results
  }

  useEffect(() => {
    loadResults()
  }, [search.debouncedKeyword, search.filters])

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
```

---

## useToast

管理提示消息（成功、错误、警告、信息）。

### API

```typescript
function useToast(): {
  toasts: Array<{
    id: number
    message: string
    type: 'success' | 'error' | 'warning' | 'info'
    duration?: number
  }>
  success: (message: string, duration?: number) => void
  error: (message: string, duration?: number) => void
  warning: (message: string, duration?: number) => void
  info: (message: string, duration?: number) => void
  removeToast: (id: number) => void
}
```

### 使用示例

```typescript
import { useToast } from '@/hooks'

function ActionButtons() {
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
```

---

## usePermission

管理用户权限检查。

### API

```typescript
function usePermission(initialPermissions?: string[]): {
  hasPermission: (permissionCode: string) => boolean
  hasAnyPermission: (permissionCodes: string[]) => boolean
  hasAllPermissions: (permissionCodes: string[]) => boolean
  setPermissions: (permissions: string[]) => void
  clearPermissions: () => void
  permissions: string[]
}
```

### 使用示例

```typescript
import { usePermission } from '@/hooks'

function PermissionControls() {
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
```

---

## 组合使用示例

在实际应用中，通常会组合使用多个 hooks：

```typescript
import { useAsync, usePagination, useSearch, useToast } from '@/hooks'

function UserManagementPage() {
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

  useEffect(() => {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      size: pagination.pageSize.toString(),
      keyword: search.debouncedKeyword,
      ...search.filters
    })

    execute(params)
  }, [pagination.page, pagination.pageSize, search.debouncedKeyword])

  // ... render logic
}
```

## 类型定义

所有 hooks 都使用 TypeScript 编写，提供完整的类型定义。你可以从对应的 hook 文件中导入类型：

```typescript
import type { Permission } from './usePermission'

interface CustomPermission extends Permission {
  description?: string
}
```

## 最佳实践

1. **useAsync**: 适用于所有异步数据获取场景
2. **useForm**: 适用于复杂表单的验证和提交
3. **usePagination**: 适用于列表数据的分页展示
4. **useSearch**: 适用于带搜索和筛选的列表页面
5. **useToast**: 适用于全局消息提示
6. **usePermission**: 适用于基于权限的 UI 控制

## 测试

每个 hook 都配有完整的单元测试，确保功能正确性。运行测试：

```bash
npm test -- src/hooks
```

## 更多信息

完整的使用示例请参考 `examples.tsx` 文件。
