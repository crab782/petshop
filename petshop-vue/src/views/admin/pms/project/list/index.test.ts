import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import ProjectList from './index.vue'
import * as projectApi from '@/api/pms/project'
import { ElMessage, ElMessageBox } from 'element-plus'

// Mock API
vi.mock('@/api/pms/project', () => ({
  getProjectList: vi.fn(),
  getProjectDetail: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
  updateProjectStatus: vi.fn()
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

describe('ProjectList', () => {
  const mockProjects = [
    {
      id: 1,
      projectName: '春节促销活动',
      projectType: 'promotion',
      description: '春节期间促销活动',
      startDate: '2024-02-01',
      endDate: '2024-02-15',
      budget: 50000,
      status: 'ongoing',
      managerId: 1,
      managerName: '张三'
    },
    {
      id: 2,
      projectName: '新店开业活动',
      projectType: 'activity',
      description: '新店开业庆典活动',
      startDate: '2024-03-01',
      endDate: '2024-03-07',
      budget: 30000,
      status: 'planning',
      managerId: 2,
      managerName: '李四'
    },
    {
      id: 3,
      projectName: '合作伙伴计划',
      projectType: 'cooperation',
      description: '与宠物医院合作',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      budget: 100000,
      status: 'completed',
      managerId: 3,
      managerName: '王五'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(ProjectList)
    expect(wrapper.exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(ProjectList)
    expect(wrapper.text()).toContain('运营项目')
  })

  it('loads project list on mount', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    expect(getProjectListMock).toHaveBeenCalledTimes(1)
  })

  it('displays project list', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    expect(wrapper.text()).toContain('春节促销活动')
    expect(wrapper.text()).toContain('新店开业活动')
  })

  it('filters by project type', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    wrapper.vm.projectTypeFilter = 'promotion'
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('filters by status', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    wrapper.vm.statusFilter = 'ongoing'
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('searches by keyword', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    wrapper.vm.searchQuery = '春节'
    wrapper.vm.handleSearch()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('opens create project dialog', async () => {
    const wrapper = mount(ProjectList)
    
    wrapper.vm.handleCreate()
    await nextTick()

    expect(wrapper.vm.dialogVisible).toBe(true)
    expect(wrapper.vm.isEdit).toBe(false)
  })

  it('opens edit project dialog', async () => {
    const getProjectDetailMock = vi.mocked(projectApi.getProjectDetail)
    getProjectDetailMock.mockResolvedValue({
      code: 200,
      data: mockProjects[0]
    })

    const wrapper = mount(ProjectList)
    await wrapper.vm.handleEdit(mockProjects[0])
    await flushPromises()

    expect(getProjectDetailMock).toHaveBeenCalledWith(1)
    expect(wrapper.vm.dialogVisible).toBe(true)
    expect(wrapper.vm.isEdit).toBe(true)
  })

  it('creates project successfully', async () => {
    const createProjectMock = vi.mocked(projectApi.createProject)
    createProjectMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ProjectList)
    wrapper.vm.dialogVisible = true
    wrapper.vm.isEdit = false
    wrapper.vm.projectForm = {
      projectName: '新项目',
      projectType: 'promotion',
      description: '项目描述',
      startDate: '2024-04-01',
      endDate: '2024-04-30',
      budget: 20000,
      managerId: 1
    }

    await wrapper.vm.submitForm()
    await flushPromises()

    expect(createProjectMock).toHaveBeenCalled()
    expect(ElMessage.success).toHaveBeenCalledWith('创建成功')
  })

  it('updates project successfully', async () => {
    const updateProjectMock = vi.mocked(projectApi.updateProject)
    updateProjectMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ProjectList)
    wrapper.vm.dialogVisible = true
    wrapper.vm.isEdit = true
    wrapper.vm.currentProject = mockProjects[0]
    wrapper.vm.projectForm = {
      projectName: '更新后的项目',
      projectType: 'promotion',
      description: '更新后的描述',
      startDate: '2024-02-01',
      endDate: '2024-02-15',
      budget: 60000,
      managerId: 1
    }

    await wrapper.vm.submitForm()
    await flushPromises()

    expect(updateProjectMock).toHaveBeenCalledWith(1, wrapper.vm.projectForm)
    expect(ElMessage.success).toHaveBeenCalledWith('更新成功')
  })

  it('validates form before submit', async () => {
    const wrapper = mount(ProjectList)
    wrapper.vm.dialogVisible = true
    wrapper.vm.projectForm = {
      projectName: '',
      projectType: '',
      description: '',
      startDate: null,
      endDate: null,
      budget: null,
      managerId: null
    }

    await wrapper.vm.submitForm()
    await nextTick()

    // 表单验证应该失败
    expect(wrapper.vm.formRef?.validate).toHaveBeenCalled()
  })

  it('deletes project successfully', async () => {
    const deleteProjectMock = vi.mocked(projectApi.deleteProject)
    deleteProjectMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ProjectList)
    await wrapper.vm.handleDelete(mockProjects[1])
    await flushPromises()

    expect(ElMessageBox.confirm).toHaveBeenCalled()
    expect(deleteProjectMock).toHaveBeenCalledWith(2)
    expect(ElMessage.success).toHaveBeenCalledWith('删除成功')
  })

  it('updates project status', async () => {
    const updateProjectStatusMock = vi.mocked(projectApi.updateProjectStatus)
    updateProjectStatusMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ProjectList)
    await wrapper.vm.handleStatusChange(mockProjects[0], 'completed')
    await flushPromises()

    expect(updateProjectStatusMock).toHaveBeenCalledWith(1, 'completed')
    expect(ElMessage.success).toHaveBeenCalledWith('状态更新成功')
  })

  it('handles batch delete', async () => {
    const deleteProjectMock = vi.mocked(projectApi.deleteProject)
    deleteProjectMock.mockResolvedValue({ code: 200 })

    const wrapper = mount(ProjectList)
    wrapper.vm.selectedProjects = [mockProjects[0], mockProjects[1]]

    await wrapper.vm.handleBatchDelete()
    await flushPromises()

    expect(ElMessageBox.confirm).toHaveBeenCalled()
    expect(deleteProjectMock).toHaveBeenCalled()
  })

  it('shows warning when no selection for batch delete', async () => {
    const wrapper = mount(ProjectList)
    wrapper.vm.selectedProjects = []

    await wrapper.vm.handleBatchDelete()
    await nextTick()

    expect(ElMessage.warning).toHaveBeenCalledWith('请先选择要删除的项目')
  })

  it('handles selection change', async () => {
    const wrapper = mount(ProjectList)
    
    wrapper.vm.handleSelectionChange([mockProjects[0]])
    
    expect(wrapper.vm.selectedProjects).toHaveLength(1)
  })

  it('handles reset', async () => {
    const wrapper = mount(ProjectList)
    wrapper.vm.searchQuery = 'test'
    wrapper.vm.projectTypeFilter = 'promotion'
    wrapper.vm.statusFilter = 'ongoing'

    wrapper.vm.handleReset()
    await nextTick()

    expect(wrapper.vm.searchQuery).toBe('')
    expect(wrapper.vm.projectTypeFilter).toBe('')
    expect(wrapper.vm.statusFilter).toBe('')
  })

  it('handles empty data state', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: [],
        total: 0
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(0)
  })

  it('handles API error gracefully', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('displays project status tags correctly', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    // 检查状态标签
    expect(wrapper.text()).toContain('ongoing')
    expect(wrapper.text()).toContain('planning')
    expect(wrapper.text()).toContain('completed')
  })

  it('displays project type tags correctly', async () => {
    const getProjectListMock = vi.mocked(projectApi.getProjectList)
    getProjectListMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockProjects,
        total: 3
      }
    })

    const wrapper = mount(ProjectList)
    await flushPromises()
    await nextTick()

    // 检查项目类型标签
    expect(wrapper.text()).toContain('promotion')
    expect(wrapper.text()).toContain('activity')
    expect(wrapper.text()).toContain('cooperation')
  })
})
