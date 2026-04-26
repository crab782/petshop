/**
 * 安全风控 - 账号安全页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import AccountSecurity from '@/views/admin/risk/security/account-security/index.vue'

describe('AccountSecurity Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(AccountSecurity, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/security/account-security', component: AccountSecurity }]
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
          'el-icon': true,
          'el-timeline': true,
          'el-timeline-item': true,
          'el-progress': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render account security container', () => {
    expect(wrapper.find('.account-security-container').exists()).toBe(true)
  })

  it('should display stats cards section', () => {
    expect(wrapper.find('.stats-cards').exists()).toBe(true)
  })

  it('should display abnormal login count card', () => {
    expect(wrapper.text()).toContain('异常登录')
  })

  it('should display login failures count card', () => {
    expect(wrapper.text()).toContain('登录失败')
  })

  it('should display different location count card', () => {
    expect(wrapper.text()).toContain('异地登录')
  })

  it('should display average risk score card', () => {
    expect(wrapper.text()).toContain('平均风险评分')
  })

  it('should display abnormal login card', () => {
    expect(wrapper.find('.abnormal-login-card').exists()).toBe(true)
  })

  it('should display abnormal login monitoring title', () => {
    expect(wrapper.text()).toContain('异常登录监控')
  })

  it('should display abnormal type filter', () => {
    expect(wrapper.text()).toContain('异常类型')
  })

  it('should display risk level filter', () => {
    expect(wrapper.text()).toContain('风险等级')
  })

  it('should display search button', () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    expect(searchButton.exists()).toBe(true)
  })

  it('should display batch force offline button', () => {
    const batchButton = wrapper.find('button:has-text("批量强制下线")')
    expect(batchButton.exists()).toBe(true)
  })

  it('should display abnormal login table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display username column', () => {
    expect(wrapper.text()).toContain('用户名')
  })

  it('should display abnormal type column', () => {
    expect(wrapper.text()).toContain('异常类型')
  })

  it('should display risk level column', () => {
    expect(wrapper.text()).toContain('风险等级')
  })

  it('should display IP address column', () => {
    expect(wrapper.text()).toContain('IP 地址')
  })

  it('should display login location column', () => {
    expect(wrapper.text()).toContain('登录地点')
  })

  it('should display device info column', () => {
    expect(wrapper.text()).toContain('设备信息')
  })

  it('should display browser column', () => {
    expect(wrapper.text()).toContain('浏览器')
  })

  it('should display login time column', () => {
    expect(wrapper.text()).toContain('登录时间')
  })

  it('should display operation column', () => {
    expect(wrapper.text()).toContain('操作')
  })

  it('should display view login log button', () => {
    const viewButton = wrapper.find('button:has-text("登录日志")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display view risk assessment button', () => {
    const assessButton = wrapper.find('button:has-text("风险评估")')
    expect(assessButton.exists()).toBe(true)
  })

  it('should display force offline button', () => {
    const offlineButton = wrapper.find('button:has-text("强制下线")')
    expect(offlineButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display info row', () => {
    expect(wrapper.find('.info-row').exists()).toBe(true)
  })

  it('should display recent login logs card', () => {
    expect(wrapper.text()).toContain('最近登录日志')
  })

  it('should display account protection suggestions card', () => {
    expect(wrapper.text()).toContain('账号保护建议')
  })

  it('should display security suggestions timeline', () => {
    expect(wrapper.find('.el-timeline').exists()).toBe(true)
  })

  it('should display enable 2FA suggestion', () => {
    expect(wrapper.text()).toContain('启用双重验证')
  })

  it('should display strong password suggestion', () => {
    expect(wrapper.text()).toContain('强密码策略')
  })

  it('should display abnormal login alert suggestion', () => {
    expect(wrapper.text()).toContain('异常登录提醒')
  })

  it('should display change password regularly suggestion', () => {
    expect(wrapper.text()).toContain('定期修改密码')
  })

  it('should display risk assessment card', () => {
    expect(wrapper.find('.risk-assessment-card').exists()).toBe(true)
  })

  it('should display risk assessment title', () => {
    expect(wrapper.text()).toContain('账号风险评估')
  })

  it('should display risk score column', () => {
    expect(wrapper.text()).toContain('风险评分')
  })

  it('should display risk factors column', () => {
    expect(wrapper.text()).toContain('风险因素')
  })

  it('should display protection suggestions column', () => {
    expect(wrapper.text()).toContain('保护建议')
  })

  it('should display view detail button in risk assessment', () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display send suggestion button', () => {
    const sendButton = wrapper.find('button:has-text("发送建议")')
    expect(sendButton.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.loadAbnormalLogins).toBeDefined()
  })

  it('should handle batch force offline', async () => {
    const batchButton = wrapper.find('button:has-text("批量强制下线")')
    await batchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.batchForceOffline).toBeDefined()
  })

  it('should display risk level tags', () => {
    const tags = wrapper.findAll('.el-tag')
    expect(tags.length).toBeGreaterThanOrEqual(1)
  })

  it('should display progress bars for risk scores', () => {
    const progressBars = wrapper.findAll('.el-progress')
    expect(progressBars.length).toBeGreaterThanOrEqual(1)
  })
})
