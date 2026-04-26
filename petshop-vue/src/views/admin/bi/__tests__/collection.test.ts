import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Collection from '../../src/views/admin/bi/collection/index.vue'
import { createTestingPinia } from '@pinia/testing'

// Mock API calls
vi.mock('@/api/bi/collection', () => ({
  getCollectionTasks: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { id: 1, taskName: '测试任务', taskType: 'user', status: 'pending' }
      ],
      total: 1
    }
  })),
  getCollectionLogs: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { id: 1, taskName: '测试任务', status: 'success', recordsCount: 100 }
      ],
      total: 1
    }
  })),
  createCollectionTask: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, taskName: '新任务' }
  })),
  updateCollectionTask: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, taskName: '更新后的任务' }
  })),
  deleteCollectionTask: vi.fn(() => Promise.resolve({
    code: 200
  })),
  startCollectionTask: vi.fn(() => Promise.resolve({
    code: 200
  })),
  stopCollectionTask: vi.fn(() => Promise.resolve({
    code: 200
  })),
  manualTriggerCollection: vi.fn(() => Promise.resolve({
    code: 200
  }))
}))

describe('Collection', () => {
  let wrapper: any

  beforeEach(async () => {
    wrapper = mount(Collection, {
      global: {
        plugins: [createTestingPinia()],
        stubs: {
          'el-card': true,
          'el-table': true,
          'el-table-column': true,
          'el-pagination': true,
          'el-button': true,
          'el-form': true,
          'el-form-item': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-dialog': true,
          'el-tag': true
        }
      }
    })

    await flushPromises()
  })

  it('渲染成功', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('显示采集任务表格', () => {
    const table = wrapper.find('.collection-table')
    expect(table.exists()).toBe(true)
  })

  it('显示采集日志表格', () => {
    const logsTable = wrapper.find('.collection-logs-table')
    expect(logsTable.exists()).toBe(true)
  })

  it('显示搜索表单', () => {
    const searchForm = wrapper.find('.search-form')
    expect(searchForm.exists()).toBe(true)
  })

  it('显示任务名称搜索框', () => {
    const taskNameInput = wrapper.find('.task-name-input')
    expect(taskNameInput.exists()).toBe(true)
  })

  it('显示任务类型筛选器', () => {
    const taskTypeSelect = wrapper.find('.task-type-select')
    expect(taskTypeSelect.exists()).toBe(true)
  })

  it('显示状态筛选器', () => {
    const statusSelect = wrapper.find('.status-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('显示分页组件', () => {
    const pagination = wrapper.find('.pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('显示添加任务按钮', () => {
    const addButton = wrapper.find('.add-task-button')
    expect(addButton.exists()).toBe(true)
  })

  it('显示手动触发按钮', () => {
    const triggerButton = wrapper.find('.trigger-button')
    expect(triggerButton.exists()).toBe(true)
  })

  it('显示刷新按钮', () => {
    const refreshButton = wrapper.find('.refresh-button')
    expect(refreshButton.exists()).toBe(true)
  })

  it('显示导出按钮', () => {
    const exportButton = wrapper.find('.export-button')
    expect(exportButton.exists()).toBe(true)
  })

  it('显示新建任务对话框', async () => {
    const dialog = wrapper.find('.create-task-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示编辑任务对话框', async () => {
    const dialog = wrapper.find('.edit-task-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示任务详情', () => {
    expect(wrapper.text()).toContain('测试任务')
  })

  it('显示任务类型', () => {
    expect(wrapper.text()).toContain('user')
  })

  it('显示任务状态', () => {
    expect(wrapper.text()).toContain('pending')
  })

  it('操作按钮存在 - 编辑', () => {
    const editButton = wrapper.find('.edit-button')
    expect(editButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 删除', () => {
    const deleteButton = wrapper.find('.delete-button')
    expect(deleteButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 启动', () => {
    const startButton = wrapper.find('.start-button')
    expect(startButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 停止', () => {
    const stopButton = wrapper.find('.stop-button')
    expect(stopButton.exists()).toBe(true)
  })

  it('方法 - 加载任务列表', async () => {
    expect(wrapper.vm.loadTasks).toBeDefined()
    await wrapper.vm.loadTasks()
  })

  it('方法 - 加载日志列表', async () => {
    expect(wrapper.vm.loadLogs).toBeDefined()
    await wrapper.vm.loadLogs()
  })

  it('方法 - 搜索任务', async () => {
    expect(wrapper.vm.handleSearch).toBeDefined()
    wrapper.vm.handleSearch()
  })

  it('方法 - 重置搜索', async () => {
    expect(wrapper.vm.handleReset).toBeDefined()
    wrapper.vm.handleReset()
  })

  it('方法 - 分页变化处理', async () => {
    expect(wrapper.vm.handleSizeChange).toBeDefined()
    expect(wrapper.vm.handleCurrentChange).toBeDefined()
  })

  it('方法 - 打开新建对话框', async () => {
    expect(wrapper.vm.handleAdd).toBeDefined()
    wrapper.vm.handleAdd()
  })

  it('方法 - 打开编辑对话框', async () => {
    expect(wrapper.vm.handleEdit).toBeDefined()
    wrapper.vm.handleEdit({ id: 1 })
  })

  it('方法 - 删除任务', async () => {
    expect(wrapper.vm.handleDelete).toBeDefined()
    await wrapper.vm.handleDelete({ id: 1 })
  })

  it('方法 - 启动任务', async () => {
    expect(wrapper.vm.handleStart).toBeDefined()
    await wrapper.vm.handleStart({ id: 1 })
  })

  it('方法 - 停止任务', async () => {
    expect(wrapper.vm.handleStop).toBeDefined()
    await wrapper.vm.handleStop({ id: 1 })
  })

  it('方法 - 手动触发采集', async () => {
    expect(wrapper.vm.handleManualTrigger).toBeDefined()
    await wrapper.vm.handleManualTrigger('user')
  })

  it('方法 - 提交表单', async () => {
    expect(wrapper.vm.submitForm).toBeDefined()
  })

  it('方法 - 关闭对话框', async () => {
    expect(wrapper.vm.closeDialog).toBeDefined()
    wrapper.vm.closeDialog()
  })

  it('方法 - 导出任务列表', async () => {
    expect(wrapper.vm.handleExport).toBeDefined()
  })

  it('表单验证 - 任务名称必填', async () => {
    expect(wrapper.vm.taskFormRules).toBeDefined()
    expect(wrapper.vm.taskFormRules.taskName).toBeDefined()
  })

  it('表单验证 - 任务类型必填', async () => {
    expect(wrapper.vm.taskFormRules.taskType).toBeDefined()
  })

  it('响应式数据 - loading', () => {
    expect(typeof wrapper.vm.loading).toBe('boolean')
  })

  it('响应式数据 - taskList', () => {
    expect(Array.isArray(wrapper.vm.taskList)).toBe(true)
  })

  it('响应式数据 - logList', () => {
    expect(Array.isArray(wrapper.vm.logList)).toBe(true)
  })

  it('响应式数据 - pagination', () => {
    expect(typeof wrapper.vm.pagination).toBe('object')
  })

  it('响应式数据 - searchForm', () => {
    expect(typeof wrapper.vm.searchForm).toBe('object')
  })

  it('响应式数据 - taskForm', () => {
    expect(typeof wrapper.vm.taskForm).toBe('object')
  })

  it('响应式数据 - dialogVisible', () => {
    expect(typeof wrapper.vm.dialogVisible).toBe('boolean')
  })

  it('响应式数据 - dialogTitle', () => {
    expect(typeof wrapper.vm.dialogTitle).toBe('string')
  })

  it('计算属性 - 任务类型选项', () => {
    expect(wrapper.vm.taskTypeOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.taskTypeOptions)).toBe(true)
  })

  it('计算属性 - 状态选项', () => {
    expect(wrapper.vm.statusOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.statusOptions)).toBe(true)
  })

  it('样式类名正确', () => {
    expect(wrapper.classes()).toContain('bi-collection')
  })

  it('显示采集统计信息', () => {
    const statsSection = wrapper.find('.collection-stats')
    expect(statsSection.exists()).toBe(true)
  })

  it('显示最近采集时间', () => {
    expect(wrapper.text()).toContain('最近采集')
  })

  it('显示采集成功率', () => {
    expect(wrapper.text()).toContain('成功率')
  })
})
