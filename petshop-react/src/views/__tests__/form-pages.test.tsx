// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

const {
  mockCheckExitEligibility,
  mockApplyExit,
  mockGetServiceCategoryTree,
  mockGetServiceCategoryDetail,
  mockCreateServiceCategory,
  mockUpdateServiceCategory,
  mockGetServiceById,
  mockAddService,
  mockUpdateService,
  mockGetServiceTemplateDetail,
  mockCreateServiceTemplate,
  mockUpdateServiceTemplate,
} = vi.hoisted(() => ({
  mockCheckExitEligibility: vi.fn(),
  mockApplyExit: vi.fn(),
  mockGetServiceCategoryTree: vi.fn(),
  mockGetServiceCategoryDetail: vi.fn(),
  mockCreateServiceCategory: vi.fn(),
  mockUpdateServiceCategory: vi.fn(),
  mockGetServiceById: vi.fn(),
  mockAddService: vi.fn(),
  mockUpdateService: vi.fn(),
  mockGetServiceTemplateDetail: vi.fn(),
  mockCreateServiceTemplate: vi.fn(),
  mockUpdateServiceTemplate: vi.fn(),
}))

vi.mock('@/api/merchant-exit', () => ({
  checkExitEligibility: mockCheckExitEligibility,
  applyExit: mockApplyExit,
}))
vi.mock('@/api/serviceCategory', () => ({
  getServiceCategoryTree: mockGetServiceCategoryTree,
  getServiceCategoryDetail: mockGetServiceCategoryDetail,
  createServiceCategory: mockCreateServiceCategory,
  updateServiceCategory: mockUpdateServiceCategory,
}))
vi.mock('@/api/merchant', () => ({
  getServiceById: mockGetServiceById,
  addService: mockAddService,
  updateService: mockUpdateService,
}))
vi.mock('@/api/serviceTemplate', () => ({
  getServiceTemplateDetail: mockGetServiceTemplateDetail,
  createServiceTemplate: mockCreateServiceTemplate,
  updateServiceTemplate: mockUpdateServiceTemplate,
}))
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

import MerchantExitApply from '../merchant/exit/apply'
import ServiceCategoryEdit from '../admin/service-categories/edit'
import MerchantServiceEdit from '../merchant/service-edit'
import ServiceTemplateEdit from '../admin/service-templates/edit'

const LocationDisplay = () => {
  const location = useLocation()
  return <div data-testid="location">{location.pathname}{location.search}</div>
}

