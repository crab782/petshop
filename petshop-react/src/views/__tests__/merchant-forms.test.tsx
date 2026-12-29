// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockGetCategories,
  mockGetPetTypes,
  mockGetProductById,
  mockAddProduct,
  mockUpdateProduct,
  mockGetMerchantSettings,
  mockUpdateMerchantSettings,
  mockGetMerchantInfo,
  mockChangePassword,
  mockBindPhone,
  mockBindEmail,
  mockSendVerifyCode,
} = vi.hoisted(() => ({
  mockGetCategories: vi.fn(),
  mockGetPetTypes: vi.fn(),
  mockGetProductById: vi.fn(),
  mockAddProduct: vi.fn(),
  mockUpdateProduct: vi.fn(),
  mockGetMerchantSettings: vi.fn(),
  mockUpdateMerchantSettings: vi.fn(),
  mockGetMerchantInfo: vi.fn(),
  mockChangePassword: vi.fn(),
  mockBindPhone: vi.fn(),
  mockBindEmail: vi.fn(),
  mockSendVerifyCode: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

vi.mock('@/api/merchant', () => ({
  getCategories: mockGetCategories,
  getPetTypes: mockGetPetTypes,
  getProductById: mockGetProductById,
  addProduct: mockAddProduct,
  updateProduct: mockUpdateProduct,
  getMerchantSettings: mockGetMerchantSettings,
  updateMerchantSettings: mockUpdateMerchantSettings,
  getMerchantInfo: mockGetMerchantInfo,
  changePassword: mockChangePassword,
  bindPhone: mockBindPhone,
  bindEmail: mockBindEmail,
  sendVerifyCode: mockSendVerifyCode,
}))

import ProductEditPage from '../merchant/product-edit'
import ShopSettingsPage from '../merchant/shop-settings'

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

const defaultSettings = {
  businessDays: [1, 2, 3, 4, 5],
  startTime: '09:00',
  endTime: '18:00',
  legalHolidayRest: false,
  customRestDays: [],
  maxAppointments: 10,
  advanceBookingHours: 24,
  isOpen: true,
  notificationSettings: {
    appointmentReminder: true,
    orderReminder: true,
    reviewReminder: true,
    notifyViaSms: false,
    notifyViaEmail: true,
  },
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetCategories.mockResolvedValue([{ id: 1, name: '服装' }, { id: 2, name: '食品' }])
  mockGetPetTypes.mockResolvedValue([{ id: 1, name: '猫' }])
  mockGetProductById.mockResolvedValue({
    id: 9,
    name: '宠物棉衣',
    categoryId: 1,
    category: '服装',
    price: 59,
    stock: 20,
    status: 'enabled',
    type: 'pet_supplies',
    tradeMode: 'retail',
  })
  mockAddProduct.mockResolvedValue({})
  mockUpdateProduct.mockResolvedValue({})
  mockGetMerchantSettings.mockResolvedValue(defaultSettings)
  mockUpdateMerchantSettings.mockResolvedValue({})
  mockGetMerchantInfo.mockResolvedValue({
    id: 1,
    name: '宠物乐园旗舰店',
    contactPerson: '张三',
    phone: '13800000000',
    email: 'shop@example.com',
    status: 'approved',
  })
  mockChangePassword.mockResolvedValue({})
  mockBindPhone.mockResolvedValue({})
  mockBindEmail.mockResolvedValue({})
  mockSendVerifyCode.mockResolvedValue({})
})

describe('ProductEditPage', () => {
  it('新增商品时校验必填项', async () => {
    renderPage(<ProductEditPage />, ['/merchant/product-edit'])
    expect(await screen.findByText('添加商品')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '添加' }))
    expect(await screen.findByText('请输入商品名称')).toBeTruthy()
    expect(screen.getByText('请选择商品分类')).toBeTruthy()
    expect(mockAddProduct).not.toHaveBeenCalled()
  })

  it('新增商品提交并跳转商品列表', async () => {
    renderPage(<ProductEditPage />, ['/merchant/product-edit'])
    await screen.findByText('添加商品')
    fireEvent.change(screen.getByPlaceholderText('请输入商品名称'), { target: { value: '猫零食' } })
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: '添加' }))
    await waitFor(() => {
      expect(mockAddProduct).toHaveBeenCalled()
      expect(screen.getByTestId('location').textContent).toBe('/merchant/products')
    })
  })

  it('编辑商品回显数据并触发保存', async () => {
    renderPage(<ProductEditPage />, ['/merchant/product-edit?id=9'])
    expect(await screen.findByText('编辑商品')).toBeTruthy()
    await waitFor(() => expect((screen.getByPlaceholderText('请输入商品名称') as HTMLInputElement).value).toBe('宠物棉衣'))
    fireEvent.click(screen.getByRole('button', { name: '保存' }))
    await waitFor(() => {
      expect(mockUpdateProduct).toHaveBeenCalledWith(9, expect.objectContaining({ name: '宠物棉衣' }))
      expect(screen.getByTestId('location').textContent).toBe('/merchant/products')
    })
  })
})

