// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const { mockGetUserPurchasedServices, mockGetServices, mockGetServicesByKeyword, mockGetProducts, mockGetExitList, mockReviewExit } =
  vi.hoisted(() => ({
    mockGetUserPurchasedServices: vi.fn(),
    mockGetServices: vi.fn(),
    mockGetServicesByKeyword: vi.fn(),
    mockGetProducts: vi.fn(),
    mockGetExitList: vi.fn(),
    mockReviewExit: vi.fn(),
  }))

vi.mock('@/api/user', () => ({
  getUserPurchasedServices: mockGetUserPurchasedServices,
  getServices: mockGetServices,
  getServicesByKeyword: mockGetServicesByKeyword,
  getProducts: mockGetProducts,
}))

vi.mock('@/api/merchant-exit', () => ({
  getExitList: mockGetExitList,
  reviewExit: mockReviewExit,
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

import UserServices from '../user/user-services'
import ServiceList from '../user/service-list'
import ExitReview from '../admin/exit/review'
import PetTypeConfig from '../admin/pet-type-config'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

function renderWithRouter(element: React.ReactElement, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path} element={element} />
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('我的服务列表迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUserPurchasedServices.mockResolvedValue({
      data: [
        { id: 1, serviceId: 11, name: '猫咪洗护', merchant: '萌宠店', price: 88, purchaseDate: '2026-01-01', expiryDate: '2026-12-31', status: 'active' },
        { id: 2, serviceId: 12, name: '健康体检', merchant: '宠物医院', price: 120, purchaseDate: '2025-01-01', expiryDate: '2025-12-31', status: 'expired' },
      ],
      total: 18,
    })
  })

  it('初始加载服务端分页参数 page:0, pageSize:8，渲染表格与状态标签', async () => {
    renderWithRouter(<UserServices />)
    await waitFor(() => expect(mockGetUserPurchasedServices).toHaveBeenCalledWith({
      keyword: '', status: '', page: 0, pageSize: 8,
    }))
    expect(screen.getByText('我的服务')).toBeTruthy()
    expect(screen.getByText('猫咪洗护')).toBeTruthy()
    expect(screen.getByText('¥88')).toBeTruthy()
    expect(screen.getByText('待使用')).toBeTruthy()
    expect(screen.getByText('已过期')).toBeTruthy()
    expect(screen.getByText('共 18 条')).toBeTruthy()
  })

  it('关键字回车、状态筛选与翻页均重置或更新页码并重新请求', async () => {
    renderWithRouter(<UserServices />)
    await waitFor(() => expect(mockGetUserPurchasedServices).toHaveBeenCalledTimes(1))

    fireEvent.change(screen.getByLabelText('搜索服务名称'), { target: { value: '洗护' } })
    fireEvent.keyDown(screen.getByLabelText('搜索服务名称'), { key: 'Enter' })
    await waitFor(() => expect(mockGetUserPurchasedServices).toHaveBeenCalledWith({
      keyword: '洗护', status: '', page: 0, pageSize: 8,
    }))

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '待使用' }))
    await waitFor(() => expect(mockGetUserPurchasedServices).toHaveBeenCalledWith({
      keyword: '洗护', status: 'active', page: 0, pageSize: 8,
    }))

    fireEvent.click(screen.getByRole('button', { name: '第 2 页' }))
    await waitFor(() => expect(mockGetUserPurchasedServices).toHaveBeenCalledWith({
      keyword: '洗护', status: 'active', page: 1, pageSize: 8,
    }))
  })

  it('详情页按钮跳转到服务详情路由', async () => {
    renderWithRouter(<UserServices />)
    fireEvent.click((await screen.findAllByRole('button', { name: '查看详情' }))[0])
    expect(screen.getByTestId('location').textContent).toBe('/user/services/detail/11')
  })

  it('加载失败 toast 提示并展示空态', async () => {
    mockGetUserPurchasedServices.mockRejectedValue(new Error('fail'))
    renderWithRouter(<UserServices />)
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('加载服务列表失败'))
    expect(screen.getByText('暂无已购买的服务')).toBeTruthy()
  })
})

