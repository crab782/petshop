// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'

const {
  mockGetProductById,
  mockAddToCart,
  mockCreateOrder,
  mockGetAddresses,
  mockGetMerchantInfoById,
  mockGetProductReviews,
  mockAddProductFavorite,
  mockRemoveProductFavorite,
  mockCheckProductFavorite,
  mockGetOrderDetail,
  mockGetProducts,
  mockGetShopQualifications,
  mockGetExpiredQualifications,
  mockGetShopQualification,
  mockCreateQualification,
  mockUpdateQualification,
  mockUpdateQualificationStatus,
  mockDeleteQualification,
  mockBatchDeleteQualifications,
  mockGetCompliancePolicies,
  mockCreateCompliancePolicy,
  mockUpdateCompliancePolicy,
  mockDeleteCompliancePolicy,
  mockPublishPolicy,
  mockGetPolicyConsents,
} = vi.hoisted(() => ({
  mockGetProductById: vi.fn(),
  mockAddToCart: vi.fn(),
  mockCreateOrder: vi.fn(),
  mockGetAddresses: vi.fn(),
  mockGetMerchantInfoById: vi.fn(),
  mockGetProductReviews: vi.fn(),
  mockAddProductFavorite: vi.fn(),
  mockRemoveProductFavorite: vi.fn(),
  mockCheckProductFavorite: vi.fn(),
  mockGetOrderDetail: vi.fn(),
  mockGetProducts: vi.fn(),
  mockGetShopQualifications: vi.fn(),
  mockGetExpiredQualifications: vi.fn(),
  mockGetShopQualification: vi.fn(),
  mockCreateQualification: vi.fn(),
  mockUpdateQualification: vi.fn(),
  mockUpdateQualificationStatus: vi.fn(),
  mockDeleteQualification: vi.fn(),
  mockBatchDeleteQualifications: vi.fn(),
  mockGetCompliancePolicies: vi.fn(),
  mockCreateCompliancePolicy: vi.fn(),
  mockUpdateCompliancePolicy: vi.fn(),
  mockDeleteCompliancePolicy: vi.fn(),
  mockPublishPolicy: vi.fn(),
  mockGetPolicyConsents: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

vi.mock('@/api/user', () => ({
  getProductById: mockGetProductById,
  addToCart: mockAddToCart,
  createOrder: mockCreateOrder,
  getAddresses: mockGetAddresses,
  getMerchantInfoById: mockGetMerchantInfoById,
  getProductReviews: mockGetProductReviews,
  addProductFavorite: mockAddProductFavorite,
  removeProductFavorite: mockRemoveProductFavorite,
  checkProductFavorite: mockCheckProductFavorite,
  getOrderDetail: mockGetOrderDetail,
  getProducts: mockGetProducts,
}))

vi.mock('@/api/platform-operations', () => ({
  getShopQualifications: mockGetShopQualifications,
  getExpiredQualifications: mockGetExpiredQualifications,
  getShopQualification: mockGetShopQualification,
  createQualification: mockCreateQualification,
  updateQualification: mockUpdateQualification,
  updateQualificationStatus: mockUpdateQualificationStatus,
  deleteQualification: mockDeleteQualification,
  batchDeleteQualifications: mockBatchDeleteQualifications,
  getCompliancePolicies: mockGetCompliancePolicies,
  createCompliancePolicy: mockCreateCompliancePolicy,
  updateCompliancePolicy: mockUpdateCompliancePolicy,
  deleteCompliancePolicy: mockDeleteCompliancePolicy,
  publishPolicy: mockPublishPolicy,
  getPolicyConsents: mockGetPolicyConsents,
  unwrapDistributionPayload: (response: unknown) => {
    const outer = response as { data?: { code?: number; data?: unknown } } | null | undefined
    return outer?.data?.code === 200 ? outer.data.data : undefined
  },
  unwrapNestedApiResponse: (response: unknown) => {
    const outer = response as { data?: { code?: number; data?: unknown } } | null | undefined
    return outer?.data?.code === 200 ? outer.data.data : undefined
  },
}))

import ProductDetailPage from '../user/product-detail'
import PaySuccessPage from '../user/pay-success'
import ShopQualificationPage from '../admin/operations/shop-qualification'
import CompliancePolicyPage from '../admin/compliance-policy'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

const renderPage = (element: React.ReactNode, initialEntries: string[], path = '*') =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes><Route path={path} element={element} /></Routes>
      <LocationDisplay />
    </MemoryRouter>
  )

const product = {
  id: 12,
  name: '布偶猫幼崽',
  description: '健康活泼',
  price: 2800,
  stock: 5,
  merchantId: 3,
  type: 'live_pet',
  category: '宠物>猫咪',
  petBreed: '布偶猫',
  petGender: 'male',
  vaccinationRecords: '已接种猫三联',
}

const qualification = {
  id: 51,
  shopId: 9,
  shopName: '萌宠乐园',
  merchantId: 3,
  merchantName: '张老板',
  qualificationType: 'business_license',
  qualificationName: '营业执照',
  certificateNumber: 'CERT-1001',
  images: ['https://example.com/cert.png'],
  validFrom: '2026-01-01T00:00:00',
  validTo: '2027-01-01T00:00:00',
  status: 'pending',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}

const policy = {
  id: 61,
  title: '隐私政策',
  type: 'privacy_policy',
  content: '我们保护您的数据',
  version: '1.0.0',
  status: 'draft',
  effectiveDate: '2026-01-01',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetProductById.mockResolvedValue(product)
  mockGetMerchantInfoById.mockResolvedValue({
    id: 3,
    name: '安心宠舍',
    rating: 4.9,
    address: '北京市朝阳区',
    phone: '13800138000',
  })
  mockGetProductReviews.mockResolvedValue([
    { id: 1, appointmentId: 0, merchantId: 3, serviceId: 0, rating: 5, comment: '猫咪很健康', userName: '李女士', createTime: '2026-12-01' },
  ])
  mockCheckProductFavorite.mockResolvedValue({ isFavorited: false })
  mockAddProductFavorite.mockResolvedValue({})
  mockRemoveProductFavorite.mockResolvedValue({})
  mockAddToCart.mockResolvedValue({})
  mockCreateOrder.mockResolvedValue({})
  mockGetAddresses.mockResolvedValue([
    { id: 1, contactName: '张三', phone: '13800138000', province: '北京市', city: '北京市', district: '朝阳区', detailAddress: '1号' },
  ])
  mockGetOrderDetail.mockResolvedValue({
    id: 88,
    orderNo: 'ORD-88',
    payTime: '2026-12-29T10:00:00',
    totalPrice: 2800,
    orderType: 'live_pet',
  })
  mockGetProducts.mockResolvedValue([
    { id: 1, name: '猫粮', price: 99, rating: 4 },
  ])

  mockGetShopQualifications.mockResolvedValue([qualification])
  mockGetExpiredQualifications.mockResolvedValue([])
  mockGetShopQualification.mockResolvedValue(qualification)
  mockCreateQualification.mockResolvedValue(qualification)
  mockUpdateQualification.mockResolvedValue(qualification)
  mockUpdateQualificationStatus.mockResolvedValue(qualification)
  mockDeleteQualification.mockResolvedValue({})
  mockBatchDeleteQualifications.mockResolvedValue({})

  mockGetCompliancePolicies.mockResolvedValue({ data: { code: 200, data: [policy] } })
  mockCreateCompliancePolicy.mockResolvedValue({ data: policy })
  mockUpdateCompliancePolicy.mockResolvedValue({ data: policy })
  mockDeleteCompliancePolicy.mockResolvedValue({ data: undefined })
  mockPublishPolicy.mockResolvedValue({ data: undefined })
  mockGetPolicyConsents.mockResolvedValue({
    data: {
      code: 200,
      data: [
        { id: 1, userId: 7, policyId: 61, policyType: 'privacy_policy', policyVersion: '1.0.0', agreed: true, ip: '127.0.0.1', createdAt: '2026-12-01' },
      ],
    },
  })
})

describe('ProductDetailPage', () => {
  it('展示活体宠物详情、收藏与加入购物车', async () => {
    renderPage(<ProductDetailPage />, ['/user/product/12'], '/user/product/:id')
    await waitFor(() => expect(screen.getByText('布偶猫幼崽')).toBeTruthy())
    expect(screen.getByText('已接种猫三联')).toBeTruthy()
    expect(screen.getByText('安心宠舍')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /收藏/ }))
    await waitFor(() => expect(mockAddProductFavorite).toHaveBeenCalledWith(12))

    fireEvent.click(screen.getByRole('button', { name: /加入购物车/ }))
    await waitFor(() => expect(mockAddToCart).toHaveBeenCalledWith({ productId: 12, quantity: 1 }))
  })

  it('立即购买创建订单并跳转订单页', async () => {
    renderPage(<ProductDetailPage />, ['/user/product/12'], '/user/product/:id')
    await waitFor(() => expect(screen.getByRole('button', { name: '立即购买' })).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '立即购买' }))
    await waitFor(() => expect(screen.getByText('确认订单')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确认下单' }))
    await waitFor(() => {
      expect(mockCreateOrder).toHaveBeenCalledWith(expect.objectContaining({ addressId: 1, items: [{ productId: 12, quantity: 1 }] }))
      expect(screen.getByTestId('location').textContent).toBe('/user/orders')
    })
  })
})

