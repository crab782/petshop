// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockGetMerchantAppointments,
  mockUpdateAppointmentStatus,
  mockGetMerchantProductsPaged,
  mockDeleteProduct,
  mockUpdateProductStatus,
  mockBatchUpdateProductStatus,
  mockBatchDeleteProducts,
  mockGetCategories,
  mockGetMerchantProductOrders,
  mockUpdateProductOrderStatus,
  mockUpdateProductOrderLogistics,
} = vi.hoisted(() => ({
  mockGetMerchantAppointments: vi.fn(),
  mockUpdateAppointmentStatus: vi.fn(),
  mockGetMerchantProductsPaged: vi.fn(),
  mockDeleteProduct: vi.fn(),
  mockUpdateProductStatus: vi.fn(),
  mockBatchUpdateProductStatus: vi.fn(),
  mockBatchDeleteProducts: vi.fn(),
  mockGetCategories: vi.fn(),
  mockGetMerchantProductOrders: vi.fn(),
  mockUpdateProductOrderStatus: vi.fn(),
  mockUpdateProductOrderLogistics: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

vi.mock('@/api/merchant', () => ({
  getMerchantAppointments: mockGetMerchantAppointments,
  updateAppointmentStatus: mockUpdateAppointmentStatus,
  getMerchantProductsPaged: mockGetMerchantProductsPaged,
  deleteProduct: mockDeleteProduct,
  updateProductStatus: mockUpdateProductStatus,
  batchUpdateProductStatus: mockBatchUpdateProductStatus,
  batchDeleteProducts: mockBatchDeleteProducts,
  getCategories: mockGetCategories,
  getMerchantProductOrders: mockGetMerchantProductOrders,
  updateProductOrderStatus: mockUpdateProductOrderStatus,
  updateProductOrderLogistics: mockUpdateProductOrderLogistics,
}))

vi.mock('@/components/business/ImageGallery', () => ({
  ImageGallery: ({ images }: { images?: string[] }) => <div data-testid="gallery">{images?.length || 0}</div>,
}))
vi.mock('@/components/business/VideoPlayer', () => ({
  VideoPlayer: () => <div data-testid="video" />,
}))

import MerchantOrdersPage from '../merchant/merchant-orders'
import MerchantProductsPage from '../merchant/merchant-products'
import MerchantAppointmentsPage from '../merchant/merchant-appointments'
import MerchantProductOrdersPage from '../merchant/merchant-product-orders'

const renderPage = (element: React.ReactNode) =>
  render(
    <MemoryRouter>
      <Routes><Route path="*" element={element} /></Routes>
    </MemoryRouter>
  )

const orderRow = {
  id: 201,
  userId: 1,
  userName: '李四',
  serviceId: 3,
  serviceName: '宠物美容',
  merchantId: 2,
  appointmentTime: '2026-12-29T10:00:00Z',
  status: 'pending',
  totalPrice: 128,
  petName: '小白',
  breedName: '比熊',
  orderType: 'live_pet',
  deliveryMethod: 'pickup',
}

const productRow = {
  id: 301,
  name: '冻干猫粮',
  price: 99.5,
  stock: 5,
  merchantId: 2,
  category: '食品',
  status: 'enabled',
  createdAt: '2026-12-01T10:00:00Z',
  isNearExpiry: true,
  tradeMode: 'retail',
}

const appointmentRow = {
  id: 401,
  userId: 1,
  userName: '王五',
  serviceId: 3,
  serviceName: '疫苗接种',
  merchantId: 2,
  petName: '旺财',
  appointmentTime: '2026-12-29T09:00:00Z',
  status: 'checked_in',
  totalPrice: 80,
  queueNumber: 3,
}

const productOrderRow = {
  id: 501,
  orderNo: 'PO-501',
  userId: 1,
  userName: '赵六',
  customerName: '赵六',
  customerPhone: '13800000000',
  productId: 11,
  productName: '布偶猫',
  quantity: 1,
  totalPrice: 1800,
  status: 'paid',
  createTime: '2026-12-28T10:00:00Z',
  orderType: 'live_pet',
  breedName: '布偶',
  deliveryMethod: 'logistics',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetMerchantAppointments.mockImplementation(async () => {
    // merchant-orders 用 pending 状态，merchant-appointments 用 checked_in 状态
    return [orderRow, appointmentRow, { ...appointmentRow, id: 402, status: 'paid' }]
  })
  mockUpdateAppointmentStatus.mockResolvedValue({})
  mockGetMerchantProductsPaged.mockResolvedValue({ content: [productRow], totalElements: 1 })
  mockDeleteProduct.mockResolvedValue({})
  mockUpdateProductStatus.mockResolvedValue({})
  mockBatchUpdateProductStatus.mockResolvedValue([])
  mockBatchDeleteProducts.mockResolvedValue({})
  mockGetCategories.mockResolvedValue([{ id: 1, name: '食品' }])
  mockGetMerchantProductOrders.mockResolvedValue([productOrderRow])
  mockUpdateProductOrderStatus.mockResolvedValue({})
  mockUpdateProductOrderLogistics.mockResolvedValue({})
})

describe('MerchantOrdersPage', () => {
  it('展示订单列表并确认接单', async () => {
    renderPage(<MerchantOrdersPage />)
    expect(await screen.findByText('李四')).toBeTruthy()
    expect(screen.getByText('宠物美容')).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button', { name: '查看详情' })[0])
    expect(await screen.findByText('订单详情')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /确认接单/ }))
    await waitFor(() => expect(mockUpdateAppointmentStatus).toHaveBeenCalledWith(201, 'confirmed'))
  })

  it('拒单需填写原因', async () => {
    renderPage(<MerchantOrdersPage />)
    await screen.findByText('李四')
    fireEvent.click(screen.getAllByRole('button', { name: '查看详情' })[0])
    fireEvent.click(await screen.findByRole('button', { name: /拒单/ }))
    expect(toast.warning).toHaveBeenCalledWith('请填写拒单原因')
    fireEvent.change(screen.getByPlaceholderText('请填写拒单原因'), { target: { value: '已预约满' } })
    fireEvent.click(screen.getByRole('button', { name: /拒单/ }))
    expect(await screen.findByText('拒单确认')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockUpdateAppointmentStatus).toHaveBeenCalledWith(201, 'cancelled', '已预约满'))
  })
})

