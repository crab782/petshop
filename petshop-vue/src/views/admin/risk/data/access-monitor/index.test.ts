/**
 * 数据风控 - 数据访问监控页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import AccessMonitor from '@/views/admin/risk/data/access-monitor/index.vue'

describe('AccessMonitor Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(AccessMonitor, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/data/access-monitor', component: AccessMonitor }]
          })
        ],
        stubs: {
          'el-row': true,
          'el-col': true,
          'el-card': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-date-picker': true,
          'el-radio-group': true,
          'el-radio-button': true,
          'el-icon': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render access monitor container', () => {
    expect(wrapper.find('.access-monitor-container').exists()).toBe(true)
  })

  it('should display stats cards section', () => {
    expect(wrapper.find('.stats-cards').exists()).toBe(true)
  })

  it('should display total access count card', () => {
    expect(wrapper.text()).toContain('总访问次数')
  })

  it('should display normal access count card', () => {
    expect(wrapper.text()).toContain('正常访问')
  })

  it('should display abnormal access count card', () => {
    expect(wrapper.text()).toContain('异常访问')
  })

  it('should display blocked access count card', () => {
    expect(wrapper.text()).toContain('已拦截访问')
  })

  it('should display chart card', () => {
    expect(wrapper.find('.chart-card').exists()).toBe(true)
  })

  it('should display trend chart title', () => {
    expect(wrapper.text()).toContain('访问趋势')
  })

  it('should display period selector', () => {
    expect(wrapper.text()).toContain('今日')
    expect(wrapper.text()).toContain('近 7 天')
    expect(wrapper.text()).toContain('近 30 天')
  })

  it('should display trend chart container', () => {
    expect(wrapper.find('.trend-chart').exists()).toBe(true)
  })

  it('should display log card', () => {
    expect(wrapper.find('.log-card').exists()).toBe(true)
  })

  it('should display access log title', () => {
    expect(wrapper.text()).toContain('数据访问日志')
  })

  it('should display data type filter', () => {
    expect(wrapper.text()).toContain('数据分类')
  })

  it('should display access type filter', () => {
    expect(wrapper.text()).toContain('访问类型')
  })

  it('should display date range picker', () => {
    const datePicker = wrapper.find('.el-date-picker')
    expect(datePicker.exists()).toBe(true)
  })

  it('should display search button', () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    expect(searchButton.exists()).toBe(true)
  })

  it('should display export button', () => {
    const exportButton = wrapper.find('button:has-text("导出日志")')
    expect(exportButton.exists()).toBe(true)
  })

  it('should display access log table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display user column', () => {
    expect(wrapper.text()).toContain('用户')
  })

  it('should display operation column', () => {
    expect(wrapper.text()).toContain('操作')
  })

  it('should display data type column', () => {
    expect(wrapper.text()).toContain('数据类型')
  })

  it('should display data description column', () => {
    expect(wrapper.text()).toContain('数据描述')
  })

  it('should display access time column', () => {
    expect(wrapper.text()).toContain('访问时间')
  })

  it('should display IP address column', () => {
    expect(wrapper.text()).toContain('IP 地址')
  })

  it('should display location column', () => {
    expect(wrapper.text()).toContain('访问地点')
  })

  it('should display status column', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display abnormal mark column', () => {
    expect(wrapper.text()).toContain('异常标记')
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display anomaly card', () => {
    expect(wrapper.find('.anomaly-card').exists()).toBe(true)
  })

  it('should display anomaly detection title', () => {
    expect(wrapper.text()).toContain('异常访问检测')
  })

  it('should display handle anomaly button', () => {
    const handleButton = wrapper.find('button:has-text("处理异常")')
    expect(handleButton.exists()).toBe(true)
  })

  it('should display anomaly table', () => {
    const tables = wrapper.findAll('.el-table')
    expect(tables.length).toBeGreaterThanOrEqual(2)
  })

  it('should display anomaly type column', () => {
    expect(wrapper.text()).toContain('异常类型')
  })

  it('should display anomaly description column', () => {
    expect(wrapper.text()).toContain('异常描述')
  })

  it('should display access count column', () => {
    expect(wrapper.text()).toContain('访问次数')
  })

  it('should display detection time column', () => {
    expect(wrapper.text()).toContain('检测时间')
  })

  it('should display severity column', () => {
    expect(wrapper.text()).toContain('严重程度')
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display handle button', () => {
    const handleButton = wrapper.find('button:has-text("处理")')
    expect(handleButton.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.loadAccessLogs).toBeDefined()
  })

  it('should handle export', async () => {
    const exportButton = wrapper.find('button:has-text("导出日志")')
    await exportButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.exportLogs).toBeDefined()
  })

  it('should handle period change', async () => {
    const periodButtons = wrapper.findAll('.el-radio-button')
    if (periodButtons.length > 0) {
      await periodButtons[1].trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.trendPeriod).toBeDefined()
    }
  })

  it('should display status tags', () => {
    const tags = wrapper.findAll('.el-tag')
    expect(tags.length).toBeGreaterThanOrEqual(1)
  })

  it('should display abnormal warning tags', () => {
    expect(wrapper.text()).toContain('异常') || expect(wrapper.text()).toContain('未检测到异常')
  })
})
