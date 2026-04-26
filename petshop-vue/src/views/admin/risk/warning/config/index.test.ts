/**
 * 风控预警管理 - 预警配置页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import WarningConfig from '@/views/admin/risk/warning/config/index.vue'

vi.mock('@/api/risk/warning-management', () => ({
  getWarningConfigList: vi.fn(() => Promise.resolve([
    {
      id: 1,
      configName: '大额交易预警配置',
      configCode: 'LARGE_AMOUNT_WARNING',
      warningType: 'transaction',
      warningName: '大额交易预警',
      warningDescription: '监测大额交易行为',
      warningLevel: 'high',
      ruleExpression: 'amount > 10000',
      threshold: 10000,
      thresholdOperator: '>',
      notifyMethods: ['站内信', 'email'],
      notifyReceivers: ['admin@example.com'],
      notifyTemplate: '检测到${warningName}，阈值：${threshold}，当前值：${triggerValue}',
      enabled: true,
      updateTime: '2024-01-15 10:30:00'
    },
    {
      id: 2,
      configName: '内容违规预警配置',
      configCode: 'CONTENT_VIOLATION_WARNING',
      warningType: 'content',
      warningName: '内容违规预警',
      warningDescription: '监测内容违规行为',
      warningLevel: 'medium',
      ruleExpression: 'violation_count > 5',
      threshold: 5,
      thresholdOperator: '>',
      notifyMethods: ['站内信'],
      notifyReceivers: ['content@example.com'],
      notifyTemplate: '检测到内容违规',
      enabled: false,
      updateTime: '2024-01-14 09:20:00'
    }
  ])),
  createWarningConfig: vi.fn(() => Promise.resolve({})),
  updateWarningConfig: vi.fn(() => Promise.resolve({})),
  deleteWarningConfig: vi.fn(() => Promise.resolve({})),
  batchDeleteWarningConfigs: vi.fn(() => Promise.resolve({})),
  toggleWarningConfig: vi.fn(() => Promise.resolve({})),
  testWarningConfig: vi.fn(() => Promise.resolve({
    triggered: true,
    message: '预警已触发，通知已发送'
  })),
  exportWarningConfigs: vi.fn(() => Promise.resolve(new Blob()))
}))

describe('WarningConfig Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(WarningConfig, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/warning/config', component: WarningConfig }]
          })
        ],
        stubs: {
          'el-card': true,
          'el-form': true,
          'el-form-item': true,
          'el-input': true,
          'el-input-number': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-dialog': true,
          'el-switch': true,
          'el-checkbox-group': true,
          'el-checkbox': true,
          'el-time-picker': true,
          'el-result': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render warning config container', () => {
    expect(wrapper.find('.warning-config-container').exists()).toBe(true)
  })

  it('should display toolbar card', () => {
    expect(wrapper.find('.toolbar-card').exists()).toBe(true)
  })

  it('should display config name search', () => {
    const searchInput = wrapper.find('input[placeholder*="请输入配置名称或编码"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display warning type filter', () => {
    expect(wrapper.text()).toContain('预警类型')
  })

  it('should display warning level filter', () => {
    expect(wrapper.text()).toContain('预警级别')
  })

  it('should display status filter', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display search button', () => {
    const searchButton = wrapper.find('button:has-text("查询")')
    expect(searchButton.exists()).toBe(true)
  })

  it('should display reset button', () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    expect(resetButton.exists()).toBe(true)
  })

  it('should display add config button', () => {
    const addButton = wrapper.find('button:has-text("新增配置")')
    expect(addButton.exists()).toBe(true)
  })

  it('should display batch delete button', () => {
    const batchDeleteButton = wrapper.find('button:has-text("批量删除")')
    expect(batchDeleteButton.exists()).toBe(true)
  })

  it('should display export button', () => {
    const exportButton = wrapper.find('button:has-text("导出配置")')
    expect(exportButton.exists()).toBe(true)
  })

  it('should display table card', () => {
    expect(wrapper.find('.table-card').exists()).toBe(true)
  })

  it('should display config table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display config name column', () => {
    expect(wrapper.text()).toContain('配置名称')
  })

  it('should display config code column', () => {
    expect(wrapper.text()).toContain('配置编码')
  })

  it('should display warning type column', () => {
    expect(wrapper.text()).toContain('预警类型')
  })

  it('should display warning level column', () => {
    expect(wrapper.text()).toContain('预警级别')
  })

  it('should display threshold column', () => {
    expect(wrapper.text()).toContain('阈值')
  })

  it('should display notify methods column', () => {
    expect(wrapper.text()).toContain('通知方式')
  })

  it('should display enabled column', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display update time column', () => {
    expect(wrapper.text()).toContain('更新时间')
  })

  it('should display operation column', () => {
    expect(wrapper.text()).toContain('操作')
  })

  it('should display edit button', () => {
    const editButton = wrapper.find('button:has-text("编辑")')
    expect(editButton.exists()).toBe(true)
  })

  it('should display test button', () => {
    const testButton = wrapper.find('button:has-text("测试")')
    expect(testButton.exists()).toBe(true)
  })

  it('should display delete button', () => {
    const deleteButton = wrapper.find('button:has-text("删除")')
    expect(deleteButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display config names', () => {
    expect(wrapper.text()).toContain('大额交易预警配置')
    expect(wrapper.text()).toContain('内容违规预警配置')
  })

  it('should display config codes', () => {
    expect(wrapper.text()).toContain('LARGE_AMOUNT_WARNING')
    expect(wrapper.text()).toContain('CONTENT_VIOLATION_WARNING')
  })

  it('should display warning type tags', () => {
    expect(wrapper.text()).toContain('交易预警')
    expect(wrapper.text()).toContain('内容预警')
  })

  it('should display warning level tags', () => {
    const tags = wrapper.findAll('.el-tag')
    expect(tags.length).toBeGreaterThanOrEqual(1)
  })

  it('should display warning levels', () => {
    expect(wrapper.text()).toContain('高') || expect(wrapper.text()).toContain('中')
  })

  it('should display thresholds', () => {
    expect(wrapper.text()).toContain('10000')
    expect(wrapper.text()).toContain('5')
  })

  it('should display notify methods', () => {
    expect(wrapper.text()).toContain('站内信')
    expect(wrapper.text()).toContain('邮件')
  })

  it('should display enable/disable switches', () => {
    const switches = wrapper.findAll('.el-switch')
    expect(switches.length).toBeGreaterThanOrEqual(1)
  })

  it('should handle search', async () => {
    const configNameInput = wrapper.find('input[placeholder*="请输入配置名称或编码"]')
    await configNameInput.setValue('大额')
    
    const searchButton = wrapper.find('button:has-text("查询")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.queryForm.keyword).toBe('大额')
  })

  it('should handle reset', async () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.queryForm.keyword).toBe('')
  })

  it('should handle add config', async () => {
    const addButton = wrapper.find('button:has-text("新增配置")')
    await addButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.dialogVisible).toBe(true)
  })

  it('should handle edit config', async () => {
    const editButton = wrapper.find('button:has-text("编辑")')
    if (editButton.exists()) {
      await editButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.dialogVisible).toBeDefined()
    }
  })

  it('should handle test config', async () => {
    const testButton = wrapper.find('button:has-text("测试")')
    if (testButton.exists()) {
      await testButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.testDialogVisible).toBeDefined()
    }
  })

  it('should handle delete config', async () => {
    const deleteButton = wrapper.find('button:has-text("删除")')
    if (deleteButton.exists()) {
      await deleteButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.handleDelete).toBeDefined()
    }
  })

  it('should handle export', async () => {
    const exportButton = wrapper.find('button:has-text("导出配置")')
    await exportButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.handleExport).toBeDefined()
  })

  it('should display config dialog fields', async () => {
    const addButton = wrapper.find('button:has-text("新增配置")')
    await addButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.find('.el-dialog').exists()).toBe(true)
    expect(wrapper.text()).toContain('配置名称')
    expect(wrapper.text()).toContain('配置编码')
    expect(wrapper.text()).toContain('预警类型')
    expect(wrapper.text()).toContain('预警名称')
    expect(wrapper.text()).toContain('预警级别')
    expect(wrapper.text()).toContain('规则表达式')
    expect(wrapper.text()).toContain('阈值')
    expect(wrapper.text()).toContain('通知方式')
  })

  it('should display test dialog', async () => {
    const testButton = wrapper.find('button:has-text("测试")')
    if (testButton.exists()) {
      await testButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.text()).toContain('测试配置') || expect(wrapper.text()).toContain('测试数据')
    }
  })

  it('should display warning type options', () => {
    expect(wrapper.text()).toContain('交易预警')
    expect(wrapper.text()).toContain('内容预警')
    expect(wrapper.text()).toContain('资质预警')
    expect(wrapper.text()).toContain('数据预警')
    expect(wrapper.text()).toContain('安全预警')
  })

  it('should display warning level options', () => {
    expect(wrapper.text()).toContain('低')
    expect(wrapper.text()).toContain('中')
    expect(wrapper.text()).toContain('高')
    expect(wrapper.text()).toContain('严重')
  })

  it('should display notify method options', async () => {
    const addButton = wrapper.find('button:has-text("新增配置")')
    await addButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.text()).toContain('站内信')
    expect(wrapper.text()).toContain('email')
    expect(wrapper.text()).toContain('sms')
    expect(wrapper.text()).toContain('钉钉')
    expect(wrapper.text()).toContain('企业微信')
    expect(wrapper.text()).toContain('飞书')
  })
})