describe('ShopSettingsPage', () => {
  it('展示店铺信息并支持切换营业设置', async () => {
    renderPage(<ShopSettingsPage />, ['/merchant/shop-settings'])
    expect(await screen.findByText('宠物乐园旗舰店')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /营业设置/ }))
    expect(await screen.findByText('店铺正在营业中')).toBeTruthy()
    fireEvent.click(screen.getByRole('switch', { name: '店铺状态' }))
    expect(screen.getByText('店铺已关闭，暂时不接受预约')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '保存设置' }))
    await waitFor(() => expect(mockUpdateMerchantSettings).toHaveBeenCalledWith(expect.objectContaining({ isOpen: false })))
  })

  it('修改密码校验并成功提交', async () => {
    renderPage(<ShopSettingsPage />, ['/merchant/shop-settings'])
    await screen.findByText('店铺信息')
    fireEvent.click(screen.getByRole('button', { name: /账户安全/ }))
    fireEvent.click(await screen.findByRole('button', { name: '修改密码' }))
    fireEvent.click(await screen.findByRole('button', { name: '确认修改' }))
    expect(await screen.findByText('请输入原密码')).toBeTruthy()
    fireEvent.change(screen.getByPlaceholderText('请输入原密码'), { target: { value: 'old123' } })
    fireEvent.change(screen.getByPlaceholderText('请输入新密码（至少6位）'), { target: { value: 'new123' } })
    fireEvent.change(screen.getByPlaceholderText('请再次输入新密码'), { target: { value: 'new123' } })
    fireEvent.click(screen.getByRole('button', { name: '确认修改' }))
    await waitFor(() => expect(mockChangePassword).toHaveBeenCalledWith({ oldPassword: 'old123', newPassword: 'new123' }))
  })

  it('绑定手机号发送验证码并提交', async () => {
    renderPage(<ShopSettingsPage />, ['/merchant/shop-settings'])
    await screen.findByText('店铺信息')
    fireEvent.click(screen.getByRole('button', { name: /账户安全/ }))
    fireEvent.click(await screen.findByRole('button', { name: '更换手机号' }))
    fireEvent.change(screen.getByPlaceholderText('请输入手机号'), { target: { value: '13900000000' } })
    fireEvent.click(screen.getByRole('button', { name: '发送验证码' }))
    await waitFor(() => expect(mockSendVerifyCode).toHaveBeenCalledWith('phone', '13900000000'))
    fireEvent.change(screen.getByPlaceholderText('请输入验证码'), { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: '确认绑定' }))
    await waitFor(() => expect(mockBindPhone).toHaveBeenCalledWith({ phone: '13900000000', verifyCode: '123456' }))
  })
})
