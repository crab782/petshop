// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockGetCategoryAccessRuleDetail,
  mockGetCategoryLogDetail,
  mockGetMedicalRecordDetail,
  mockGetInstallmentOrderDetailById,
  mockRepayInstallmentOrder,
  mockGetLoanDetail,
  mockGetUserMedicalRecordDetail,
  mockGetCreditScoreDetail,
  mockGetCreditLogs,
  mockGetExceptionDetail,
  mockGetExceptionHandlingHistory,
  mockHandleException,
  mockGetServiceTemplateDetail,
  mockGetServiceTemplateUsageStats,
  mockCopyServiceTemplate,
  mockToggleServiceTemplate,
  mockDeleteServiceTemplate
} = vi.hoisted(() => ({
  mockGetCategoryAccessRuleDetail: vi.fn(),
  mockGetCategoryLogDetail: vi.fn(),
  mockGetMedicalRecordDetail: vi.fn(),
  mockGetInstallmentOrderDetailById: vi.fn(),
  mockRepayInstallmentOrder: vi.fn(),
  mockGetLoanDetail: vi.fn(),
  mockGetUserMedicalRecordDetail: vi.fn(),
  mockGetCreditScoreDetail: vi.fn(),
  mockGetCreditLogs: vi.fn(),
  mockGetExceptionDetail: vi.fn(),
  mockGetExceptionHandlingHistory: vi.fn(),
  mockHandleException: vi.fn(),
  mockGetServiceTemplateDetail: vi.fn(),
  mockGetServiceTemplateUsageStats: vi.fn(),
  mockCopyServiceTemplate: vi.fn(),
  mockToggleServiceTemplate: vi.fn(),
  mockDeleteServiceTemplate: vi.fn()
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }
}))
vi.mock('@/api/categoryAccessRule', () => ({
  getCategoryAccessRuleDetail: mockGetCategoryAccessRuleDetail
}))
vi.mock('@/api/categoryLog', () => ({ getCategoryLogDetail: mockGetCategoryLogDetail }))
vi.mock('@/api/medical-record', () => ({ getMedicalRecordDetail: mockGetMedicalRecordDetail }))
vi.mock('@/api/finance/installment', () => ({
  getOrderDetail: mockGetInstallmentOrderDetailById,
  repay: mockRepayInstallmentOrder,
  cancelOrder: vi.fn(),
}))
vi.mock('@/api/merchant-loan', () => ({ getLoanDetail: mockGetLoanDetail }))
vi.mock('@/api/medical', () => ({ getUserMedicalRecordDetail: mockGetUserMedicalRecordDetail }))
vi.mock('@/api/merchantCredit', () => ({
  getCreditScoreDetail: mockGetCreditScoreDetail,
  getCreditLogs: mockGetCreditLogs,
  getCreditLevelColor: vi.fn(() => '#67C23A'),
  getCreditLevelName: vi.fn((level: string) => ({ EXCELLENT: '优秀', GOOD: '良好' }[level] || '未知')),
  getCreditLevelTagType: vi.fn(() => 'success')
}))
vi.mock('@/api/exceptionManagement', () => ({
  getExceptionDetail: mockGetExceptionDetail,
  getExceptionHandlingHistory: mockGetExceptionHandlingHistory,
  handleException: mockHandleException,
  getExceptionProgress: vi.fn(async () => ({ exists: false, history: [], percent: 0 })),
  assignException: vi.fn(),
  resolveException: vi.fn(),
  closeException: vi.fn(),
  escalateException: vi.fn()
}))
vi.mock('@/api/serviceTemplate', () => ({
  getServiceTemplateDetail: mockGetServiceTemplateDetail,
  getServiceTemplateUsageStats: mockGetServiceTemplateUsageStats,
  copyServiceTemplate: mockCopyServiceTemplate,
  toggleServiceTemplate: mockToggleServiceTemplate,
  deleteServiceTemplate: mockDeleteServiceTemplate
}))

import CategoryAccessRuleDetail from '../admin/category-access-rules/detail'
import CategoryLogDetail from '../admin/category-logs/detail'
import MerchantMedicalRecordDetail from '../merchant/medical-record/detail'
import InstallmentOrderDetail from '../user/finance/installment/order-detail'
import MerchantLoanDetail from '../merchant/finance/merchant-loan/loan-detail'
import UserMedicalRecordDetail from '../user/medical-record/detail'
import MerchantCreditDetail from '../merchant/credit/detail'
import ExceptionDetail from '../admin/exception-management/detail'
import ServiceTemplateDetail from '../admin/service-templates/detail'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

function renderDetail(element: React.ReactElement, path: string, pattern: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={pattern} element={element} />
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  window.print = vi.fn()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
})

