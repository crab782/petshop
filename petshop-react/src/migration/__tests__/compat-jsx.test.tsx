// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/router'
import { DynamicComponent, RouterLinkCompat, SlotCompat } from '@/migration/compat/jsx'
import { Star } from '@/migration/compat/icons'

vi.mock('@/api/request', () => {
  const resolved = () => Promise.resolve({ data: [], total: 0, code: 200 })
  return {
    default: {
      get: vi.fn(resolved),
      post: vi.fn(resolved),
      put: vi.fn(resolved),
      delete: vi.fn(resolved),
    },
  }
})

describe('Vue JSX 兼容组件', () => {
  it('DynamicComponent 支持 React 组件与图标名字符串', () => {
    const { rerender } = render(<DynamicComponent is={Star} data-testid="icon-comp" />)
    expect(screen.getByTestId('icon-comp')).toBeTruthy()

    rerender(<DynamicComponent is="Star" data-testid="icon-name" />)
    expect(screen.getByTestId('icon-name')).toBeTruthy()

    rerender(<DynamicComponent is={null} />)
    expect(document.body.innerHTML).not.toContain('icon-name')
  })

  it('RouterLinkCompat 支持字符串与命名路由对象', () => {
    render(
      <MemoryRouter>
        <RouterLinkCompat to="/user/home">用户首页</RouterLinkCompat>
        <RouterLinkCompat to={{ name: 'admin-dashboard' }}>后台首页</RouterLinkCompat>
      </MemoryRouter>
    )
    expect(screen.getByText('用户首页').getAttribute('href')).toBe('/user/home')
    expect(screen.getByText('后台首页').getAttribute('href')).toBe('/admin/dashboard')
  })

  it('SlotCompat 透传默认插槽子节点', () => {
    render(
      <SlotCompat>
        <span>默认内容</span>
      </SlotCompat>
    )
    expect(screen.getByText('默认内容')).toBeTruthy()
  })

  it('渲染含兼容标签的生成页面不抛异常', async () => {
    const { default: CampaignEdit } = await import('@/migrated/views/admin/crm/marketing/campaign-edit')
    render(
      <MemoryRouter>
        <CampaignEdit />
      </MemoryRouter>
    )
    expect(document.body).toBeTruthy()
  })
})
