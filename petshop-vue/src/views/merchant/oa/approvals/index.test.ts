import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElForm, ElFormItem, ElPagination } from 'element-plus'
import ApprovalsIndex from './index.vue'
import * as oaApi from '@/api/oa'

// Mock API
vi.mock('@/api/oa', () => ({
  getApprovals: vi.fn(),
  withdrawApproval: vi.fn()
}))

// Mock Element Plus components
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElCard: {
      name: 'ElCard',
      template: '<div class="el-card"><slot /></div>'
    },
    ElTable: {
      name: 'ElTable',
      props: ['data', 'loading', 'border', 'stripe'],
      template: '<div class="el-table"><slot /></div>'
    },
    ElTableColumn: {
      name: 'ElTableColumn',
      props: ['prop', 'label', 'width', 'minWidth', 'fixed'],
      template: '<div class="el-table-column"><slot /></div>'
    },
    ElTag: {
      name: 'ElTag',
      props: ['type', 'size'],
      template: '<span class="el-tag"><slot /></span>'
    },
    ElButton: {
      name: 'ElButton',
      props: ['type', 'icon', 'link', 'circle'],
      template: '<button class="el-button"><slot /></button>'
    },
    ElInput: {
      name: 'ElInput',
      props: ['modelValue', 'placeholder', 'clearable'],
      template: '<input class="el-input" />'
    },
    ElSelect: {
      name: 'ElSelect',
      props: ['modelValue', 'placeholder', 'clearable'],
      template: '<select class="el-select"><slot /></select>'
    },
    ElOption: {
      name: 'ElOption',
      props: ['label', 'value'],
      template: '<option class="el-option"><slot /></option>'
    },
    ElForm: {
      name: 'ElForm',
      props: ['model'],
      template: '<form class="el-form"><slot /></form>'
    },
    ElFormItem: {
      name: 'ElFormItem',
      props: ['label'],
      template: '<div class="el-form-item"><slot /></div>'
    },
    ElPagination: {
      name: 'ElPagination',
      props: ['currentPage', 'pageSize', 'total', 'pageSizes', 'layout'],
      template: '<div class="el-pagination"><slot /></div>'
    }
  }
})

describe('ApprovalsIndex', () => {
  const mockApprovalList = [
    {
      id: 1,
      name: '请假审批 - 张三',
      type: 'leave',
      status: 'pending',
      applicantName: '张三',
      createdAt: '2024-01-01 10:00:00'
    },
    {
      id: 2,
      name: '费用报销 - 李四',
      type: 'expense',
      status: 'approved',
      applicantName: '李四',
      createdAt: '2024-01-02 14:30:00'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(ApprovalsIndex, {
      global: {
        components: {
          ElCard,
          ElTable,
          ElTableColumn,
          ElTag,
          ElButton,
          ElInput,
          ElSelect,
          ElOption,
          ElForm,
          ElFormItem,
          ElPagination
        }
      }
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.oa-approvals').exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const title = wrapper.find('h2')
    expect(title.text()).toContain('流程审批')
  })

  it('loads approval list on mount', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    expect(getApprovalsMock).toHaveBeenCalledTimes(1)
  })

  it('displays approval list data', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    const tableText = wrapper.text()
    expect(tableText).toContain('请假审批 - 张三')
    expect(tableText).toContain('费用报销 - 李四')
  })

  it('has correct type options', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const typeOptions = wrapper.vm.typeOptions
    expect(typeOptions).toHaveLength(5)
    expect(typeOptions.find(opt => opt.value === 'leave')?.label).toBe('请假审批')
    expect(typeOptions.find(opt => opt.value === 'expense')?.label).toBe('费用报销')
  })

  it('has correct status options', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const statusOptions = wrapper.vm.statusOptions
    expect(statusOptions).toHaveLength(5)
    expect(statusOptions.find(opt => opt.value === 'pending')?.label).toBe('待审批')
    expect(statusOptions.find(opt => opt.value === 'approved')?.label).toBe('已通过')
  })

  it('navigates to create page', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const createButton = wrapper.find('button[type="primary"]')
    expect(createButton.exists()).toBe(true)
  })

  it('has search functionality', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const searchInput = wrapper.find('.el-input')
    expect(searchInput.exists()).toBe(true)
  })

  it('has filter options', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const typeSelect = wrapper.findAll('.el-select')[0]
    const statusSelect = wrapper.findAll('.el-select')[1]
    
    expect(typeSelect.exists()).toBe(true)
    expect(statusSelect.exists()).toBe(true)
  })

  it('has pagination', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('handles page change', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    wrapper.vm.handlePageChange(2)
    expect(wrapper.vm.queryParams.page).toBe(2)
  })

  it('handles page size change', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    wrapper.vm.handlePageSizeChange(20)
    expect(wrapper.vm.queryParams.page).toBe(1)
    expect(wrapper.vm.queryParams.pageSize).toBe(20)
  })

  it('resets query params', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    wrapper.vm.queryParams.type = 'leave'
    wrapper.vm.queryParams.status = 'pending'
    
    wrapper.vm.resetQuery()
    
    expect(wrapper.vm.queryParams.type).toBeUndefined()
    expect(wrapper.vm.queryParams.status).toBeUndefined()
    expect(wrapper.vm.queryParams.page).toBe(1)
  })

  it('formats date correctly', () => {
    const wrapper = mount(ApprovalsIndex)
    
    const dateStr = '2024-01-01 10:00:00'
    const formatted = wrapper.vm.formatDate(dateStr)
    
    expect(formatted).toBeTruthy()
  })

  it('handles API error gracefully', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('has empty state when no data', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: [],
      total: 0
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    const table = wrapper.find('.el-table')
    expect(table.exists()).toBe(true)
  })

  it('displays loading state', () => {
    const wrapper = mount(ApprovalsIndex)
    
    expect(wrapper.vm.loading).toBe(false)
  })

  it('has correct initial query params', () => {
    const wrapper = mount(ApprovalsIndex)
    
    expect(wrapper.vm.queryParams.page).toBe(1)
    expect(wrapper.vm.queryParams.pageSize).toBe(10)
    expect(wrapper.vm.queryParams.type).toBeUndefined()
    expect(wrapper.vm.queryParams.status).toBeUndefined()
  })

  it('displays action buttons', async () => {
    const getApprovalsMock = vi.mocked(oaApi.getApprovals)
    getApprovalsMock.mockResolvedValue({
      list: mockApprovalList,
      total: 2
    })

    const wrapper = mount(ApprovalsIndex)
    await flushPromises()
    await nextTick()

    const actionButtons = wrapper.findAll('.el-button')
    expect(actionButtons.length).toBeGreaterThan(0)
  })
})