describe('准入规则详情页', () => {
  it('加载字段、状态 Badge、条件表格并支持编辑跳转', async () => {
    mockGetCategoryAccessRuleDetail.mockResolvedValue({
      id: 7,
      ruleName: '美容资质准入',
      description: '仅允许具备资质商家',
      categoryNames: ['宠物美容'],
      ruleType: 'QUALIFICATION',
      conditionCombination: 'AND',
      enabled: true,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-02',
      conditions: [
        { conditionType: 'HAS_QUALIFICATION', operator: 'IN', value: ['A', 'B'] }
      ]
    })

    renderDetail(
      <CategoryAccessRuleDetail />,
      '/admin/category-access-rules/detail?id=7',
      '/admin/category-access-rules/detail'
    )

    await waitFor(() => expect(screen.getByText('美容资质准入')).toBeTruthy())
    expect(screen.getByText('宠物美容')).toBeTruthy()
    expect(screen.getByText('资质类型')).toBeTruthy()
    expect(screen.getByText('拥有资质')).toBeTruthy()
    expect(screen.getByText('A, B')).toBeTruthy()
    expect(screen.getByText('启用')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /编辑规则/ }))
    expect(screen.getByTestId('location').textContent).toBe('/admin/category-access-rules/edit?id=7')
  })

  it('缺少 id 时提示错误且不请求接口', async () => {
    renderDetail(
      <CategoryAccessRuleDetail />,
      '/admin/category-access-rules/detail',
      '/admin/category-access-rules/detail'
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('规则 ID 不能为空'))
    expect(mockGetCategoryAccessRuleDetail).not.toHaveBeenCalled()
  })
})

describe('操作日志详情页', () => {
  it('展示操作类型/模块/状态映射、格式化请求参数与错误信息', async () => {
    mockGetCategoryLogDetail.mockResolvedValue({
      code: 200,
      data: {
        id: 12,
        operatorName: '管理员',
        operatorId: 1,
        operationType: 'DELETE',
        operationModule: 'CATEGORY',
        operationDescription: '删除分类',
        operationDetail: '删除分类详情',
        ipAddress: '127.0.0.1',
        requestUrl: '/admin/category/1',
        requestMethod: 'DELETE',
        requestParams: '{"id":1}',
        responseStatus: 500,
        executionTime: 32,
        status: 'failure',
        errorMessage: '数据库约束异常',
        createdAt: '2026-01-01'
      }
    })

    renderDetail(<CategoryLogDetail />, '/admin/category-logs/detail?id=12', '/admin/category-logs/detail')

    await waitFor(() => expect(screen.getByText('管理员')).toBeTruthy())
    expect(screen.getByText('删除')).toBeTruthy()
    expect(screen.getByText('分类管理')).toBeTruthy()
    expect(screen.getByText('失败')).toBeTruthy()
    expect(screen.getByText('数据库约束异常')).toBeTruthy()
    expect(screen.getByText(/"id": 1/)).toBeTruthy()
    expect(screen.getByText('32 ms')).toBeTruthy()

    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByTestId('location').textContent).toBe('/admin/category-logs')
  })
})

describe('商家病历详情页', () => {
  it('展示宠物信息、就诊信息与关联记录', async () => {
    mockGetMedicalRecordDetail.mockResolvedValue({
      id: 3,
      petName: '旺财',
      petType: '犬',
      petBreed: '金毛',
      petGender: 'male',
      petAge: 4,
      petWeight: 25,
      ownerName: '张三',
      visitDate: '2026-01-01',
      doctorName: '李医生',
      visitType: '门诊',
      chiefComplaint: '咳嗽',
      diagnosis: '呼吸道感染',
      examinations: [{ id: 1, examName: '血常规', examDate: '2026-01-01', result: '正常' }],
      prescriptions: [{ id: 1, medicineName: '阿莫西林', specification: '0.25g', quantity: 6, unit: '粒', dosage: '每日两次' }],
      hospitalizations: [{ id: 1, cageNumber: 'A01', status: 'hospitalized', admissionDate: '2026-01-01', diagnosis: '观察' }],
      surgeries: [{ id: 1, surgeryName: '绝育', status: 'completed', surgeryDate: '2026-01-02', surgeonName: '王医生', roomName: '手术室1' }],
      notes: '注意复查'
    })

    renderDetail(
      <MerchantMedicalRecordDetail />,
      '/merchant/medical-record/detail/3',
      '/merchant/medical-record/detail/:id'
    )

    await waitFor(() => expect(screen.getByText('旺财')).toBeTruthy())
    expect(screen.getByText('犬 · 金毛')).toBeTruthy()
    expect(screen.getByText('公')).toBeTruthy()
    expect(screen.getByText('李医生')).toBeTruthy()
    expect(screen.getByText('血常规')).toBeTruthy()
    expect(screen.getByText('阿莫西林')).toBeTruthy()
    expect(screen.getByText('笼位: A01')).toBeTruthy()
    expect(screen.getByText('绝育')).toBeTruthy()
    expect(screen.getByText('注意复查')).toBeTruthy()
  })

  it('缺少病历 id 时提示并返回', async () => {
    renderDetail(
      <MerchantMedicalRecordDetail />,
      '/merchant/medical-record/detail/',
      '/merchant/medical-record/detail/:id?'
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('病历ID不存在'))
    expect(mockGetMedicalRecordDetail).not.toHaveBeenCalled()
  })
})

