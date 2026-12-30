// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockGetAvailableSlots,
  mockCreateAppointment,
  mockPayAppointment,
  mockGetUserPets,
  mockGetMerchantInfoById,
  mockGetUserInsurances,
  mockGetInsuranceProducts,
  mockGetMyPolicies,
  mockGetMyClaims,
  mockPurchaseInsurance,
  mockCancelPolicy,
  mockSubmitInsuranceClaim,
  mockGetPlatformSurveys,
  mockGetPlatformSurvey,
  mockCreatePlatformSurvey,
  mockUpdatePlatformSurvey,
  mockDeletePlatformSurvey,
  mockPublishSurvey,
  mockPauseSurvey,
  mockCloseSurvey,
  mockGetSurveyResponses,
  mockGetSurveyStats,
  mockGrantReward,
  mockGetDistributions,
  mockCreateDistribution,
  mockUpdateDistribution,
  mockDeleteDistribution,
  mockActivateDistribution,
  mockDeactivateDistribution,
  mockGetDistributionOrders,
  mockGetWithdrawals,
  mockApproveWithdrawal,
  mockRejectWithdrawal,
  mockGetDistributionTree,
} = vi.hoisted(() => ({
  mockGetAvailableSlots: vi.fn(),
  mockCreateAppointment: vi.fn(),
  mockPayAppointment: vi.fn(),
  mockGetUserPets: vi.fn(),
  mockGetMerchantInfoById: vi.fn(),
  mockGetUserInsurances: vi.fn(),
  mockGetInsuranceProducts: vi.fn(),
  mockGetMyPolicies: vi.fn(),
  mockGetMyClaims: vi.fn(),
  mockPurchaseInsurance: vi.fn(),
  mockCancelPolicy: vi.fn(),
  mockSubmitInsuranceClaim: vi.fn(),
  mockGetPlatformSurveys: vi.fn(),
  mockGetPlatformSurvey: vi.fn(),
  mockCreatePlatformSurvey: vi.fn(),
  mockUpdatePlatformSurvey: vi.fn(),
  mockDeletePlatformSurvey: vi.fn(),
  mockPublishSurvey: vi.fn(),
  mockPauseSurvey: vi.fn(),
  mockCloseSurvey: vi.fn(),
  mockGetSurveyResponses: vi.fn(),
  mockGetSurveyStats: vi.fn(),
  mockGrantReward: vi.fn(),
  mockGetDistributions: vi.fn(),
  mockCreateDistribution: vi.fn(),
  mockUpdateDistribution: vi.fn(),
  mockDeleteDistribution: vi.fn(),
  mockActivateDistribution: vi.fn(),
  mockDeactivateDistribution: vi.fn(),
  mockGetDistributionOrders: vi.fn(),
  mockGetWithdrawals: vi.fn(),
  mockApproveWithdrawal: vi.fn(),
  mockRejectWithdrawal: vi.fn(),
  mockGetDistributionTree: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

vi.mock('@/api/appointment', () => ({
  getAvailableSlots: mockGetAvailableSlots,
  createAppointment: mockCreateAppointment,
  payAppointment: mockPayAppointment,
}))

vi.mock('@/api/user', () => ({
  getUserPets: mockGetUserPets,
  getMerchantInfoById: mockGetMerchantInfoById,
}))

vi.mock('@/api/medical', () => ({
  getUserInsurances: mockGetUserInsurances,
}))

vi.mock('@/auth', () => ({
  loadUserProfile: vi.fn().mockResolvedValue({ id: 1 }),
}))

vi.mock('@/api/insurance', () => ({
  getInsuranceProducts: mockGetInsuranceProducts,
  getMyPolicies: mockGetMyPolicies,
  getMyClaims: mockGetMyClaims,
  purchaseInsurance: mockPurchaseInsurance,
  cancelPolicy: mockCancelPolicy,
  submitInsuranceClaim: mockSubmitInsuranceClaim,
}))

vi.mock('@/api/platform-operations', () => ({
  getPlatformSurveys: mockGetPlatformSurveys,
  getPlatformSurvey: mockGetPlatformSurvey,
  createPlatformSurvey: mockCreatePlatformSurvey,
  updatePlatformSurvey: mockUpdatePlatformSurvey,
  deletePlatformSurvey: mockDeletePlatformSurvey,
  publishSurvey: mockPublishSurvey,
  pauseSurvey: mockPauseSurvey,
  closeSurvey: mockCloseSurvey,
  getSurveyResponses: mockGetSurveyResponses,
  getSurveyStats: mockGetSurveyStats,
  grantReward: mockGrantReward,
  getDistributions: mockGetDistributions,
  createDistribution: mockCreateDistribution,
  updateDistribution: mockUpdateDistribution,
  deleteDistribution: mockDeleteDistribution,
  activateDistribution: mockActivateDistribution,
  deactivateDistribution: mockDeactivateDistribution,
  getDistributionOrders: mockGetDistributionOrders,
  getWithdrawals: mockGetWithdrawals,
  approveWithdrawal: mockApproveWithdrawal,
  rejectWithdrawal: mockRejectWithdrawal,
  getDistributionTree: mockGetDistributionTree,
  unwrapDistributionPayload: (response: unknown) => {
    const outer = response as { data?: { code?: number; data?: unknown } } | null | undefined
    const payload = outer?.data
    return payload?.code === 200 ? payload.data : undefined
  },
}))

import AppointmentConfirmPage from '../user/appointment-confirm'
import InsurancePage from '../user/insurance'
import SatisfactionSurveyPage from '../admin/satisfaction-survey'
import DistributionPage from '../admin/distribution'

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

const service = {
  id: 7,
  name: '宠物接送服务',
  description: '专车接送',
  price: 100,
  duration: 60,
  merchantId: 3,
  merchantName: '安心宠舍',
  serviceType: 'transportation',
}

const product = {
  id: 1,
  name: '宠物综合保险',
  description: '平安保险',
  coverage: ['意外医疗', '疾病治疗', '第三者责任'],
  premium: 999,
  maxCoverage: 10000,
  deductible: 100,
  validDays: 365,
  ageLimitMin: 1,
  ageLimitMax: 10,
  petType: '全品种',
}

const survey = {
  id: 11,
  title: '服务满意度调查',
  description: '请评价我们的服务',
  type: 'satisfaction',
  questions: [],
  startDate: '2026-01-01T00:00',
  endDate: '2026-12-31T00:00',
  status: 'draft',
  currentParticipants: 0,
  averageScore: 4.5,
  rewardType: 'none',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}

const distributor = {
  id: 21,
  userId: 101,
  username: '分销员小张',
  level: 1,
  commissionRate: 0.1,
  totalEarnings: 500,
  withdrawnAmount: 100,
  pendingAmount: 400,
  status: 'active',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockGetUserPets.mockResolvedValue([{ id: 5, name: '小白', type: '狗', userId: 1 }])
  mockGetMerchantInfoById.mockResolvedValue({
    id: 3,
    name: '安心宠舍',
    phone: '13800138000',
    address: '北京市朝阳区',
    rating: 4.8,
  })
  mockGetAvailableSlots.mockResolvedValue({
    date: '2026-12-30',
    slots: [
      { id: 1, timeRange: '09:00-10:00', startTime: '09:00', endTime: '10:00', availableSlots: 3, isAvailable: true },
      { id: 2, timeRange: '10:00-11:00', startTime: '10:00', endTime: '11:00', availableSlots: 0, isAvailable: false },
    ],
    workingHours: { start: '09:00', end: '18:00' },
  })
  mockCreateAppointment.mockResolvedValue({ appointmentId: 88, orderNo: 'A88', totalPrice: 140, status: 'pending' })
  mockPayAppointment.mockResolvedValue({ success: true })
  mockGetUserInsurances.mockResolvedValue([product])
  mockGetInsuranceProducts.mockResolvedValue([
    {
      id: 1,
      name: '宠物综合保险',
      type: 'pet_medical',
      insuranceCompany: '平安保险',
      coverageAmount: 10000,
      premiumRate: 0.05,
      minPremium: 999,
      coveragePeriod: 365,
      waitingPeriod: 30,
      status: 'active',
    },
  ])
  mockGetMyPolicies.mockResolvedValue([
    {
      id: 1,
      policyNumber: 'P2025110001',
      productName: '宠物综合保险',
      petName: '小白',
      coverageAmount: 10000,
      premium: 999,
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'active',
    },
  ])
  mockGetMyClaims.mockResolvedValue([])
  mockPurchaseInsurance.mockResolvedValue({})
  mockCancelPolicy.mockResolvedValue({})
  mockSubmitInsuranceClaim.mockResolvedValue({})
  mockGetPlatformSurveys.mockResolvedValue({ data: { data: [survey], total: 1 } })
  mockGetPlatformSurvey.mockResolvedValue({ data: survey })
  mockCreatePlatformSurvey.mockResolvedValue({ data: survey })
  mockUpdatePlatformSurvey.mockResolvedValue({ data: survey })
  mockPublishSurvey.mockResolvedValue({ data: undefined })
  mockPauseSurvey.mockResolvedValue({ data: undefined })
  mockCloseSurvey.mockResolvedValue({ data: undefined })
  mockGetSurveyResponses.mockResolvedValue({ data: { data: [], total: 0 } })
  mockGetSurveyStats.mockResolvedValue({
    data: {
      surveyId: 11,
      totalParticipants: 50,
      completionRate: 0.8,
      averageScore: 4.5,
      questionStats: [
        { questionId: 1, question: '您是否满意？', answers: [{ option: '满意', count: 40, percentage: 0.8 }] },
      ],
    },
  })
  mockGrantReward.mockResolvedValue({ data: undefined })
  mockGetDistributions.mockResolvedValue({ data: { code: 200, data: [distributor] } })
  mockCreateDistribution.mockResolvedValue({ data: distributor })
  mockUpdateDistribution.mockResolvedValue({ data: distributor })
  mockDeleteDistribution.mockResolvedValue({ data: undefined })
  mockActivateDistribution.mockResolvedValue({ data: undefined })
  mockDeactivateDistribution.mockResolvedValue({ data: undefined })
  mockGetDistributionOrders.mockResolvedValue({ data: { code: 200, data: [] } })
  mockGetWithdrawals.mockResolvedValue({
    data: {
      code: 200,
      data: [
        { id: 31, distributorId: 21, username: '分销员小张', amount: 200, bankAccount: '6222****1234', status: 'pending', createdAt: '2026-12-01' },
      ],
    },
  })
  mockApproveWithdrawal.mockResolvedValue({ data: undefined })
  mockRejectWithdrawal.mockResolvedValue({ data: undefined })
  mockGetDistributionTree.mockResolvedValue({
    data: {
      code: 200,
      data: {
        userId: 101,
        username: '分销员小张',
        level: 1,
        totalEarnings: 500,
        directInvites: 1,
        children: [
          { userId: 102, username: '下级小李', level: 2, totalEarnings: 100, directInvites: 0, children: [] },
        ],
      },
    },
  })
})

describe('AppointmentConfirmPage', () => {
  it('缺少服务参数时提示并跳回服务列表', async () => {
    renderPage(<AppointmentConfirmPage />, ['/user/appointment-confirm'])
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('缺少服务参数')
      expect(screen.getByTestId('location').textContent).toBe('/user/services/list')
    })
  })

  it('出行服务按距离计算费用，提交预约并支付后跳转', async () => {
    const query = new URLSearchParams({ service: JSON.stringify(service), serviceType: 'transportation' })
    renderPage(
      <AppointmentConfirmPage />,
      [`/user/appointment-confirm?${query.toString()}`],
      '/user/appointment-confirm'
    )

    await waitFor(() => expect(screen.getByText('确认预约')).toBeTruthy())
    expect(screen.getByText('安心宠舍')).toBeTruthy()

    fireEvent.change(screen.getByLabelText(/预约日期/), { target: { value: '2026-12-30' } })
    await waitFor(() => expect(mockGetAvailableSlots).toHaveBeenCalledWith(7, '2026-12-30'))

    fireEvent.click(screen.getByText('09:00-10:00'))
    fireEvent.change(screen.getByLabelText(/接送地址/), { target: { value: '朝阳区 A 点' } })
    fireEvent.change(screen.getByLabelText(/送达地址/), { target: { value: '海淀区 B 点' } })
    fireEvent.change(screen.getByLabelText(/预估距离/), { target: { value: '8' } })

    expect(screen.getByText('¥140.00')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '提交预约' }))

    await waitFor(() => expect(mockCreateAppointment).toHaveBeenCalledTimes(1))
    expect(mockCreateAppointment.mock.calls[0][0]).toMatchObject({
      serviceId: 7,
      timeSlotId: 1,
      petId: 5,
      serviceType: 'transportation',
      distance: 8,
      address: '朝阳区 A 点',
    })
    expect(mockCreateAppointment.mock.calls[0][0].serviceRequirements).toMatchObject({ pickupAddress: '朝阳区 A 点' })

    await waitFor(() => expect(screen.getByText('支付订单')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确认支付 ¥140.00' }))
    await waitFor(() => {
      expect(mockPayAppointment).toHaveBeenCalledWith(88, 'wechat')
      expect(toast.success).toHaveBeenCalledWith('支付成功')
      expect(screen.getByTestId('location').textContent).toBe('/user/appointments')
    })
  })
})