describe('PaySuccessPage', () => {
  it('活体宠物订单展示疫苗与驱虫套餐入口', async () => {
    renderPage(<PaySuccessPage />, ['/user/pay-success?orderId=88'], '/user/pay-success')
    await waitFor(() => expect(screen.getByText('ORD-88')).toBeTruthy())
    expect(screen.getByText('¥2,800.00')).toBeTruthy()
    expect(screen.getByText('支付成功')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /继续购物/ }))
    expect(screen.getByTestId('location').textContent).toBe('/user/services/list')
  })
})

describe('ShopQualificationPage', () => {
  it('筛选、审核通过并查看资质详情', async () => {
    renderPage(<ShopQualificationPage />, ['/admin/operations/shop-qualification'])
    await waitFor(() => expect(screen.getByText('萌宠乐园')).toBeTruthy())
    expect(screen.getAllByText('营业执照').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: '通过' }))
    await waitFor(() => expect(mockUpdateQualificationStatus).toHaveBeenCalledWith(51, { status: 'approved' }))

    fireEvent.click(screen.getAllByRole('button', { name: /详情/ })[0])
    await waitFor(() => expect(screen.getByText('CERT-1001')).toBeTruthy())
  })

  it('表单校验并添加资质', async () => {
    renderPage(<ShopQualificationPage />, ['/admin/operations/shop-qualification'])
    await waitFor(() => expect(screen.getByText('萌宠乐园')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: /添加资质/ }))
    fireEvent.click(screen.getByRole('button', { name: '确认' }))
    expect(screen.getByText('请输入店铺名称')).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('请输入店铺名称'), { target: { value: '新店铺' } })
    const dialog = screen.getByRole('dialog')
    const typeSelect = within(dialog).getAllByRole('combobox')[0]
    fireEvent.keyDown(typeSelect, { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '营业执照' }))
    fireEvent.change(screen.getByPlaceholderText('请输入资质名称'), { target: { value: '新资质' } })
    fireEvent.change(screen.getByPlaceholderText('请输入证书编号'), { target: { value: 'CERT-2002' } })
    const dateInputs = document.querySelectorAll('input[type="date"]')
    fireEvent.change(dateInputs[0], { target: { value: '2026-01-01' } })
    fireEvent.change(dateInputs[1], { target: { value: '2027-01-01' } })
    fireEvent.click(screen.getByRole('button', { name: '确认' }))

    await waitFor(() => expect(mockCreateQualification).toHaveBeenCalledTimes(1))
  })
})

