/**
 * 内容风控 - 商品内容审核页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ProductContentAudit from '@/views/admin/risk/content/product-content/index.vue'

vi.mock('@/api/risk/content-control', () => ({
  contentControlApi: {
    getProductContentList: vi.fn(() => Promise.resolve({
      data: [
        {
          id: 1,
          productId: 1001,
          shopId: 2001,
          productName: '测试商品 1',
          shopName: '宠爱一生店铺',
          mainImage: 'https://example.com/image1.jpg',
          shortDescription: '商品描述',
          price: 99.99,
          stock: 100,
          sales: 50,
          status: 'pending',
          priceWarning: false,
          violations: {
            contraband: false,
            priceFraud: false,
            falseDescription: false
          },
          createdAt: '2024-01-15 10:30:00'
        },
        {
          id: 2,
          productId: 1002,
          shopId: 2002,
          productName: '测试商品 2',
          shopName: '萌宠乐园店铺',
          mainImage: 'https://example.com/image2.jpg',
          shortDescription: '商品描述 2',
          price: 199.99,
          stock: 50,
          sales: 30,
          status: 'on_sale',
          priceWarning: true,
          violations: {
            contraband: true,
            contrabandWords: ['违禁词 1'],
            priceFraud: false,
            falseDescription: false
          },
          createdAt: '2024-01-15 09:20:00'
        }
      ],
      total: 2
    })),
    getProductContentStatistics: vi.fn(() => Promise.resolve({
      pending: 10,
      onSale: 50,
      offSale: 5,
      needsRevision: 3,
      contrabandDetected: 2
    })),
    getProductContentDetail: vi.fn(() => Promise.resolve({
      id: 1,
      productId: 1001,
      shopId: 2001,
      productName: '测试商品 1',
      shopName: '宠爱一生店铺',
      mainImage: 'https://example.com/image1.jpg',
      images: ['https://example.com/image1.jpg'],
      description: '商品详细描述',
      price: 99.99,
      stock: 100,
      sales: 50,
      status: 'pending',
      priceWarning: false,
      category: '宠物食品',
      specifications: [],
      violations: {
        contraband: false,
        priceFraud: false,
        falseDescription: false
      },
      createdAt: '2024-01-15 10:30:00'
    })),
    auditProductContent: vi.fn(() => Promise.resolve({}))
  }
}))

describe('ProductContentAudit Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ProductContentAudit, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/content/product-content', component: ProductContentAudit }]
          })
        ],
        stubs: {
          'el-card': true,
          'el-form': true,
          'el-form-item': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-dialog': true,
          'el-descriptions': true,
          'el-descriptions-item': true,
          'el-divider': true,
          'el-alert': true,
          'el-empty': true,
          'el-image': true,
          'el-progress': true,
          'el-radio-group': true,
          'el-radio': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render product content audit page', () => {
    expect(wrapper.find('.product-content-audit').exists()).toBe(true)
  })

  it('should display filter card', () => {
    expect(wrapper.find('.filter-card').exists()).toBe(true)
  })

  it('should display product name search', () => {
    const searchInput = wrapper.find('input[placeholder*="搜索商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display shop name search', () => {
    const shopInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(shopInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display violation type filter', () => {
    expect(wrapper.text()).toContain('违规类型')
  })

  it('should display search button', () => {
    const searchButton = wrapper.find('button:has-text("查询")')
    expect(searchButton.exists()).toBe(true)
  })

  it('should display reset button', () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    expect(resetButton.exists()).toBe(true)
  })

  it('should display table card', () => {
    expect(wrapper.find('.table-card').exists()).toBe(true)
  })

  it('should display toolbar', () => {
    expect(wrapper.find('.toolbar').exists()).toBe(true)
  })

  it('should display statistics', () => {
    expect(wrapper.text()).toContain('待审核')
    expect(wrapper.text()).toContain('已上架')
    expect(wrapper.text()).toContain('已下架')
    expect(wrapper.text()).toContain('需修改')
  })

  it('should display contraband detection progress', () => {
    expect(wrapper.text()).toContain('违禁品检测')
  })

  it('should display product table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display product image column', () => {
    expect(wrapper.text()).toContain('商品图片')
  })

  it('should display product information column', () => {
    expect(wrapper.text()).toContain('商品信息')
  })

  it('should display price and stock column', () => {
    expect(wrapper.text()).toContain('价格/库存')
  })

  it('should display violation detection column', () => {
    expect(wrapper.text()).toContain('违规检测')
  })

  it('should display status column', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display audit time column', () => {
    expect(wrapper.text()).toContain('审核时间')
  })

  it('should display operation column', () => {
    expect(wrapper.text()).toContain('操作')
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display approve button', () => {
    const approveButton = wrapper.find('button:has-text("通过")')
    expect(approveButton.exists()).toBe(true)
  })

  it('should display request revision button', () => {
    const revisionButton = wrapper.find('button:has-text("修改")')
    expect(revisionButton.exists()).toBe(true)
  })

  it('should display take down button', () => {
    const takeDownButton = wrapper.find('button:has-text("下架")')
    expect(takeDownButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display product names', () => {
    expect(wrapper.text()).toContain('测试商品 1')
    expect(wrapper.text()).toContain('测试商品 2')
  })

  it('should display shop names', () => {
    expect(wrapper.text()).toContain('宠爱一生店铺')
    expect(wrapper.text()).toContain('萌宠乐园店铺')
  })

  it('should display prices', () => {
    expect(wrapper.text()).toContain('99.99')
    expect(wrapper.text()).toContain('199.99')
  })

  it('should handle search', async () => {
    const productNameInput = wrapper.find('input[placeholder*="搜索商品名称"]')
    await productNameInput.setValue('测试')
    
    const searchButton = wrapper.find('button:has-text("查询")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.filterForm.productName).toBe('测试')
  })

  it('should handle reset', async () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.filterForm.productName).toBe('')
  })

  it('should handle view detail', async () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    if (viewButton.exists()) {
      await viewButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.detailVisible).toBe(true)
    }
  })

  it('should display violation tags', () => {
    const tags = wrapper.findAll('.el-tag')
    expect(tags.length).toBeGreaterThanOrEqual(1)
  })

  it('should display product images', () => {
    const images = wrapper.findAll('.el-image')
    expect(images.length).toBeGreaterThanOrEqual(1)
  })
})
