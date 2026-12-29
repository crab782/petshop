// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockGetProductOrders,
  mockGetUserAppointments,
  mockCancelAppointment,
  mockCancelOrder,
  mockDeleteOrder,
  mockBatchCancelOrders,
  mockBatchDeleteOrders,
  mockGetCart,
  mockUpdateCartItem,
  mockRemoveFromCart,
  mockGetAddresses,
  mockCreateOrder,
  mockFetchOrderById,
  mockRefundOrder,
  mockConfirmReceiveOrder,
} = vi.hoisted(() => ({
  mockGetProductOrders: vi.fn(),
  mockGetUserAppointments: vi.fn(),
  mockCancelAppointment: vi.fn(),
  mockCancelOrder: vi.fn(),
  mockDeleteOrder: vi.fn(),
  mockBatchCancelOrders: vi.fn(),
  mockBatchDeleteOrders: vi.fn(),
  mockGetCart: vi.fn(),
  mockUpdateCartItem: vi.fn(),
  mockRemoveFromCart: vi.fn(),
  mockGetAddresses: vi.fn(),
  mockCreateOrder: vi.fn(),
  mockFetchOrderById: vi.fn(),
  mockRefundOrder: vi.fn(),
  mockConfirmReceiveOrder: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

vi.mock('@/api/user', () => ({
  getProductOrders: mockGetProductOrders,
  getUserAppointments: mockGetUserAppointments,
  cancelAppointment: mockCancelAppointment,
  cancelOrder: mockCancelOrder,
  deleteOrder: mockDeleteOrder,
  batchCancelOrders: mockBatchCancelOrders,
  batchDeleteOrders: mockBatchDeleteOrders,
  getCart: mockGetCart,
  updateCartItem: mockUpdateCartItem,
  removeFromCart: mockRemoveFromCart,
  getAddresses: mockGetAddresses,
  createOrder: mockCreateOrder,
}))

vi.mock('@/api/order', () => ({
  getOrderById: mockFetchOrderById,
  cancelOrder: mockCancelOrder,
  refundOrder: mockRefundOrder,
  confirmReceiveOrder: mockConfirmReceiveOrder,
}))

vi.mock('@/components/business/QRCode', () => ({
  QRCode: ({ value }: { value: string }) => <div data-testid="qrcode">{value}</div>,
}))

import UserOrdersPage from '../user/user-orders'
import UserCartPage from '../user/user-cart'
import OrderDetailPage from '../user/order-detail'
import CheckoutPage from '../user/checkout'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

const renderWithRouter = (element: React.ReactNode, initialEntries: string[], path = '*') =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path={path} element={element} />
        {path !== '*' && <Route path="*" element={element} />}
      </Routes>
      <LocationDisplay />
    </MemoryRouter>
  )

const sampleOrder = {
  id: 101,
  orderNo: 'ORD-101',
  productName: '布偶猫',
  merchantName: '旗舰店',
  quantity: 1,
  totalPrice: 999,
  status: 'paid',
  orderTime: '2026-12-01 10:00',
  orderType: 'live_pet',
  category: 'food',
  tradeMode: 'retail',
  deliveryMethod: 'pickup',
}

const sampleCartPet = {
  id: 1,
  productId: 11,
  productName: '英短猫',
  productImage: '',
  price: 1200,
  quantity: 1,
  merchantId: 2,
  merchantName: '宠物之家',
  productType: 'live_pet' as const,
  petBreed: '英短',
  petGender: 'male' as const,
}

const sampleCartSupplies = {
  id: 2,
  productId: 22,
  productName: '猫粮',
  productImage: '',
  price: 88,
  quantity: 2,
  merchantId: 2,
  merchantName: '宠物之家',
  productType: 'pet_supplies' as const,
}

const sampleOrderDetail = {
  id: 101,
  orderNo: 'ORD-101',
  status: 'shipped',
  createTime: '2026-12-01T10:00:00Z',
  totalPrice: 1088,
  freight: 15,
  payMethod: '微信支付',
  items: [{ id: 1, productId: 22, productName: '猫粮', price: 88, quantity: 1, subtotal: 88 }],
  address: { name: '张三', phone: '13800000000', address: '北京市朝阳区' },
  deliveryMethod: 'logistics',
  logisticsCompany: '顺丰',
  trackingNumber: 'SF123456',
  timeline: [{ status: '已发货', time: '2026-12-02 10:00', description: '包裹已发出' }],
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetProductOrders.mockResolvedValue({ total: 1, data: [sampleOrder], page: 1, pageSize: 10, totalPages: 1 })
  mockGetUserAppointments.mockResolvedValue({ total: 0, data: [], page: 1, pageSize: 10, totalPages: 0 })
  mockCancelAppointment.mockResolvedValue({})
  mockCancelOrder.mockResolvedValue({})
  mockDeleteOrder.mockResolvedValue({})
  mockBatchCancelOrders.mockResolvedValue({})
  mockBatchDeleteOrders.mockResolvedValue({})
  mockGetCart.mockResolvedValue([sampleCartPet, sampleCartSupplies])
  mockUpdateCartItem.mockResolvedValue({})
  mockRemoveFromCart.mockResolvedValue({})
  mockGetAddresses.mockResolvedValue([
    { id: 5, contactName: '张三', phone: '13800000000', province: '北京市', city: '朝阳区', district: '三里屯', detailAddress: '1号', isDefault: true },
  ])
  mockCreateOrder.mockResolvedValue({ id: 9001 })
  mockFetchOrderById.mockResolvedValue(sampleOrderDetail)
  mockRefundOrder.mockResolvedValue({})
  mockConfirmReceiveOrder.mockResolvedValue({})
})

describe('UserOrdersPage', () => {
  it('渲染商品订单列表并按状态过滤', async () => {
    renderWithRouter(<UserOrdersPage />, ['/user/orders'])
    expect(await screen.findByText('布偶猫')).toBeTruthy()
    expect(screen.getAllByText('101').length).toBeGreaterThan(0)
    expect(screen.getAllByText('已支付').length).toBeGreaterThan(0)
  })

  it('批量取消选中订单', async () => {
    renderWithRouter(<UserOrdersPage />, ['/user/orders'])
    await screen.findByText('布偶猫')
    const checkboxes = screen.getAllByRole('checkbox')
    fireEvent.click(checkboxes[1])
    const cancelButtons = screen.getAllByRole('button', { name: /批量取消/ })
    fireEvent.click(cancelButtons[0])
    expect(await screen.findByText('确认批量取消')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => {
      expect(mockBatchCancelOrders).toHaveBeenCalledWith([101])
    })
  })
})

describe('UserCartPage', () => {
  it('混合购物车按活体宠物与宠物周边分组展示', async () => {
    renderWithRouter(<UserCartPage />, ['/user/cart'])
    expect(await screen.findByText('英短猫')).toBeTruthy()
    expect(screen.getByText('猫粮')).toBeTruthy()
    expect(screen.getByText(/活体宠物商品仅支持专用物流配送或线下自提/)).toBeTruthy()
    expect(screen.getByText('限购1件')).toBeTruthy()
  })

  it('活体宠物增加数量受限购约束', async () => {
    renderWithRouter(<UserCartPage />, ['/user/cart'])
    await screen.findByText('英短猫')
    const plusButtons = screen.getAllByRole('button', { name: '增加数量' })
    expect((plusButtons[0] as HTMLButtonElement).disabled).toBe(true)
    expect((plusButtons[1] as HTMLButtonElement).disabled).toBe(false)
  })

  it('未勾选商品时结算按钮禁用，勾选后携带 items 跳转结算页', async () => {
    renderWithRouter(<UserCartPage />, ['/user/cart'])
    await screen.findByText('英短猫')
    const settleButton = screen.getByRole('button', { name: /去结算/ })
    expect((settleButton as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getAllByRole('checkbox')[1])
    expect((screen.getByRole('button', { name: /去结算 \(1\)/ }) as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: /去结算 \(1\)/ }))
    await waitFor(() => {
      const location = screen.getByTestId('location').textContent || ''
      expect(location).toContain('/user/checkout?items=')
      expect(decodeURIComponent(location)).toContain('"productId":11')
    })
  })

  it('处方未上传时禁用结算并提示不满足结算条件', async () => {
    mockGetCart.mockResolvedValue([{ ...sampleCartSupplies, prescriptionRequired: true, prescriptionUploaded: false }])
    renderWithRouter(<UserCartPage />, ['/user/cart'])
    await screen.findByText('猫粮')
    fireEvent.click(screen.getAllByRole('checkbox')[1])
    expect((screen.getByRole('button', { name: /去结算/ }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('部分商品不满足结算条件')).toBeTruthy()
  })
})

describe('OrderDetailPage', () => {
  it('展示订单状态、物流跟踪与确认收货', async () => {
    renderWithRouter(<OrderDetailPage />, ['/user/orders/detail/101'], '/user/orders/detail/:id')
    expect(await screen.findByText('ORD-101')).toBeTruthy()
    expect(screen.getAllByText('已发货').length).toBeGreaterThan(0)
    expect(screen.getByText('包裹已发出')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确认收货' }))
    expect(await screen.findByText('确认已收到商品吗？确认后订单将完成。')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '确认收货' }))
    await waitFor(() => expect(mockConfirmReceiveOrder).toHaveBeenCalledWith(101))
  })

  it('申请退款需填写原因', async () => {
    renderWithRouter(<OrderDetailPage />, ['/user/orders/detail/101'], '/user/orders/detail/:id')
    await screen.findByText('ORD-101')
    fireEvent.click(screen.getByRole('button', { name: '申请退款' }))
    fireEvent.click(await screen.findByRole('button', { name: '提交申请' }))
    expect(toast.warning).toHaveBeenCalledWith('请输入退款原因')
    fireEvent.change(screen.getByPlaceholderText('请输入退款原因'), { target: { value: '商品破损' } })
    fireEvent.click(screen.getByRole('button', { name: '提交申请' }))
    await waitFor(() => expect(mockRefundOrder).toHaveBeenCalledWith(101, '商品破损'))
  })
})

describe('CheckoutPage', () => {
  const itemsQuery = `?items=${encodeURIComponent(JSON.stringify([sampleCartPet, sampleCartSupplies]))}`

  it('解析 items 参数并计算混合配送分组费用', async () => {
    renderWithRouter(<CheckoutPage />, [`/user/checkout${itemsQuery}`])
    expect((await screen.findAllByText('英短猫')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('猫粮').length).toBeGreaterThan(0)
    expect(screen.getByText('专用物流配送')).toBeTruthy()
    expect(screen.getByText('标准快递配送')).toBeTruthy()
    // 1200 + 88*2 = 1376; 15 + 10 = 25; 总计 1401
    expect(screen.getAllByText('¥1401.00').length).toBeGreaterThan(0)
  })

  it('提交订单逐项创建并跳转到支付页', async () => {
    renderWithRouter(<CheckoutPage />, [`/user/checkout${itemsQuery}`])
    await screen.findAllByText('英短猫')
    fireEvent.click(screen.getByRole('button', { name: '提交订单' }))
    await waitFor(() => {
      expect(mockCreateOrder).toHaveBeenCalledTimes(2)
      expect(screen.getByTestId('location').textContent).toBe('/user/pay?orderId=9001&paymentMethod=wechat')
    })
  })

  it('活体宠物订单延迟弹出推荐商品弹窗', async () => {
    renderWithRouter(<CheckoutPage />, [`/user/checkout?items=${encodeURIComponent(JSON.stringify([sampleCartPet]))}`])
    await screen.findAllByText('英短猫')
    expect(await screen.findByText('接猫必备推荐', {}, { timeout: 3000 })).toBeTruthy()
  })
})
