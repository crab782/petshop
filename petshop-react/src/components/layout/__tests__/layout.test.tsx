// @vitest-environment jsdom
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AdminLayout } from '../AdminLayout'
import { UserLayout } from '../UserLayout'
import { MerchantLayout } from '../MerchantLayout'
import { DeveloperLayout } from '../DeveloperLayout'
import { BILayout } from '../BILayout'
import { Sidebar, collectParentKeys, hasActiveDescendant } from '../Sidebar'
import { adminMenuConfig } from '../menuConfig/adminMenuConfig'
import { useUserStore } from '@/stores/user'
import { userMenuConfig } from '../menuConfig/userMenuConfig'
import { merchantMenuConfig } from '../menuConfig/merchantMenuConfig'
import { developerMenuConfig } from '../menuConfig/developerMenuConfig'
import { biMenuConfig } from '../menuConfig/biMenuConfig'

const mocks = vi.hoisted(() => {
  // Node 22 的 globalThis.localStorage 访问器会遮蔽 jsdom 实现，测试前注入可控内存存储
  const createStorage = (): Storage => {
    const data = new Map<string, string>()
    return {
      get length() {
        return data.size
      },
      clear: () => data.clear(),
      getItem: (key: string) => data.get(key) ?? null,
      key: (index: number) => Array.from(data.keys())[index] ?? null,
      removeItem: (key: string) => data.delete(key),
      setItem: (key: string, value: string) => data.set(key, String(value)),
    }
  }
  Object.defineProperty(globalThis, 'localStorage', { value: createStorage(), configurable: true })
  Object.defineProperty(globalThis, 'sessionStorage', { value: createStorage(), configurable: true })

  return {
  getCart: vi.fn(async () => [{ id: 1 }, { id: 2 }]),
  getMerchantInfo: vi.fn(async () => ({ name: ' testing 宠物店', logo: '' })),
  getUnreadCount: vi.fn(async () => ({ total: 4, byType: [] })),
  }
})

vi.mock('@/api/user', () => ({ getCart: mocks.getCart }))
vi.mock('@/api/merchant', () => ({ getMerchantInfo: mocks.getMerchantInfo }))
vi.mock('@/api/merchant/oa/reminder', () => ({ getUnreadCount: mocks.getUnreadCount }))
vi.mock('@/components/OaMessageCenter', () => ({
  OaMessageCenter: ({ visible, onOpenChange }: { visible: boolean; onOpenChange: (v: boolean) => void }) =>
    visible ? <div data-testid="oa-message-center" onClick={() => onOpenChange(false)}>OA消息中心</div> : null,
}))