describe('CompliancePolicyPage', () => {
  it('发布政策并查看同意记录', async () => {
    renderPage(<CompliancePolicyPage />, ['/admin/compliance-policy'])
    await waitFor(() => expect(screen.getAllByText('隐私政策').length).toBeGreaterThan(0))

    fireEvent.click(screen.getByRole('button', { name: '发布' }))
    await waitFor(() => expect(screen.getByText('发布确认')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockPublishPolicy).toHaveBeenCalledWith(61))

    fireEvent.click(screen.getAllByRole('button', { name: /同意记录/ })[0])
    await waitFor(() => expect(screen.getByText('政策同意记录')).toBeTruthy())
    expect(screen.getByText('127.0.0.1')).toBeTruthy()
  })

  it('添加政策时校验版本号格式', async () => {
    renderPage(<CompliancePolicyPage />, ['/admin/compliance-policy'])
    await waitFor(() => expect(screen.getAllByText('隐私政策').length).toBeGreaterThan(0))

    fireEvent.click(screen.getByRole('button', { name: /添加政策/ }))
    fireEvent.change(screen.getByPlaceholderText('请输入政策标题'), { target: { value: '用户协议' } })
    fireEvent.change(screen.getByPlaceholderText('请输入版本号 (例：1.0.0)'), { target: { value: 'v1' } })
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    expect(screen.getByText('版本号格式不正确 (例：1.0.0)')).toBeTruthy()
    expect(mockCreateCompliancePolicy).not.toHaveBeenCalled()
  })
})