describe('MerchantProductsPage', () => {
  it('展示分页商品、特殊属性标签并批量启用', async () => {
    renderPage(<MerchantProductsPage />)
    expect(await screen.findByText('冻干猫粮')).toBeTruthy()
    expect(screen.getAllByText('临期').length).toBeGreaterThan(0)
    expect(screen.getByText('库存不足')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('选择 冻干猫粮'))
    fireEvent.click(screen.getByRole('button', { name: '批量启用' }))
    expect(await screen.findByText('批量启用确认')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockBatchUpdateProductStatus).toHaveBeenCalledWith([301], 'enabled'))
  })

  it('切换商品上下架状态', async () => {
    renderPage(<MerchantProductsPage />)
    await screen.findByText('冻干猫粮')
    fireEvent.click(screen.getByRole('checkbox', { name: '冻干猫粮 状态切换' }))
    await waitFor(() => expect(mockUpdateProductStatus).toHaveBeenCalledWith(301, 'disabled'))
  })
})

describe('MerchantAppointmentsPage', () => {
  it('展示今日统计、排队中叫号并导出 CSV', async () => {
    renderPage(<MerchantAppointmentsPage />)
    expect(await screen.findByText('服务预约订单')).toBeTruthy()
    expect(screen.getByText('1人排队')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '叫号' }))
    await waitFor(() => expect(mockUpdateAppointmentStatus).toHaveBeenCalledWith(401, 'in_service'))
    fireEvent.click(screen.getByRole('button', { name: /导出/ }))
    expect(toast.success).toHaveBeenCalledWith('导出成功')
  })

  it('状态 Tab 过滤预约列表', async () => {
    renderPage(<MerchantAppointmentsPage />)
    await screen.findByText('服务预约订单')
    fireEvent.click(screen.getByRole('button', { name: '已完成' }))
    expect(screen.getByText('暂无预约数据')).toBeTruthy()
  })
})

describe('MerchantProductOrdersPage', () => {
  it('填写物流信息并确认发货', async () => {
    renderPage(<MerchantProductOrdersPage />)
    expect(await screen.findByText('布偶猫')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /发货/ }))
    expect(await screen.findByText('填写物流信息')).toBeTruthy()
    fireEvent.change(screen.getByPlaceholderText('请输入物流单号'), { target: { value: 'SF999' } })
    fireEvent.click(screen.getByRole('button', { name: /确认发货/ }))
    // 物流公司默认空，先提示
    expect(toast.warning).toHaveBeenCalledWith('请选择物流公司')
    fireEvent.click(screen.getByRole('combobox'))
    fireEvent.click(await screen.findByRole('option', { name: '顺丰速运' }))
    fireEvent.click(screen.getByRole('button', { name: /确认发货/ }))
    expect(await screen.findByText('发货确认')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => {
      expect(mockUpdateProductOrderLogistics).toHaveBeenCalledWith(501, '顺丰速运', 'SF999')
      expect(mockUpdateProductOrderStatus).toHaveBeenCalledWith(501, 'shipped')
    })
  })

  it('展示订单详情中的活体宠物信息', async () => {
    renderPage(<MerchantProductOrdersPage />)
    await screen.findAllByText('布偶猫')
    fireEvent.click(screen.getByRole('button', { name: /详情/ }))
    expect(await screen.findByText('活体宠物信息')).toBeTruthy()
    expect(screen.getAllByText('专用物流').length).toBeGreaterThan(0)
  })
})