function renderWithRouter(ui: React.ReactElement, initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="*" element={ui} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Vue 主布局 → React 布局迁移校验', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    vi.clearAllMocks()
  })

  it('菜单配置与 Vue 关键路径、层级保持一致', () => {
    expect(adminMenuConfig[0]).toMatchObject({ key: '/admin/dashboard', label: '后台首页' })
    expect(adminMenuConfig.find((item) => item.key === 'oa')?.children?.length).toBe(9)
    expect(userMenuConfig.map((item) => item.key)).toContain('/user/cart')
    expect(userMenuConfig).toHaveLength(17)
    expect(merchantMenuConfig.find((item) => item.key === '/merchant/his')?.children?.length).toBe(7)
    expect(merchantMenuConfig.find((item) => item.key === '/merchant/erp')?.children?.length).toBe(5)
    expect(developerMenuConfig).toHaveLength(5)
    expect(biMenuConfig.find((item) => item.key === '/admin/bi/predictions')?.label).toBe('预测分析')
  })

  it('collectParentKeys / hasActiveDescendant 正确解析多级菜单高亮', () => {
    expect(collectParentKeys(adminMenuConfig, '/admin/oa/material-category')).toEqual(['oa', '/admin/oa/material'])
    expect(hasActiveDescendant(adminMenuConfig.find((item) => item.key === 'erp')!, '/admin/erp/finance/revenue')).toBe(true)
  })

  it('Sidebar：折叠按钮切换 w-52/w-16，展开子菜单并高亮当前路由', () => {
    const { container } = renderWithRouter(
      <Sidebar menuItems={adminMenuConfig} collapsed={false} showLogout logoText="宠物家园" />,
      '/admin/users'
    )
    const aside = container.querySelector('aside')!
    expect(aside.className).toContain('w-52')
    expect(screen.getByText('宠物家园')).toBeTruthy()
    const activeLink = container.querySelector('a[href="/admin/users"]')!
    expect(activeLink.className).toContain('bg-green-500')

    fireEvent.click(screen.getByRole('button', { name: 'OA 管理' }))
    expect(screen.getByText('审批流程')).toBeTruthy()
    expect(screen.getByRole('button', { name: '退出登录' })).toBeTruthy()
  })

  it('AdminLayout：绿色顶部栏、折叠交互与 admin_token 退出登录', () => {
    localStorage.setItem('admin_token', 'test-admin-token')
    sessionStorage.setItem('adminInfo', '{}')
    const { container } = renderWithRouter(<AdminLayout />, '/admin/dashboard')
    expect(container.querySelector('header')?.className).toContain('bg-green-500')
    expect(container.querySelector('aside')?.className).toContain('w-52')

    fireEvent.click(screen.getByRole('button', { name: '折叠侧栏' }))
    expect(container.querySelector('aside')?.className).toContain('w-16')

    fireEvent.click(screen.getByRole('button', { name: '退出登录' }))
    expect(localStorage.getItem('admin_token')).toBeNull()
    expect(sessionStorage.getItem('adminInfo')).toBeNull()
  })

  it('UserLayout：搜索跳转、购物车数量与 user_token 退出登录', async () => {
    localStorage.setItem('user_token', 'test-user-token')
    localStorage.setItem('userInfo', JSON.stringify({ username: '小宠' }))
    renderWithRouter(<UserLayout />, '/user/home')

    expect(screen.getAllByText('小宠').length).toBeGreaterThan(0)
    await waitFor(() => expect(screen.getByText('2')).toBeTruthy())

    const input = screen.getByPlaceholderText('搜索服务、商品、商家') as HTMLInputElement
    fireEvent.change(input, { target: { value: '洗澡' } })
    fireEvent.click(screen.getByRole('button', { name: '搜索' }))

    fireEvent.keyDown(screen.getByRole('button', { name: /小宠/ }), { key: 'Enter' })
    fireEvent.click(await screen.findByText('退出登录'))
    expect(localStorage.getItem('user_token')).toBeNull()
    expect(localStorage.getItem('userInfo')).toBeNull()
  })

  it('MerchantLayout：商家信息、OA 未读徽标与消息中心切换', async () => {
    const { container } = renderWithRouter(<MerchantLayout />, '/merchant/home')
    expect(container.querySelector('header')?.className).toContain('bg-green-500')
    await waitFor(() => expect(screen.getAllByText('testing 宠物店').length).toBeGreaterThan(0))
    expect(screen.getByText('4')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '通知' }))
    expect(screen.getByTestId('oa-message-center')).toBeTruthy()
  })

  it('BILayout：面包屑与商业智能侧栏', () => {
    const { container } = renderWithRouter(<BILayout />, '/admin/bi/dashboard')
    expect(screen.getAllByText('商业智能').length).toBeGreaterThan(0)
    expect(screen.getByText('后台首页')).toBeTruthy()
    expect(container.querySelector('nav[aria-label="面包屑导航"]')?.textContent).toContain('商业智能')
  })

  it('Sidebar 动态菜单：按权限过滤运营管理子项', () => {
    useUserStore.getState().setPermissions(['admin:operations:flash-sale'])
    renderWithRouter(<AdminLayout />, '/admin/dashboard')
    fireEvent.click(screen.getByRole('button', { name: '运营管理' }))
    expect(screen.getByText('秒杀活动管理')).toBeTruthy()
    expect(screen.queryByText('推广渠道管理')).toBeNull()
  })

  it('DeveloperLayout：白色顶部栏与退出登录二次确认', async () => {
    localStorage.setItem('user_token', 'test-developer-token')
    const { container } = renderWithRouter(<DeveloperLayout />, '/developer/applications')
    expect(container.querySelector('header')?.className).toContain('bg-white')
    expect(screen.getByText('开发者中心')).toBeTruthy()
    expect(container.querySelector('a[href="/developer/applications"]')?.className).toContain('bg-green-500')

    fireEvent.keyDown(screen.getByRole('button', { name: /开发者/ }), { key: 'Enter' })
    fireEvent.click(await screen.findByText('退出登录'))
    expect(await screen.findByText('确定要退出登录吗？')).toBeTruthy()
  })
})
