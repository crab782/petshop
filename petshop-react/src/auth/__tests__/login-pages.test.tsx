// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'

const { mockPost } = vi.hoisted(() => ({ mockPost: vi.fn() }))

vi.mock('@/api', () => ({
  api: {
    post: mockPost,
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

import Login from '../../views/auth/Login'
import MerchantLogin from '../../views/auth/MerchantLogin'
import AdminLogin from '../../views/auth/AdminLogin'
import { clearAllTokens } from '../tokens'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

function renderAt(path: string, element: React.ReactElement) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path.split('?')[0]} element={element} />
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('三端登录页迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    clearAllTokens()
  })

  it('用户端校验手机号与密码并展示 Vue 原文案', async () => {
    renderAt('/login', <Login />)
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    expect(await screen.findByText('请输入手机号')).toBeTruthy()
    expect(screen.getByText('请输入密码')).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('请输入11位手机号'), {
      target: { value: '12345' },
    })
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), {
      target: { value: '123' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    expect(await screen.findByText('请输入正确的11位手机号格式')).toBeTruthy()
    expect(screen.getByText('密码长度至少6位')).toBeTruthy()
    expect(mockPost).not.toHaveBeenCalled()
  })

  it('用户端登录成功写入 user_token 并跳转首页/redirect', async () => {
    mockPost.mockResolvedValue({ token: 'user-jwt', user: { id: 1, username: 'xiaoming' } })
    renderAt('/login?redirect=%2Fuser%2Forders', <Login />)

    fireEvent.change(screen.getByPlaceholderText('请输入11位手机号'), {
      target: { value: '13800138000' },
    })
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/user/orders'))
    expect(mockPost).toHaveBeenCalledWith('/api/auth/login', {
      loginIdentifier: '13800138000',
      password: '123456',
      role: 'user',
    })
    expect(localStorage.getItem('user_token')).toBe('user-jwt')
  })

  it('商家端登录成功写入 merchant_token 并跳转商家首页', async () => {
    mockPost.mockResolvedValue({ token: 'merchant-jwt', user: { id: 2, merchantName: '萌宠店' } })
    renderAt('/merchant/login', <MerchantLogin />)
    expect(screen.getByText('立即注册').getAttribute('href')).toBe('/merchant/register')

    fireEvent.change(screen.getByPlaceholderText('请输入手机号'), {
      target: { value: '13900139000' },
    })
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/merchant/home'))
    expect(mockPost).toHaveBeenCalledWith('/api/auth/merchant/login', {
      loginIdentifier: '13900139000',
      password: '123456',
    })
    expect(localStorage.getItem('merchant_token')).toBe('merchant-jwt')
  })

  it('平台端登录成功写入 admin_token 并跳转后台首页', async () => {
    mockPost.mockResolvedValue({ token: 'admin-jwt', user: { id: 3, username: 'admin' } })
    renderAt('/admin/login', <AdminLogin />)

    fireEvent.change(screen.getByPlaceholderText('请输入用户名或手机号'), {
      target: { value: 'admin' },
    })
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/admin/dashboard'))
    expect(mockPost).toHaveBeenCalledWith('/api/auth/admin/login', {
      loginIdentifier: 'admin',
      password: '123456',
    })
    expect(localStorage.getItem('admin_token')).toBe('admin-jwt')
  })

  it('登录接口失败时不跳转并保留登录页', async () => {
    mockPost.mockRejectedValue(new Error('密码错误'))
    renderAt('/login', <Login />)

    fireEvent.change(screen.getByPlaceholderText('请输入11位手机号'), {
      target: { value: '13800138000' },
    })
    fireEvent.change(screen.getByPlaceholderText('请输入密码'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: '登录' }))

    await waitFor(() => expect(mockPost).toHaveBeenCalledTimes(1))
    expect(localStorage.getItem('user_token')).toBeNull()
    expect(screen.queryByTestId('location')).toBeNull()
  })

  it('用户端保留注册、忘记密码、商家登录与平台登录入口', () => {
    renderAt('/login', <Login />)
    expect(screen.getByText('忘记密码？').getAttribute('href')).toBe('/forgot-password')
    expect(screen.getByText('立即注册').getAttribute('href')).toBe('/register')
    expect(screen.getByText('商家登录').closest('a')?.getAttribute('href')).toBe('/merchant/login')
    expect(screen.getByText('平台登录').closest('a')?.getAttribute('href')).toBe('/admin/login')
  })
})