describe('服务项目列表（筛选 + 排序 + 分页）迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetServices.mockResolvedValue([
      { id: 1, name: '基础洗护', merchantName: '萌宠店', price: 100, duration: 60, rating: 4.9, category: 'beauty', serviceType: 'grooming' },
      { id: 2, name: '美容套餐', merchantName: '宠物美学', price: 60, duration: 90, rating: 4.7, category: 'beauty', serviceType: 'grooming' },
      { id: 3, name: '健康体检', merchantName: '宠物医院', price: 200, duration: 30, rating: 4.8, category: 'health', serviceType: 'medical' },
    ])
    mockGetProducts.mockResolvedValue([])
  })

  it('初始加载服务列表并展示总数与排序选择器', async () => {
    renderWithRouter(<ServiceList />)
    await waitFor(() => expect(mockGetServices).toHaveBeenCalledWith({ serviceType: undefined }))
    expect(screen.getByText(/共找到/)).toBeTruthy()
    expect(screen.getByText('3')).toBeTruthy()
    expect(screen.getByText('基础洗护')).toBeTruthy()
  })

  it('按价格升序排序后卡片顺序变化', async () => {
    renderWithRouter(<ServiceList />)
    await waitFor(() => expect(screen.getByText('基础洗护')).toBeTruthy())

    fireEvent.keyDown(screen.getByLabelText('排序'), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '价格从低到高' }))

    await waitFor(() => {
      const cards = screen.getAllByRole('heading', { level: 3 })
      expect(cards.map((item) => item.textContent)).toEqual(['美容套餐', '基础洗护', '健康体检'])
    })
  })

  it('高级筛选：关键字触发搜索接口，评分筛选过滤结果', async () => {
    mockGetServicesByKeyword.mockResolvedValue([
      { id: 1, name: '基础洗护', merchantName: '萌宠店', price: 100, duration: 60, rating: 4.9, serviceType: 'grooming' },
      { id: 4, name: '洗护特惠', merchantName: '萌宠店', price: 50, duration: 30, rating: 3.0, serviceType: 'grooming' },
    ])
    renderWithRouter(<ServiceList />)
    await waitFor(() => expect(mockGetServices).toHaveBeenCalledTimes(1))

    fireEvent.click(screen.getByRole('button', { name: '高级筛选' }))
    fireEvent.change(screen.getByLabelText('关键词'), { target: { value: '洗护' } })
    fireEvent.click(screen.getByRole('button', { name: '搜索' }))

    await waitFor(() => expect(mockGetServicesByKeyword).toHaveBeenCalledWith('洗护'))
    expect(screen.getByText('洗护特惠')).toBeTruthy()

    fireEvent.click(screen.getByLabelText('4星'))
    expect(screen.queryByText('洗护特惠')).toBeNull()
    expect(screen.getByText('基础洗护')).toBeTruthy()
  })

  it('切换到商品视图时重新拉取商品列表', async () => {
    mockGetProducts.mockResolvedValue([
      { id: 9, name: '猫粮', price: 88, stock: 20, type: 'pet_supplies', image: '' } as any,
    ])
    renderWithRouter(<ServiceList />)
    await waitFor(() => expect(mockGetServices).toHaveBeenCalledTimes(1))

    fireEvent.click(screen.getByRole('button', { name: '商品' }))
    await waitFor(() => expect(mockGetProducts).toHaveBeenCalledWith({ page: 1, pageSize: 100 }))
    expect(screen.getByText('猫粮')).toBeTruthy()
    expect(screen.getByText('库存：20')).toBeTruthy()
  })
})

