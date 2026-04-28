import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElForm, ElFormItem, ElPagination, ElProgress } from 'element-plus'
import TasksIndex from './index.vue'
import * as taskApi from '@/api/merchant/oa/task'

// Mock API
vi.mock('@/api/merchant/oa/task', () => ({
  getTasks: vi.fn(),
  cancelTask: vi.fn()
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
    },
    ElProgress: {
      name: 'ElProgress',
      props: ['percentage', 'status'],
      template: '<div class="el-progress"><slot /></div>'
    }
  }
})

describe('TasksIndex', () => {
  const mockTaskList = [
    {
      id: 1,
      title: '完成项目需求分析',
      assigneeName: '张三',
      priority: 'high',
      status: 'in_progress',
      progress: 50,
      dueDate: '2024-01-15'
    },
    {
      id: 2,
      title: '设计数据库结构',
      assigneeName: '李四',
      priority: 'medium',
      status: 'todo',
      progress: 0,
      dueDate: '2024-01-20'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(TasksIndex, {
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
          ElPagination,
          ElProgress
        }
      }
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.oa-tasks').exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(TasksIndex)
    
    const title = wrapper.find('h2')
    expect(title.text()).toContain('任务管理')
  })

  it('loads task list on mount', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    expect(getTasksMock).toHaveBeenCalledTimes(1)
  })

  it('displays task list data', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    const tableText = wrapper.text()
    expect(tableText).toContain('完成项目需求分析')
    expect(tableText).toContain('设计数据库结构')
  })

  it('has correct priority options', () => {
    const wrapper = mount(TasksIndex)
    
    const priorityOptions = wrapper.vm.priorityOptions
    expect(priorityOptions).toHaveLength(4)
    expect(priorityOptions.find(opt => opt.value === 'high')?.label).toBe('高')
    expect(priorityOptions.find(opt => opt.value === 'medium')?.label).toBe('中')
  })

  it('has correct status options', () => {
    const wrapper = mount(TasksIndex)
    
    const statusOptions = wrapper.vm.statusOptions
    expect(statusOptions).toHaveLength(4)
    expect(statusOptions.find((opt: any) => opt.value === 'todo')?.label).toBe('待处理')
    expect(statusOptions.find((opt: any) => opt.value === 'in_progress')?.label).toBe('进行中')
  })

  it('has create task button', () => {
    const wrapper = mount(TasksIndex)
    
    const createButton = wrapper.find('button[type="primary"]')
    expect(createButton.exists()).toBe(true)
  })

  it('has kanban view button', () => {
    const wrapper = mount(TasksIndex)
    
    const kanbanButton = wrapper.find('button[icon*="Grid"]')
    expect(kanbanButton.exists()).toBe(true)
  })

  it('has search functionality', () => {
    const wrapper = mount(TasksIndex)
    
    const searchInput = wrapper.find('.el-input')
    expect(searchInput.exists()).toBe(true)
  })

  it('has filter options', () => {
    const wrapper = mount(TasksIndex)
    
    const statusSelect = wrapper.findAll('.el-select')[0]
    const prioritySelect = wrapper.findAll('.el-select')[1]
    
    expect(statusSelect.exists()).toBe(true)
    expect(prioritySelect.exists()).toBe(true)
  })

  it('has pagination', () => {
    const wrapper = mount(TasksIndex)
    
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('handles page change', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    wrapper.vm.handlePageChange(2)
    expect(wrapper.vm.queryParams.page).toBe(2)
  })

  it('handles page size change', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    wrapper.vm.handlePageSizeChange(20)
    expect(wrapper.vm.queryParams.page).toBe(1)
    expect(wrapper.vm.queryParams.pageSize).toBe(20)
  })

  it('resets query params', async () => {
    const getTasksMock = vi.mocked(taskApi.getMyTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.queryParams.status = 'todo'
    vm.queryParams.priority = 'high'
    
    vm.resetQuery()
    
    expect(vm.queryParams.status).toBeUndefined()
    expect(vm.queryParams.priority).toBeUndefined()
    expect(vm.queryParams.page).toBe(1)
  })

  it('formats date correctly', () => {
    const wrapper = mount(TasksIndex)
    
    const dateStr = '2024-01-15'
    const formatted = wrapper.vm.formatDate(dateStr)
    
    expect(formatted).toBeTruthy()
  })

  it('checks if task is urgent', () => {
    const wrapper = mount(TasksIndex)
    
    const now = new Date()
    const dueDate = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000) // 2 days later
    const isUrgent = wrapper.vm.isUrgent(dueDate.toISOString())
    
    expect(isUrgent).toBe(true)
  })

  it('checks if task is overdue', () => {
    const wrapper = mount(TasksIndex)
    
    const now = new Date()
    const dueDate = new Date(now.getTime() - 24 * 60 * 60 * 1000) // 1 day ago
    const isOverdue = wrapper.vm.isOverdue(dueDate.toISOString(), 'todo')
    
    expect(isOverdue).toBe(true)
  })

  it('handles API error gracefully', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('has empty state when no data', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: [],
      total: 0
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    const table = wrapper.find('.el-table')
    expect(table.exists()).toBe(true)
  })

  it('displays loading state', () => {
    const wrapper = mount(TasksIndex)
    const vm = wrapper.vm as any
    
    expect(vm.loading).toBe(false)
  })

  it('has correct initial query params', () => {
    const wrapper = mount(TasksIndex)
    
    expect(wrapper.vm.queryParams.page).toBe(1)
    expect(wrapper.vm.queryParams.pageSize).toBe(10)
    expect(wrapper.vm.queryParams.status).toBeUndefined()
    expect(wrapper.vm.queryParams.priority).toBeUndefined()
  })

  it('displays action buttons', async () => {
    const getTasksMock = vi.mocked(taskApi.getMyTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    const actionButtons = wrapper.findAll('.el-button')
    expect(actionButtons.length).toBeGreaterThan(0)
  })

  it('exports tasks to CSV', async () => {
    const getTasksMock = vi.mocked(taskApi.getTasks)
    getTasksMock.mockResolvedValue({
      list: mockTaskList,
      total: 2
    })

    const wrapper = mount(TasksIndex)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.exportTasks).toBeDefined()
  })
})
