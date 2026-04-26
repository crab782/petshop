import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Alerts from '../../src/views/admin/bi/alerts/index.vue'
import { createTestingPinia } from '@pinia/testing'

// Mock API calls
vi.mock('@/api/bi/alerts', () => ({
  getAlertRules: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          ruleName: '销售额告警', 
          metricCode: 'sales', 
          alertLevel: 'HIGH',
          isEnabled: true
        }
      ],
      total: 1
    }
  })),
  getAlertLogs: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          ruleName: '销售额告警', 
          alertLevel: 'HIGH',
          isHandled: false,
          alertContent: '销售额超过阈值'
        }
      ],
      total: 1
    }
  })),
  createAlertRule: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, ruleName: '新告警规则' }
  })),
  updateAlertRule: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, ruleName: '更新后的规则' }
  })),
  deleteAlertRule: vi.fn(() => Promise.resolve({
    code: 200
  })),
  handleAlert: vi.fn(() => Promise.resolve({
    code: 200
  })),
  testAlertRule: vi.fn(() => Promise.resolve({
    code: 200
  }))
}))

describe('Alerts', () => {
  let wrapper: any

  beforeEach(async () => {
    wrapper = mount(Alerts, {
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
          'el-input-number': true,
          'el-select': true,
          'el-option': true,
          'el-dialog': true,
          'el-tag': true,
          'el-switch': true,
          'el-tabs': true,
          'el-tab-pane': true
        }
      }
    })

    await flushPromises()
  })

  it('渲染成功', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('显示告警规则标签页', () => {
    const tabs = wrapper.find('.alerts-tabs')
    expect(tabs.exists()).toBe(true)
  })

  it('显示告警日志标签页', () => {
    expect(wrapper.text()).toContain('告警日志')
  })

  it('显示告警规则表格', () => {
    const table = wrapper.find('.alert-rules-table')
    expect(table.exists()).toBe(true)
  })

  it('显示告警日志表格', () => {
    const logsTable = wrapper.find('.alert-logs-table')
    expect(logsTable.exists()).toBe(true)
  })

  it('显示搜索表单', () => {
    const searchForm = wrapper.find('.search-form')
    expect(searchForm.exists()).toBe(true)
  })

  it('显示规则名称搜索框', () => {
    const ruleNameInput = wrapper.find('.rule-name-input')
    expect(ruleNameInput.exists()).toBe(true)
  })

  it('显示告警级别筛选器', () => {
    const alertLevelSelect = wrapper.find('.alert-level-select')
    expect(alertLevelSelect.exists()).toBe(true)
  })

  it('显示启用状态筛选器', () => {
    const enabledSelect = wrapper.find('.enabled-select')
    expect(enabledSelect.exists()).toBe(true)
  })

  it('显示分页组件', () => {
    const pagination = wrapper.find('.pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('显示新建告警规则按钮', () => {
    const addButton = wrapper.find('.add-rule-button')
    expect(addButton.exists()).toBe(true)
  })

  it('显示刷新按钮', () => {
    const refreshButton = wrapper.find('.refresh-button')
    expect(refreshButton.exists()).toBe(true)
  })

  it('显示批量操作按钮', () => {
    const batchButton = wrapper.find('.batch-button')
    expect(batchButton.exists()).toBe(true)
  })

  it('显示新建告警规则对话框', () => {
    const dialog = wrapper.find('.create-rule-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示编辑告警规则对话框', () => {
    const dialog = wrapper.find('.edit-rule-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示告警规则详情', () => {
    expect(wrapper.text()).toContain('销售额告警')
  })

  it('显示告警级别', () => {
    expect(wrapper.text()).toContain('HIGH')
  })

  it('显示启用状态', () => {
    expect(wrapper.text()).toContain('已启用')
  })

  it('操作按钮存在 - 编辑', () => {
    const editButton = wrapper.find('.edit-button')
    expect(editButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 删除', () => {
    const deleteButton = wrapper.find('.delete-button')
    expect(deleteButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 启用/禁用', () => {
    const toggleButton = wrapper.find('.toggle-button')
    expect(toggleButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 测试', () => {
    const testButton = wrapper.find('.test-button')
    expect(testButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 处理告警', () => {
    const handleButton = wrapper.find('.handle-button')
    expect(handleButton.exists()).toBe(true)
  })

  it('显示告警统计卡片', () => {
    const statsCards = wrapper.find('.stats-cards')
    expect(statsCards.exists()).toBe(true)
  })

  it('显示总告警数', () => {
    expect(wrapper.text()).toContain('总告警数')
  })

  it('显示未处理告警数', () => {
    expect(wrapper.text()).toContain('未处理')
  })

  it('显示已处理告警数', () => {
    expect(wrapper.text()).toContain('已处理')
  })

  it('显示告警级别分布', () => {
    expect(wrapper.text()).toContain('级别分布')
  })

  it('方法 - 加载告警规则列表', async () => {
    expect(wrapper.vm.loadAlertRules).toBeDefined()
    await wrapper.vm.loadAlertRules()
  })

  it('方法 - 加载告警日志列表', async () => {
    expect(wrapper.vm.loadAlertLogs).toBeDefined()
    await wrapper.vm.loadAlertLogs()
  })

  it('方法 - 搜索告警规则', async () => {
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

  it('方法 - 删除告警规则', async () => {
    expect(wrapper.vm.handleDelete).toBeDefined()
    await wrapper.vm.handleDelete({ id: 1 })
  })

  it('方法 - 启用告警规则', async () => {
    expect(wrapper.vm.handleEnable).toBeDefined()
    await wrapper.vm.handleEnable({ id: 1 })
  })

  it('方法 - 禁用告警规则', async () => {
    expect(wrapper.vm.handleDisable).toBeDefined()
    await wrapper.vm.handleDisable({ id: 1 })
  })

  it('方法 - 测试告警规则', async () => {
    expect(wrapper.vm.handleTest).toBeDefined()
    await wrapper.vm.handleTest({ id: 1 })
  })

  it('方法 - 处理告警', async () => {
    expect(wrapper.vm.handleHandleAlert).toBeDefined()
    await wrapper.vm.handleHandleAlert({ id: 1 })
  })

  it('方法 - 批量启用', async () => {
    expect(wrapper.vm.handleBatchEnable).toBeDefined()
    await wrapper.vm.handleBatchEnable([1, 2, 3])
  })

  it('方法 - 批量禁用', async () => {
    expect(wrapper.vm.handleBatchDisable).toBeDefined()
    await wrapper.vm.handleBatchDisable([1, 2, 3])
  })

  it('方法 - 批量删除', async () => {
    expect(wrapper.vm.handleBatchDelete).toBeDefined()
    await wrapper.vm.handleBatchDelete([1, 2, 3])
  })

  it('方法 - 提交表单', async () => {
    expect(wrapper.vm.submitForm).toBeDefined()
    await wrapper.vm.submitForm()
  })

  it('方法 - 关闭对话框', async () => {
    expect(wrapper.vm.closeDialog).toBeDefined()
    wrapper.vm.closeDialog()
  })

  it('方法 - 切换标签页', async () => {
    expect(wrapper.vm.handleTabChange).toBeDefined()
    wrapper.vm.handleTabChange('rules')
  })

  it('表单验证 - 规则名称必填', async () => {
    expect(wrapper.vm.ruleFormRules).toBeDefined()
    expect(wrapper.vm.ruleFormRules.ruleName).toBeDefined()
  })

  it('表单验证 - 指标编码必填', async () => {
    expect(wrapper.vm.ruleFormRules.metricCode).toBeDefined()
  })

  it('表单验证 - 告警级别必填', async () => {
    expect(wrapper.vm.ruleFormRules.alertLevel).toBeDefined()
  })

  it('表单验证 - 阈值必填', async () => {
    expect(wrapper.vm.ruleFormRules.threshold).toBeDefined()
  })

  it('响应式数据 - loading', () => {
    expect(typeof wrapper.vm.loading).toBe('boolean')
  })

  it('响应式数据 - activeTab', () => {
    expect(typeof wrapper.vm.activeTab).toBe('string')
  })

  it('响应式数据 - alertRules', () => {
    expect(Array.isArray(wrapper.vm.alertRules)).toBe(true)
  })

  it('响应式数据 - alertLogs', () => {
    expect(Array.isArray(wrapper.vm.alertLogs)).toBe(true)
  })

  it('响应式数据 - pagination', () => {
    expect(typeof wrapper.vm.pagination).toBe('object')
  })

  it('响应式数据 - searchForm', () => {
    expect(typeof wrapper.vm.searchForm).toBe('object')
  })

  it('响应式数据 - ruleForm', () => {
    expect(typeof wrapper.vm.ruleForm).toBe('object')
  })

  it('响应式数据 - dialogVisible', () => {
    expect(typeof wrapper.vm.dialogVisible).toBe('boolean')
  })

  it('计算属性 - 告警级别选项', () => {
    expect(wrapper.vm.alertLevelOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.alertLevelOptions)).toBe(true)
  })

  it('计算属性 - 规则类型选项', () => {
    expect(wrapper.vm.ruleTypeOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.ruleTypeOptions)).toBe(true)
  })

  it('计算属性 - 指标选项', () => {
    expect(wrapper.vm.metricOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.metricOptions)).toBe(true)
  })

  it('样式类名正确', () => {
    expect(wrapper.classes()).toContain('bi-alerts')
  })

  it('显示告警趋势图表', () => {
    const trendChart = wrapper.find('.trend-chart')
    expect(trendChart.exists()).toBe(true)
  })

  it('显示告警级别分布图表', () => {
    const levelChart = wrapper.find('.level-chart')
    expect(levelChart.exists()).toBe(true)
  })

  it('显示告警处理率图表', () => {
    const handlingRateChart = wrapper.find('.handling-rate-chart')
    expect(handlingRateChart.exists()).toBe(true)
  })

  it('显示告警规则配置区域', () => {
    const configSection = wrapper.find('.config-section')
    expect(configSection.exists()).toBe(true)
  })

  it('显示告警通知设置', () => {
    const notificationSection = wrapper.find('.notification-section')
    expect(notificationSection.exists()).toBe(true)
  })

  it('显示告警升级策略', () => {
    const escalationSection = wrapper.find('.escalation-section')
    expect(escalationSection.exists()).toBe(true)
  })

  it('显示告警历史记录', () => {
    const historySection = wrapper.find('.history-section')
    expect(historySection.exists()).toBe(true)
  })

  it('显示告警统计导出按钮', () => {
    const exportButton = wrapper.find('.export-stats-button')
    expect(exportButton.exists()).toBe(true)
  })

  it('显示告警订阅功能', () => {
    const subscriptionSection = wrapper.find('.subscription-section')
    expect(subscriptionSection.exists()).toBe(true)
  })
})