function renderForm(element: React.ReactElement, path: string, pattern: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={pattern} element={element} />
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('申请退出表单迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCheckExitEligibility.mockResolvedValue({
      eligible: true,
      pendingOrderCount: 0,
      pendingSettlementAmount: 0,
      pendingRefundAmount: 0,
      message: '可以退出',
    })
    mockApplyExit.mockResolvedValue({})
  })

  it('加载退出资格检查并展示结果', async () => {
    renderForm(<MerchantExitApply />, '/merchant/exit/apply', '/merchant/exit/apply')
    await waitFor(() => expect(mockCheckExitEligibility).toHaveBeenCalledWith(1))
    expect(screen.getByText('恭喜！您符合退出条件，可以提交退出申请')).toBeTruthy()
    expect(screen.getByText('符合')).toBeTruthy()
    expect((screen.getByRole('button', { name: '提交申请' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('未选退出原因时提示校验错误，选填后经确认弹窗提交', async () => {
    renderForm(<MerchantExitApply />, '/merchant/exit/apply', '/merchant/exit/apply')
    await waitFor(() => expect(screen.getByText('符合')).toBeTruthy())

    fireEvent.click(screen.getByRole('button', { name: '提交申请' }))
    expect(screen.getByText('请选择退出原因', { selector: 'p' })).toBeTruthy()
    expect(mockApplyExit).not.toHaveBeenCalled()

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '经营不善，主动退出' }))
    fireEvent.change(screen.getByLabelText('退出说明'), { target: { value: '结束经营' } })
    fireEvent.click(screen.getByRole('button', { name: '提交申请' }))

    fireEvent.click(await screen.findByRole('button', { name: '确认提交' }))
    await waitFor(() => expect(mockApplyExit).toHaveBeenCalledWith({
      merchantId: 1, exitType: 'voluntary', exitReason: '经营不善，主动退出', exitDescription: '结束经营',
    }))
    expect(toast.success).toHaveBeenCalledWith('退出申请提交成功')
    expect(screen.getByTestId('location').textContent).toBe('/merchant/exit/status')
  })
})

describe('服务类目编辑表单迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetServiceCategoryTree.mockResolvedValue([
      { id: 2, name: '宠物美容', code: 'BEAUTY', level: 1, hasChildren: false },
    ])
    mockGetServiceCategoryDetail.mockResolvedValue({
      id: 5, name: '洗护', code: 'BATH', icon: 'Bath', parentId: 2, level: 2, sort: 3,
    })
    mockCreateServiceCategory.mockResolvedValue({})
    mockUpdateServiceCategory.mockResolvedValue({})
  })

  it('新增模式校验名称/编码规则并创建成功', async () => {
    renderForm(<ServiceCategoryEdit />, '/admin/service-categories/edit', '/admin/service-categories/edit')
    await waitFor(() => expect(mockGetServiceCategoryTree).toHaveBeenCalled())

    fireEvent.click(screen.getByRole('button', { name: /保存/ }))
    expect(screen.getByText('请输入类目名称')).toBeTruthy()
    expect(screen.getByText('请输入类目编码')).toBeTruthy()

    fireEvent.change(screen.getByLabelText('类目名称'), { target: { value: '宠物洗护' } })
    fireEvent.change(screen.getByLabelText('类目编码'), { target: { value: 'invalid code' } })
    fireEvent.click(screen.getByRole('button', { name: /保存/ }))
    expect(screen.getByText('编码只能包含大写字母、数字、下划线和短横线', { selector: 'p.text-red-500' })).toBeTruthy()

    fireEvent.change(screen.getByLabelText('类目编码'), { target: { value: 'PET_BATH' } })
    fireEvent.click(screen.getByRole('button', { name: /保存/ }))
    await waitFor(() => expect(mockCreateServiceCategory).toHaveBeenCalledWith(
      expect.objectContaining({ name: '宠物洗护', code: 'PET_BATH', level: 1, sort: 0 })
    ))
    expect(screen.getByTestId('location').textContent).toBe('/admin/service-categories')
  })

  it('编辑模式回显详情并提交更新', async () => {
    renderForm(
      <ServiceCategoryEdit />,
      '/admin/service-categories/edit?id=5',
      '/admin/service-categories/edit'
    )
    await waitFor(() => expect(mockGetServiceCategoryDetail).toHaveBeenCalledWith(5))
    expect((screen.getByLabelText('类目名称') as HTMLInputElement).value).toBe('洗护')
    expect((screen.getByLabelText('类目编码') as HTMLInputElement).value).toBe('BATH')
    expect((screen.getByLabelText('类目层级') as HTMLInputElement).value).toBe('2')

    fireEvent.click(screen.getByRole('button', { name: /保存/ }))
    await waitFor(() => expect(mockUpdateServiceCategory).toHaveBeenCalledWith(
      5,
      expect.objectContaining({ id: 5, name: '洗护', code: 'BATH', level: 2, sort: 3 })
    ))
    expect(toast.success).toHaveBeenCalledWith('更新成功')
  })
})

describe('商家服务编辑表单迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetServiceById.mockResolvedValue({
      id: 7, name: '寄养套餐', description: '舒适寄养', price: 128, duration: 60,
      serviceType: 'boarding', maxCapacity: 20, availableCapacity: 8, requirements: '需疫苗证明',
    })
    mockAddService.mockResolvedValue({ id: 9 })
    mockUpdateService.mockResolvedValue({ id: 7 })
  })

  it('新增模式校验错误提示，按服务类型动态展示字段并提交', async () => {
    renderForm(<MerchantServiceEdit />, '/merchant/services/edit', '/merchant/services/edit')
    fireEvent.click(screen.getByRole('button', { name: '保存' }))
    expect(screen.getByText('请输入服务名称')).toBeTruthy()
    expect(screen.getByText('时长最少 1 分钟')).toBeTruthy()
    expect(toast.error).toHaveBeenCalledWith('请检查表单填写是否正确')

    fireEvent.change(screen.getByLabelText(/服务名称/), { target: { value: '宠物寄养' } })
    fireEvent.change(screen.getByLabelText(/时长/), { target: { value: '60' } })
    fireEvent.change(screen.getByLabelText(/价格/), { target: { value: '99' } })
    fireEvent.change(screen.getByLabelText(/服务类型/), { target: { value: 'boarding' } })

    expect(screen.getByLabelText('最大容量')).toBeTruthy()
    expect(screen.getByLabelText('可用容量')).toBeTruthy()
    expect(screen.getByLabelText('服务要求')).toBeTruthy()
    expect(screen.queryByLabelText('服务距离')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '保存' }))
    await waitFor(() => expect(mockAddService).toHaveBeenCalledWith(
      expect.objectContaining({ name: '宠物寄养', price: 99, duration: 60, serviceType: 'boarding' })
    ))
    expect(toast.success).toHaveBeenCalledWith('添加成功')
    expect(screen.getByTestId('location').textContent).toBe('/merchant/services')
  })

  it('编辑模式回显服务数据并调用更新接口', async () => {
    renderForm(<MerchantServiceEdit />, '/merchant/services/edit/7', '/merchant/services/edit/:id')
    await waitFor(() => expect(mockGetServiceById).toHaveBeenCalledWith(7))
    expect((screen.getByLabelText(/服务名称/) as HTMLInputElement).value).toBe('寄养套餐')
    expect((screen.getByLabelText('可用容量') as HTMLInputElement).value).toBe('8')
    expect((screen.getByLabelText('服务要求') as HTMLTextAreaElement).value).toBe('需疫苗证明')

    fireEvent.click(screen.getByRole('button', { name: '更新' }))
    await waitFor(() => expect(mockUpdateService).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ name: '寄养套餐', price: 128 })
    ))
    expect(toast.success).toHaveBeenCalledWith('更新成功')
  })
})