describe('分期订单详情页', () => {
  it('展示订单状态、金额与还款计划并支持还款刷新', async () => {
    const orderDetail = {
      order: {
        id: 88,
        totalAmount: 1000,
        downPayment: 100,
        loanAmount: 900,
        periods: 2,
        interestRate: 0.05,
        totalInterest: 45,
        totalRepayment: 945,
        monthlyPayment: 472.5,
        status: 'active',
        createdAt: '2026-01-01'
      },
      repayments: [
        { id: 1, repaymentNo: 1, dueDate: '2026-02-01', repaymentAmount: 472.5, principal: 450, interest: 22.5, status: 'pending' },
        { id: 2, repaymentNo: 2, dueDate: '2026-03-01', repaymentAmount: 472.5, principal: 450, interest: 22.5, status: 'paid' }
      ],
      paidAmount: 472.5,
      remainingAmount: 472.5
    }
    mockGetInstallmentOrderDetailById.mockResolvedValue(orderDetail)
    mockRepayInstallmentOrder.mockResolvedValue({})

    renderDetail(
      <InstallmentOrderDetail />,
      '/user/finance/installment/order-detail/88',
      '/user/finance/installment/order-detail/:id'
    )

    await waitFor(() => expect(screen.getByText('#88')).toBeTruthy())
    expect(screen.getByText('第 1 期')).toBeTruthy()
    expect(screen.getByText('待还款')).toBeTruthy()
    expect(screen.getByText('已还款')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '还款' }))
    await waitFor(() => expect(screen.getAllByText('确认还款').length).toBeGreaterThan(0))
    fireEvent.click(screen.getAllByRole('button', { name: '确认还款' }).pop()!)
    await waitFor(() => expect(mockRepayInstallmentOrder).toHaveBeenCalledWith(88, { amount: 472.5, repaymentNo: 1 }))
    expect(toast.success).toHaveBeenCalledWith('还款成功')
    expect(mockGetInstallmentOrderDetailById).toHaveBeenCalledTimes(2)
  })
})

describe('商户贷款详情页', () => {
  it('展示状态、进度与还款计划', async () => {
    mockGetLoanDetail.mockResolvedValue({
      loan: {
        id: 5,
        loanNo: 'LN2026001',
        loanAmount: 20000,
        period: 6,
        interestRate: 0.06,
        monthlyPayment: 3400,
        status: 'active',
        firstPaymentDate: '2026-02-01',
        createdAt: '2026-01-01'
      },
      repaymentPlan: [
        { period: 1, repaymentDate: '2026-02-01', principal: 3300, interest: 100, totalAmount: 3400, status: 'paid' },
        { period: 2, repaymentDate: '2026-03-01', principal: 3300, interest: 100, totalAmount: 3400, status: 'pending' }
      ],
      totalPaid: 3400,
      remainingAmount: 17000,
      paidCount: 1,
      pendingCount: 5
    })

    renderDetail(
      <MerchantLoanDetail />,
      '/merchant/finance/merchant-loan/loan-detail/5',
      '/merchant/finance/merchant-loan/loan-detail/:id'
    )

    await waitFor(() => expect(screen.getByText('还款中')).toBeTruthy())
    expect(screen.getByText('2.00万')).toBeTruthy()
    expect(screen.getAllByText('LN2026001').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('第2期')).toBeTruthy()
    expect(screen.getByText('已还')).toBeTruthy()
    expect(screen.getByText('待还')).toBeTruthy()
  })
})

describe('用户医疗记录详情页', () => {
  it('展示 SOAP 记录与就诊摘要', async () => {
    mockGetUserMedicalRecordDetail.mockResolvedValue({
      id: 99,
      petName: '咪咪',
      createdAt: '2026-01-01',
      departmentName: '内科',
      veterinarianName: '赵医生',
      status: 'completed',
      chiefComplaint: '食欲下降',
      initialDiagnosis: '胃炎',
      treatmentPlan: '清淡饮食'
    })

    renderDetail(
      <UserMedicalRecordDetail />,
      '/user/medical-record/detail/99',
      '/user/medical-record/detail/:id'
    )

    await waitFor(() => expect(screen.getByText('医疗记录详情')).toBeTruthy())
    expect(screen.getAllByText('已完成').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('咪咪')).toBeTruthy()
    expect(screen.getAllByText('赵医生').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('食欲下降')).toBeTruthy()
    expect(screen.getAllByText('胃炎').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('清淡饮食')).toBeTruthy()
    expect(screen.getByText('暂无处方记录')).toBeTruthy()
  })
})

