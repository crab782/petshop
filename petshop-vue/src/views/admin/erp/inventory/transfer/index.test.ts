/**
 * 库存调拨页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import InventoryTransfer from '@/views/admin/erp/inventory/transfer/index.vue'
import { mockInventoryTransfers } from '@/test/erp/mocks/inventory-mock'

vi.mock('@/api/erp/inventory-transfer', () => ({
  getInventoryTransferList: vi.fn(() => Promise.resolve({
    data: mockInventoryTransfers,
    total: mockInventoryTransfers.length
  })),
  createTransfer: vi.fn(() => Promise.resolve({}))
}))

describe('InventoryTransfer Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(InventoryTransfer, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/inventory/transfer', component: InventoryTransfer }]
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

  it('should render inventory transfer page', () => {
    expect(wrapper.find('.inventory-transfer-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display transfer number search input', () => {
    const searchInput = wrapper.find('input[placeholder*="调拨单号"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display create transfer button', () => {
    const createButton = wrapper.find('button:has-text("创建调拨单")')
    expect(createButton.exists()).toBe(true)
  })

  it('should display table with transfer data', async () => {
    const { getInventoryTransferList } = await import('@/api/erp/inventory-transfer')
    expect(getInventoryTransferList).toHaveBeenCalled()
  })

  it('should display transfer information', () => {
    expect(wrapper.text()).toContain('TR20240115001')
    expect(wrapper.text()).toContain('TR20240114001')
  })

  it('should display from and to warehouses', () => {
    expect(wrapper.text()).toContain('北京仓')
    expect(wrapper.text()).toContain('上海仓')
    expect(wrapper.text()).toContain('广州仓')
  })

  it('should display transfer quantity', () => {
    expect(wrapper.text()).toContain('50')
    expect(wrapper.text()).toContain('30')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display view button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should open create dialog', async () => {
    const createButton = wrapper.find('button:has-text("创建调拨单")')
    await createButton.trigger('click')
    await flushPromises()
    
    const dialog = wrapper.find('.el-dialog')
    expect(dialog.exists()).toBe(true)
  })
})
