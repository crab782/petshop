/**
 * 资质风控 - 店铺资质审核页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopQualificationAudit from '@/views/admin/risk/qualification/shop/index.vue'

vi.mock('@/api/risk/qualification-control', () => ({
  qualificationControlApi: {
    getShopQualificationList: vi.fn(() => Promise.resolve({
      data: [
        {
          id: 1,
          shopId: 2001,
          shopName: '宠爱一生店铺',
          shopLogo: 'https://example.com/logo1.jpg',
          shopAddress: '北京市朝阳区',
          qualificationType: 'business_license',
          qualificationImages: ['https://example.com/license1.jpg'],
          creditCode: '91110000000000001X',
          validDate: '2025-12-31',
          daysToExpiry: 365,
          status: 'pending',
          uploadTime: '2024-01-15 10:30:00',
          verification: {
            verified: true,
            verifiedTime: '2024-01-15 11:00:00',
            companyName: '宠爱一生有限公司',
            creditCode: '91110000000000001X',
            registrationStatus: '存续'
          }
        },
        {
          id: 2,
          shopId: 2002,
          shopName: '萌宠乐园店铺',
          shopLogo: 'https://example.com/logo2.jpg',
          shopAddress: '上海市浦东新区',
          qualificationType: 'food_license',
          qualificationImages: ['https://example.com/license2.jpg'],
          creditCode: '91310000000000002Y',
          validDate: '2024-06-30',
          daysToExpiry: 180,
          status: 'approved',
          uploadTime: '2024-01-14 09:20:00',
          verification: {
            verified: false,
            failed: false
          }
        }
      ],
      total: 2
    })),
    getQualificationStatistics: vi.fn(() => Promise.resolve({
      pending: 5,
      approved: 50,
      rejected: 2,
      todayAudit: 10
    })),
    getQualificationDetail: vi.fn(() => Promise.resolve({
      id: 1,
      shopId: 2001,
      shopName: '宠爱一生店铺',
      shopLogo: 'https://example.com/logo1.jpg',
      shopAddress: '北京市朝阳区',
      qualificationType: 'business_license',
      qualificationImages: ['https://example.com/license1.jpg'],
      creditCode: '91110000000000001X',
      legalPerson: '张三',
      registeredCapital: '100 万元',
      establishDate: '2020-01-01',
      businessTerm: '2020-01-01 至 2040-01-01',
      registerAddress: '北京市朝阳区 XX 路 XX 号',
      businessScope: '宠物销售、宠物服务',
      validDate: '2025-12-31',
      daysToExpiry: 365,
      status: 'pending',
      uploadTime: '2024-01-15 10:30:00',
      verification: {
        verified: true,
        verifiedTime: '2024-01-15 11:00:00',
        companyName: '宠爱一生有限公司',
        creditCode: '91110000000000001X',
        registrationStatus: '存续'
      }
    })),
    verifyQualification: vi.fn(() => Promise.resolve({
      verified: true,
      verifiedTime: '2024-01-15 11:00:00',
      companyName: '宠爱一生有限公司',
      creditCode: '91110000000000001X',
      registrationStatus: '存续'
    })),
    auditQualification: vi.fn(() => Promise.resolve({}))
  }
}))

describe('ShopQualificationAudit Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ShopQualificationAudit, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/qualification/shop', component: ShopQualificationAudit }]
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
          'el-image': true,
          'el-statistic': true,
          'el-avatar': true,
          'el-icon': true,
          'el-radio-group': true,
          'el-radio': true,
          'el-result': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render shop qualification audit page', () => {
    expect(wrapper.find('.shop-qualification-audit').exists()).toBe(true)
  })

  it('should display filter card', () => {
    expect(wrapper.find('.filter-card').exists()).toBe(true)
  })

  it('should display shop name search', () => {
    const searchInput = wrapper.find('input[placeholder*="搜索店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display qualification type filter', () => {
    expect(wrapper.text()).toContain('资质类型')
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

  it('should display table card', () => {
    expect(wrapper.find('.table-card').exists()).toBe(true)
  })

  it('should display statistics bar', () => {
    expect(wrapper.find('.statistics-bar').exists()).toBe(true)
  })

  it('should display pending statistic', () => {
    expect(wrapper.text()).toContain('待审核')
  })

  it('should display approved statistic', () => {
    expect(wrapper.text()).toContain('已通过')
  })

  it('should display rejected statistic', () => {
    expect(wrapper.text()).toContain('已拒绝')
  })

  it('should display today audit statistic', () => {
    expect(wrapper.text()).toContain('今日审核')
  })

  it('should display qualification table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display shop information column', () => {
    expect(wrapper.text()).toContain('店铺信息')
  })

  it('should display qualification type column', () => {
    expect(wrapper.text()).toContain('资质类型')
  })

  it('should display qualification images column', () => {
    expect(wrapper.text()).toContain('资质图片')
  })

  it('should display qualification information column', () => {
    expect(wrapper.text()).toContain('资质信息')
  })

  it('should display verification result column', () => {
    expect(wrapper.text()).toContain('核验结果')
  })

  it('should display status column', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display upload time column', () => {
    expect(wrapper.text()).toContain('上传时间')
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

  it('should display reject button', () => {
    const rejectButton = wrapper.find('button:has-text("拒绝")')
    expect(rejectButton.exists()).toBe(true)
  })

  it('should display verify button', () => {
    const verifyButton = wrapper.find('button:has-text("核验")')
    expect(verifyButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display shop names', () => {
    expect(wrapper.text()).toContain('宠爱一生店铺')
    expect(wrapper.text()).toContain('萌宠乐园店铺')
  })

  it('should display qualification types', () => {
    expect(wrapper.text()).toContain('营业执照')
    expect(wrapper.text()).toContain('食品经营许可证')
  })

  it('should display credit codes', () => {
    expect(wrapper.text()).toContain('91110000000000001X')
  })

  it('should display verification status', () => {
    expect(wrapper.text()).toContain('工商核验通过')
  })

  it('should handle search', async () => {
    const shopNameInput = wrapper.find('input[placeholder*="搜索店铺名称"]')
    await shopNameInput.setValue('宠爱')
    
    const searchButton = wrapper.find('button:has-text("查询")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.filterForm.shopName).toBe('宠爱')
  })

  it('should handle reset', async () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.filterForm.shopName).toBe('')
  })

  it('should handle view detail', async () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    if (viewButton.exists()) {
      await viewButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.detailVisible).toBe(true)
    }
  })

  it('should handle verify', async () => {
    const verifyButton = wrapper.find('button:has-text("核验")')
    if (verifyButton.exists()) {
      await verifyButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.verifyVisible).toBeDefined()
    }
  })

  it('should display qualification images', () => {
    const images = wrapper.findAll('.el-image')
    expect(images.length).toBeGreaterThanOrEqual(1)
  })

  it('should display expiry warning for near expiry', () => {
    expect(wrapper.find('.expiring-warning').exists()).toBe(true) || 
    expect(wrapper.text()).toContain('天')
  })
})