describe('InsurancePage', () => {
  it('展示可选保险并打开投保弹窗', async () => {
    renderPage(<InsurancePage />, ['/user/insurance'])
    await waitFor(() => expect(screen.getByText('宠物综合保险')).toBeTruthy())
    expect(screen.getByText('平安保险')).toBeTruthy()

    fireEvent.click(screen.getAllByRole('button', { name: '立即投保' })[0])
    await waitFor(() => expect(screen.getByText('投保信息')).toBeTruthy())
  })

  it('切换到我的保单并查看理赔入口', async () => {
    renderPage(<InsurancePage />, ['/user/insurance'])
    await waitFor(() => expect(screen.getByText('宠物综合保险')).toBeTruthy())

    const tab = screen.getByRole('tab', { name: '我的保单' })
    fireEvent.mouseDown(tab, { button: 0 })
    fireEvent.click(tab)
    await waitFor(() => expect(screen.getByText('P2025110001')).toBeTruthy())
    expect(screen.getByText('生效中')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '申请理赔' }))
    expect(screen.getByTestId('location').textContent).toContain('/user/finance/insurance/my-claims')
  })
})

describe('SatisfactionSurveyPage', () => {
  it('创建调查时校验必填并保存', async () => {
    renderPage(<SatisfactionSurveyPage />, ['/admin/operations/satisfaction-survey'])
    await waitFor(() => expect(screen.getByText('服务满意度调查')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: /创建调查/ }))
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    expect(toast.warning).toHaveBeenCalledWith('请输入调查名称')

    fireEvent.change(screen.getAllByPlaceholderText('请输入调查名称')[1], {
      target: { value: '新调查' },
    })
    const dateInputs = document.querySelectorAll('input[type="datetime-local"]')
    fireEvent.change(dateInputs[0], { target: { value: '2026-12-01T00:00' } })
    fireEvent.change(dateInputs[1], { target: { value: '2026-12-31T00:00' } })
    fireEvent.click(screen.getByRole('button', { name: '确定' }))

    await waitFor(() => expect(mockCreatePlatformSurvey).toHaveBeenCalledTimes(1))
    expect(mockCreatePlatformSurvey.mock.calls[0][0]).toMatchObject({
      title: '新调查',
      type: 'satisfaction',
      startDate: '2026-12-01T00:00',
      endDate: '2026-12-31T00:00',
    })
  })

  it('发布草稿调查与查看统计数据', async () => {
    renderPage(<SatisfactionSurveyPage />, ['/admin/operations/satisfaction-survey'])
    await waitFor(() => expect(screen.getByText('草稿')).toBeTruthy())

    fireEvent.click(screen.getAllByRole('button', { name: '发布' })[0])
    await waitFor(() => expect(screen.getByText('确定要发布该调查吗？')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockPublishSurvey).toHaveBeenCalledWith(11))

    fireEvent.click(screen.getAllByRole('button', { name: /统计/ })[0])
    await waitFor(() => expect(screen.getByText('调查统计')).toBeTruthy())
    expect(screen.getByText('总参与人数')).toBeTruthy()
    expect(screen.getByText('80.00%')).toBeTruthy()
  })
})