describe('退出审核列表迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetExitList.mockResolvedValue({
      records: [
        { id: 101, merchantId: 7, exitType: 'voluntary', exitTypeLabel: '主动退出', exitReason: '经营调整', reviewStatus: 'applying', reviewStatusLabel: '申请中', applyTime: '2026-01-01' },
        { id: 102, merchantId: 8, exitType: 'forced', exitTypeLabel: '强制清退', exitReason: '违规', reviewStatus: 'approved', reviewStatusLabel: '已批准', applyTime: '2026-01-02' },
      ],
      total: 25,
    })
    mockReviewExit.mockResolvedValue({})
  })

  it('初始加载查询参数并渲染审核操作按钮', async () => {
    renderWithRouter(<ExitReview />)
    await waitFor(() => expect(mockGetExitList).toHaveBeenCalledWith({
      page: 1, pageSize: 10, reviewStatus: '', exitType: '', keyword: '',
    }))
    expect(screen.getByText('退出审核')).toBeTruthy()
    expect(screen.getByText('经营调整')).toBeTruthy()
    expect(screen.getAllByRole('button', { name: '通过' }).length).toBeGreaterThan(0)
    expect(screen.getByText('共 25 条')).toBeTruthy()
  })

  it('查询、重置与分页改变查询条件并重新加载', async () => {
    renderWithRouter(<ExitReview />)
    await waitFor(() => expect(mockGetExitList).toHaveBeenCalledTimes(1))

    fireEvent.change(screen.getByLabelText('关键字'), { target: { value: '经营' } })
    fireEvent.keyDown(screen.getByLabelText('关键字'), { key: 'Enter' })
    await waitFor(() => expect(mockGetExitList).toHaveBeenCalledWith({
      page: 1, pageSize: 10, reviewStatus: '', exitType: '', keyword: '经营',
    }))

    fireEvent.click(screen.getByRole('button', { name: '重置' }))
    await waitFor(() => expect(mockGetExitList).toHaveBeenLastCalledWith({
      page: 1, pageSize: 10, reviewStatus: '', exitType: '', keyword: '',
    }))

    fireEvent.click(screen.getByRole('button', { name: '第 2 页' }))
    await waitFor(() => expect(mockGetExitList).toHaveBeenLastCalledWith({
      page: 2, pageSize: 10, reviewStatus: '', exitType: '', keyword: '',
    }))
  })

  it('审核弹窗校验意见、提交审核并刷新列表', async () => {
    renderWithRouter(<ExitReview />)
    await waitFor(() => expect(screen.getByText('经营调整')).toBeTruthy())

    fireEvent.click(screen.getAllByRole('button', { name: '通过' })[0])
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(toast.warning).toHaveBeenCalledWith('请填写审核意见'))

    fireEvent.change(screen.getByLabelText('审核意见'), { target: { value: '同意退出' } })
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockReviewExit).toHaveBeenCalledWith(101, {
      id: 101, reviewResult: 'approved', reviewComment: '同意退出',
    }))
    expect(toast.success).toHaveBeenCalledWith('审核成功')
  })
})

describe('宠物类型配置列表迁移校验', () => {
  const petTypes = [
    { id: 1, name: '布偶猫', code: 'RAGDOLL', category: 'cat', sortOrder: 1, enabled: true, description: '温顺', specialRequirements: '定期梳毛', createdAt: '2026-01-01T10:00:00Z' },
    { id: 2, name: '柯基犬', code: 'CORGI', category: 'dog', sortOrder: 2, enabled: false, description: '活泼', specialRequirements: '', createdAt: '2026-01-02T10:00:00Z' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => petTypes,
    }))
  })

  it('加载并映射宠物类型数据，支持关键词与状态筛选', async () => {
    renderWithRouter(<PetTypeConfig />)
    await waitFor(() => expect(screen.getByText('布偶猫')).toBeTruthy())
    expect(screen.getByText('柯基犬')).toBeTruthy()
    expect(screen.getAllByText('启用').length).toBeGreaterThan(0)
    expect(screen.getByText('共 2 条')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('关键词搜索'), { target: { value: '布偶' } })
    fireEvent.click(screen.getByRole('button', { name: '搜索' }))
    expect(screen.getByText('布偶猫')).toBeTruthy()
    expect(screen.queryByText('柯基犬')).toBeNull()
  })

  it('启用/禁用切换调用对应接口并刷新列表', async () => {
    renderWithRouter(<PetTypeConfig />)
    await waitFor(() => expect(screen.getByText('柯基犬')).toBeTruthy())

    const toggleButtons = screen.getAllByRole('button', { name: '启用' })
    fireEvent.click(toggleButtons[toggleButtons.length - 1])

    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/admin/pet-types/2/toggle', { method: 'PUT' }))
    expect(toast.success).toHaveBeenCalledWith('状态更新成功')
  })
})