describe('商户信用详情页', () => {
  it('展示信用分数、评分构成与变更日志', async () => {
    mockGetCreditScoreDetail.mockResolvedValue({
      id: 1,
      merchantId: 10,
      creditScore: 92,
      creditLevel: 'EXCELLENT',
      completionRate: 98,
      complaintRate: 2,
      serviceQualityScore: 95,
      complianceScore: 90,
      manualAdjustScore: 3,
      adjustReason: '履约良好'
    })
    mockGetCreditLogs.mockResolvedValue([
      { id: 1, eventDescription: '订单履约加分', previousScore: 89, newScore: 92, previousLevel: 'GOOD', newLevel: 'EXCELLENT', scoreChange: 3, createdTime: '2026-01-01' }
    ])

    renderDetail(<MerchantCreditDetail />, '/merchant/credit/detail/10', '/merchant/credit/detail/:id')

    await waitFor(() => expect(screen.getAllByText('92').length).toBeGreaterThanOrEqual(1))
    expect(screen.getAllByText('优秀').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('评分构成')).toBeTruthy()
    expect(screen.getByText('订单履约加分')).toBeTruthy()
    expect(screen.getByText('+3')).toBeTruthy()
  })
})

describe('异常详情页', () => {
  it('展示基础/关联信息、处理操作与历史', async () => {
    mockGetExceptionDetail.mockResolvedValue({
      id: 21,
      type: 'system',
      level: 'critical',
      status: 'pending',
      title: '接口超时',
      description: '支付回调超时',
      module: 'payment',
      errorCode: 'TIMEOUT',
      requestId: 'REQ-21',
      userId: 3,
      userName: '李四',
      occurredAt: '2026-01-01',
      createdAt: '2026-01-01',
      metadata: '{"traceId":"abc"}'
    })
    mockGetExceptionHandlingHistory.mockResolvedValue([
      { id: 1, exceptionId: 21, handlerId: 1, handlerName: '管理员', action: 'assign', comment: '已分配', handledAt: '2026-01-01' }
    ])
    mockHandleException.mockResolvedValue({})

    renderDetail(
      <ExceptionDetail />,
      '/admin/exception-management/detail/21',
      '/admin/exception-management/detail/:id'
    )

    await waitFor(() => expect(screen.getByText('接口超时')).toBeTruthy())
    expect(screen.getByText('系统异常')).toBeTruthy()
    expect(screen.getByText('严重')).toBeTruthy()
    expect(screen.getByText('李四 (3)')).toBeTruthy()
    expect(screen.getByText(/"traceId": "abc"/)).toBeTruthy()

    expect(screen.getByRole('button', { name: /分配/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /解决/ })).toBeTruthy()
  })
})

describe('服务模板详情页', () => {
  it('展示基本信息、服务项汇总、使用统计与预览弹窗', async () => {
    mockGetServiceTemplateDetail.mockResolvedValue({
      id: 4,
      name: '基础洗护模板',
      description: '包含洗澡与吹干',
      category: 'grooming',
      status: 'enabled',
      createdAt: '2026-01-01',
      updatedAt: '2026-01-02',
      serviceItems: [
        { name: '洗澡', description: '含浴液', price: 80, duration: 40, sort: 1 },
        { name: '吹干', description: '', price: 40, duration: 20, sort: 2 }
      ]
    })
    mockGetServiceTemplateUsageStats.mockResolvedValue({
      usageCount: 5,
      serviceCount: 8,
      merchantCount: 2,
      lastUsedAt: '2026-01-05',
      merchants: [{ merchantName: '宠物之家', serviceCount: 3, appliedAt: '2026-01-05' }]
    })

    renderDetail(
      <ServiceTemplateDetail />,
      '/admin/service-templates/detail?id=4',
      '/admin/service-templates/detail'
    )

    await waitFor(() => expect(screen.getByText('基础洗护模板')).toBeTruthy())
    expect(screen.getAllByText('宠物美容').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('¥80.00')).toBeTruthy()
    expect(screen.getByText('¥120.00')).toBeTruthy()
    expect(screen.getByText('宠物之家')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /预览模板/ }))
    await waitFor(() => expect(screen.getByText('模板预览')).toBeTruthy())
    expect(screen.getByText('总时长：1小时0分钟')).toBeTruthy()
  })
})