describe('DistributionPage', () => {
  it('筛选分销商并执行停用操作', async () => {
    renderPage(<DistributionPage />, ['/admin/operations/distribution'])
    await waitFor(() => expect(screen.getByText('分销员小张')).toBeTruthy())
    expect(screen.getByText('一级分销商')).toBeTruthy()

    fireEvent.change(screen.getByPlaceholderText('请输入用户名'), {
      target: { value: '不存在' },
    })
    fireEvent.click(screen.getAllByRole('button', { name: /搜索/ })[0])
    expect(screen.queryByText('分销员小张')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /重置/ }))
    await waitFor(() => expect(screen.getByText('分销员小张')).toBeTruthy())

    fireEvent.click(screen.getAllByRole('button', { name: /停用/ })[0])
    await waitFor(() => expect(mockDeactivateDistribution).toHaveBeenCalledWith(21))
  })

  it('提现审核批准与分销树展开', async () => {
    renderPage(<DistributionPage />, ['/admin/operations/distribution'])
    await waitFor(() => expect(screen.getByText('分销员小张')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: /提现审核/ }))
    await waitFor(() => expect(screen.getByText('提现审核')).toBeTruthy())
    fireEvent.click(screen.getAllByRole('button', { name: /批准/ })[0])
    await waitFor(() => expect(screen.getByText('确定要批准提现申请吗？')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '确定' }))
    await waitFor(() => expect(mockApproveWithdrawal).toHaveBeenCalledWith(31))

    // 关闭提现弹窗
    fireEvent.click(screen.getAllByRole('button', { name: '关闭' })[0])

    fireEvent.click(screen.getAllByRole('button', { name: /分销树/ })[0])
    await waitFor(() => expect(screen.getByText('分销树')).toBeTruthy())
    const rootLabel = '分销员小张 (L1) - ¥500.00 - 1人'
    fireEvent.click(screen.getByText(rootLabel))
    await waitFor(() => expect(screen.getByText('下级小李 (L2) - ¥100.00 - 0人')).toBeTruthy())
  })
})
