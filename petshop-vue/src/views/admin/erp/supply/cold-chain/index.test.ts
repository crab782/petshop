/**
 * 冷链管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ColdChain from '@/views/admin/erp/supply/cold-chain/index.vue'
import { mockColdChainRecords } from '@/test/erp/mocks/supply-mock'

vi.mock('@/api/erp/cold-chain', () => ({
  getColdChainList: vi.fn(() => Promise.resolve({
    data: mockColdChainRecords,
    total: mockColdChainRecords.length
  })),
  handleColdChainWarning: vi.fn(() => Promise.resolve({}))
}))

describe('ColdChain Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ColdChain, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/supply/cold-chain', component: ColdChain }]
          })
        ],
        stubs: {
          'el-breadcrumb': true,
          'el-card': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-date-picker': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-empty': true,
          'el-dialog': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render cold chain page', () => {
    expect(wrapper.find('.cold-chain-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display logistics number search input', () => {
    const searchInput = wrapper.find('input[placeholder*="物流单号"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display table with cold chain data', async () => {
    const { getColdChainList } = await import('@/api/erp/cold-chain')
    expect(getColdChainList).toHaveBeenCalled()
  })

  it('should display cold chain records', () => {
    expect(wrapper.text()).toContain('SF1234567890')
    expect(wrapper.text()).toContain('宠物疫苗')
  })

  it('should display temperature', () => {
    expect(wrapper.text()).toContain('4.5')
    expect(wrapper.text()).toContain('8.2')
  })

  it('should display humidity', () => {
    expect(wrapper.text()).toContain('60')
    expect(wrapper.text()).toContain('65')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
  })

  it('should display handle button for warnings', () => {
    const handleButton = wrapper.find('button:has-text("处理")')
    expect(handleButton.exists()).toBe(true)
  })

  it('should display view button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="物流单号"]')
    await searchInput.setValue('SF')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('SF')
  })

  it('should display location', () => {
    expect(wrapper.text()).toContain('北京市顺义区')
    expect(wrapper.text()).toContain('天津市武清区')
  })
})
