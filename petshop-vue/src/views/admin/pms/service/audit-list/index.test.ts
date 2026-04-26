import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import ServiceAuditList from './index.vue'
import * as serviceControlApi from '@/api/pms/service-control'
import { ElMessage } from 'element-plus'

// Mock API
vi.mock('@/api/pms/service-control', () => ({
  getServiceAudits: vi.fn(),
  getServiceAuditDetail: vi.fn(),
  auditService: vi.fn(),
  batchAuditServices: vi.fn()
}))

// Mock Element Plus
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    },
    ElMessageBox: {
      confirm: vi.fn().mockResolvedValue('confirm')
    }
  }
})

// Mock composables
vi.mock('@/composables/usePagination', () => ({
  usePagination: vi.fn(() => ({
    page: 1,
    pageSize: 10,
    total: 0,
    setPage: vi.fn(),
    setPageSize: vi.fn(),
    setTotal: vi.fn()
  }))
}))

describe('ServiceAuditList', () => {
  const mockServiceAudits = [
    {
      id: 1,
      serviceName: '宠物洗澡',
      merchantName: '宠物店 A',
      auditType: 'create',
      status: 'pending',
      submitTime: '2024-01-01 10:00:00',
      merchantId: 1
    },
    {
      id: 2,
      serviceName: '宠物美容',
      merchantName: '宠物店 B',
      auditType: 'update',
      status: 'pending',
      submitTime: '2024-01-01 11:00:00',
      merchantId: 2
    },
    {
      id: 3,
      serviceName: '宠物医疗',
      merchantName: '宠物医院 C',
      auditType: 'create',
      status: 'approved',
      submitTime: '2024-01-01 09:00:00',
      merchantId: 3
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(ServiceAuditList)
    expect(wrapper.exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(ServiceAuditList)
    expect(wrapper.text()).toContain('服务审核')
  })

  it('loads service audits on mount', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    expect(getServiceAuditsMock).toHaveBeenCalledTimes(1)
  })

  it('displays service audit list', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    expect(wrapper.text()).toContain('宠物洗澡')
    expect(wrapper.text()).toContain('宠物店 A')
  })

  it('filters by status', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    // 设置状态筛选
    const statusFilter = wrapper.vm.statusFilter
    wrapper.vm.statusFilter = 'pending'
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(2)
  })

  it('filters by audit type', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    wrapper.vm.auditTypeFilter = 'create'
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(2)
  })

  it('searches by keyword', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    wrapper.vm.searchQuery = '宠物店 A'
    wrapper.vm.handleSearch()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('handles selection change', async () => {
    const wrapper = mount(ServiceAuditList)
    
    const selectedAudits = [mockServiceAudits[0]]
    wrapper.vm.handleSelectionChange(selectedAudits)
    
    expect(wrapper.vm.selectedAudits).toEqual(selectedAudits)
  })

  it('opens detail dialog', async () => {
    const getServiceAuditDetailMock = vi.mocked(serviceControlApi.getServiceAuditDetail)
    getServiceAuditDetailMock.mockResolvedValue({
      code: 200,
      data: mockServiceAudits[0]
    })

    const wrapper = mount(ServiceAuditList)
    await wrapper.vm.handleViewDetail(mockServiceAudits[0])
    await flushPromises()

    expect(getServiceAuditDetailMock).toHaveBeenCalledWith(1)
    expect(wrapper.vm.dialogVisible).toBe(true)
    expect(wrapper.vm.currentAudit).toEqual(mockServiceAudits[0])
  })

  it('shows error when getting detail fails', async () => {
    const getServiceAuditDetailMock = vi.mocked(serviceControlApi.getServiceAuditDetail)
    getServiceAuditDetailMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(ServiceAuditList)
    await wrapper.vm.handleViewDetail(mockServiceAudits[0])
    await flushPromises()

    expect(ElMessage.error).toHaveBeenCalledWith('获取审核详情失败')
  })

  it('opens audit dialog', async () => {
    const wrapper = mount(ServiceAuditList)
    
    wrapper.vm.handleAudit(mockServiceAudits[0])
    await nextTick()

    expect(wrapper.vm.dialogVisible).toBe(true)
    expect(wrapper.vm.currentAudit).toEqual(mockServiceAudits[0])
    expect(wrapper.vm.auditForm.status).toBe('approved')
  })

  it('submits audit successfully', async () => {
    const auditServiceMock = vi.mocked(serviceControlApi.auditService)
    auditServiceMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ServiceAuditList)
    wrapper.vm.currentAudit = mockServiceAudits[0]
    wrapper.vm.auditForm = {
      status: 'approved',
      reason: ''
    }

    await wrapper.vm.submitAudit()
    await flushPromises()

    expect(auditServiceMock).toHaveBeenCalledWith(1, { status: 'approved', reason: '' })
    expect(ElMessage.success).toHaveBeenCalledWith('审核成功')
    expect(wrapper.vm.dialogVisible).toBe(false)
  })

  it('validates rejection reason', async () => {
    const wrapper = mount(ServiceAuditList)
    wrapper.vm.currentAudit = mockServiceAudits[0]
    wrapper.vm.auditForm = {
      status: 'rejected',
      reason: ''
    }

    await wrapper.vm.submitAudit()
    await nextTick()

    expect(ElMessage.warning).toHaveBeenCalledWith('请填写拒绝原因')
  })

  it('handles batch audit', async () => {
    const batchAuditServicesMock = vi.mocked(serviceControlApi.batchAuditServices)
    batchAuditServicesMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ServiceAuditList)
    wrapper.vm.selectedAudits = [mockServiceAudits[0], mockServiceAudits[1]]

    await wrapper.vm.handleBatchAudit('approved')
    await flushPromises()

    expect(batchAuditServicesMock).toHaveBeenCalled()
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('shows warning when no selection for batch audit', async () => {
    const wrapper = mount(ServiceAuditList)
    wrapper.vm.selectedAudits = []

    await wrapper.vm.handleBatchAudit('approved')
    await nextTick()

    expect(ElMessage.warning).toHaveBeenCalledWith('请先选择要审核的记录')
  })

  it('handles reset', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockServiceAudits,
        total: 3
      }
    })

    const wrapper = mount(ServiceAuditList)
    wrapper.vm.searchQuery = 'test'
    wrapper.vm.statusFilter = 'pending'
    wrapper.vm.auditTypeFilter = 'create'

    wrapper.vm.handleReset()
    await flushPromises()

    expect(wrapper.vm.searchQuery).toBe('')
    expect(wrapper.vm.statusFilter).toBe('')
    expect(wrapper.vm.auditTypeFilter).toBe('')
  })

  it('displays pagination', async () => {
    const wrapper = mount(ServiceAuditList)
    
    // 检查是否有分页组件
    expect(wrapper.vm.page).toBeDefined()
    expect(wrapper.vm.pageSize).toBeDefined()
  })

  it('handles empty data state', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockResolvedValue({
      code: 200,
      data: {
        list: [],
        total: 0
      }
    })

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(0)
  })

  it('handles API error gracefully', async () => {
    const getServiceAuditsMock = vi.mocked(serviceControlApi.getServiceAudits)
    getServiceAuditsMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(ServiceAuditList)
    await flushPromises()
    await nextTick()

    // 组件应该不会崩溃
    expect(wrapper.exists()).toBe(true)
  })
})