describe('服务模板动态表单迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetServiceTemplateDetail.mockResolvedValue({
      data: {
        name: '基础美容套餐', description: '洗护+修剪', category: 'grooming',
        serviceItems: [{ name: '洗澡', description: '全身洗护', price: 80, duration: 40, sort: 0 }],
      },
    })
    mockCreateServiceTemplate.mockResolvedValue({})
    mockUpdateServiceTemplate.mockResolvedValue({})
  })

  it('动态增删服务项并实时汇总数量/时长/总价，提交时校验服务项', async () => {
    renderForm(<ServiceTemplateEdit />, '/admin/service-templates/edit', '/admin/service-templates/edit')

    fireEvent.click(screen.getByRole('button', { name: '保存模板' }))
    expect(toast.warning).toHaveBeenCalledWith('请输入模板名称')

    fireEvent.change(screen.getByLabelText('模板名称'), { target: { value: '豪华套餐' } })
    fireEvent.keyDown(screen.getByLabelText('适用类目'), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '宠物美容' }))

    fireEvent.click(screen.getByRole('button', { name: '保存模板' }))
    expect(toast.warning).toHaveBeenCalledWith('第1个服务项的名称不能为空')

    fireEvent.change(screen.getByLabelText('服务名称 1'), { target: { value: '洗澡' } })
    fireEvent.change(screen.getByLabelText('价格 1'), { target: { value: '80' } })
    fireEvent.change(screen.getByLabelText('时长 1'), { target: { value: '40' } })
    fireEvent.click(screen.getByRole('button', { name: '添加服务项' }))

    expect(screen.getByLabelText('服务名称 2')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('服务名称 2'), { target: { value: '修剪' } })
    fireEvent.change(screen.getByLabelText('价格 2'), { target: { value: '60' } })
    fireEvent.change(screen.getByLabelText('时长 2'), { target: { value: '30' } })

    expect(screen.getByText('¥140.00')).toBeTruthy()
    expect(screen.getByText('70')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '保存模板' }))
    await waitFor(() => expect(mockCreateServiceTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: '豪华套餐',
        category: 'grooming',
        serviceItems: [
          expect.objectContaining({ name: '洗澡', sort: 0 }),
          expect.objectContaining({ name: '修剪', sort: 1 }),
        ],
      })
    ))
    expect(toast.success).toHaveBeenCalledWith('创建成功')
  })

  it('编辑模式回显模板详情并支持预览弹窗', async () => {
    renderForm(
      <ServiceTemplateEdit />,
      '/admin/service-templates/edit?id=3',
      '/admin/service-templates/edit'
    )
    await waitFor(() => expect(mockGetServiceTemplateDetail).toHaveBeenCalledWith('3'))
    expect((screen.getByLabelText('模板名称') as HTMLInputElement).value).toBe('基础美容套餐')
    expect((screen.getByLabelText('服务名称 1') as HTMLInputElement).value).toBe('洗澡')

    fireEvent.click(screen.getByRole('button', { name: '预览模板' }))
    expect(await screen.findByText('模板预览')).toBeTruthy()
    expect(screen.getByText('总时长：40分钟')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    fireEvent.click(screen.getByRole('button', { name: '保存模板' }))
    await waitFor(() => expect(mockUpdateServiceTemplate).toHaveBeenCalledWith(
      '3',
      expect.objectContaining({ name: '基础美容套餐' })
    ))
  })
})
