import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Recommendations from '../../src/views/admin/bi/recommendations/index.vue'
import { createTestingPinia } from '@pinia/testing'

// Mock API calls
vi.mock('@/api/bi/recommendations', () => ({
  getRecommendations: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          type: 'OPERATIONAL', 
          title: '优化服务流程', 
          priority: 'HIGH',
          status: 'PENDING'
        }
      ],
      total: 1
    }
  })),
  getRecommendationDetail: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      id: 1,
      title: '优化服务流程',
      content: '根据数据分析，当前服务流程存在优化空间',
      suggestion: '建议简化预约流程，减少客户等待时间'
    }
  })),
  adoptRecommendation: vi.fn(() => Promise.resolve({
    code: 200
  })),
  rejectRecommendation: vi.fn(() => Promise.resolve({
    code: 200
  })),
  submitFeedback: vi.fn(() => Promise.resolve({
    code: 200
  })),
  deleteRecommendation: vi.fn(() => Promise.resolve({
    code: 200
  }))
}))

describe('Recommendations', () => {
  let wrapper: any

  beforeEach(async () => {
    wrapper = mount(Recommendations, {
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
          'el-tag': true,
          'el-rate': true,
          'el-steps': true,
          'el-step': true
        }
      }
    })

    await flushPromises()
  })

  it('渲染成功', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('显示建议列表表格', () => {
    const table = wrapper.find('.recommendations-table')
    expect(table.exists()).toBe(true)
  })

  it('显示搜索表单', () => {
    const searchForm = wrapper.find('.search-form')
    expect(searchForm.exists()).toBe(true)
  })

  it('显示建议类型筛选器', () => {
    const typeSelect = wrapper.find('.type-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('显示业务域筛选器', () => {
    const businessDomainSelect = wrapper.find('.business-domain-select')
    expect(businessDomainSelect.exists()).toBe(true)
  })

  it('显示优先级筛选器', () => {
    const prioritySelect = wrapper.find('.priority-select')
    expect(prioritySelect.exists()).toBe(true)
  })

  it('显示状态筛选器', () => {
    const statusSelect = wrapper.find('.status-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('显示分页组件', () => {
    const pagination = wrapper.find('.pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('显示生成建议按钮', () => {
    const generateButton = wrapper.find('.generate-button')
    expect(generateButton.exists()).toBe(true)
  })

  it('显示刷新按钮', () => {
    const refreshButton = wrapper.find('.refresh-button')
    expect(refreshButton.exists()).toBe(true)
  })

  it('显示批量操作按钮', () => {
    const batchButton = wrapper.find('.batch-button')
    expect(batchButton.exists()).toBe(true)
  })

  it('显示建议详情对话框', () => {
    const dialog = wrapper.find('.detail-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示反馈对话框', () => {
    const dialog = wrapper.find('.feedback-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示建议详情', () => {
    expect(wrapper.text()).toContain('优化服务流程')
  })

  it('显示建议类型', () => {
    expect(wrapper.text()).toContain('运营')
  })

  it('显示建议优先级', () => {
    expect(wrapper.text()).toContain('HIGH')
  })

  it('显示建议状态', () => {
    expect(wrapper.text()).toContain('待处理')
  })

  it('操作按钮存在 - 查看详情', () => {
    const viewButton = wrapper.find('.view-button')
    expect(viewButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 采纳', () => {
    const adoptButton = wrapper.find('.adopt-button')
    expect(adoptButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 拒绝', () => {
    const rejectButton = wrapper.find('.reject-button')
    expect(rejectButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 反馈', () => {
    const feedbackButton = wrapper.find('.feedback-button')
    expect(feedbackButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 删除', () => {
    const deleteButton = wrapper.find('.delete-button')
    expect(deleteButton.exists()).toBe(true)
  })

  it('显示建议统计卡片', () => {
    const statsCards = wrapper.find('.stats-cards')
    expect(statsCards.exists()).toBe(true)
  })

  it('显示待处理建议数量', () => {
    expect(wrapper.text()).toContain('待处理')
  })

  it('显示已采纳建议数量', () => {
    expect(wrapper.text()).toContain('已采纳')
  })

  it('显示已拒绝建议数量', () => {
    expect(wrapper.text()).toContain('已拒绝')
  })

  it('显示高优先级建议数量', () => {
    expect(wrapper.text()).toContain('高优先级')
  })

  it('方法 - 加载建议列表', async () => {
    expect(wrapper.vm.loadRecommendations).toBeDefined()
    await wrapper.vm.loadRecommendations()
  })

  it('方法 - 搜索建议', async () => {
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

  it('方法 - 查看详情', async () => {
    expect(wrapper.vm.handleView).toBeDefined()
    wrapper.vm.handleView({ id: 1 })
  })

  it('方法 - 采纳建议', async () => {
    expect(wrapper.vm.handleAdopt).toBeDefined()
    await wrapper.vm.handleAdopt({ id: 1 })
  })

  it('方法 - 拒绝建议', async () => {
    expect(wrapper.vm.handleReject).toBeDefined()
    await wrapper.vm.handleReject({ id: 1 })
  })

  it('方法 - 提交反馈', async () => {
    expect(wrapper.vm.handleFeedback).toBeDefined()
    await wrapper.vm.handleFeedback({ id: 1 })
  })

  it('方法 - 删除建议', async () => {
    expect(wrapper.vm.handleDelete).toBeDefined()
    await wrapper.vm.handleDelete({ id: 1 })
  })

  it('方法 - 批量采纳', async () => {
    expect(wrapper.vm.handleBatchAdopt).toBeDefined()
    await wrapper.vm.handleBatchAdopt([1, 2, 3])
  })

  it('方法 - 批量拒绝', async () => {
    expect(wrapper.vm.handleBatchReject).toBeDefined()
    await wrapper.vm.handleBatchReject([1, 2, 3])
  })

  it('方法 - 生成建议', async () => {
    expect(wrapper.vm.handleGenerate).toBeDefined()
    await wrapper.vm.handleGenerate()
  })

  it('方法 - 刷新列表', async () => {
    expect(wrapper.vm.handleRefresh).toBeDefined()
    await wrapper.vm.handleRefresh()
  })

  it('方法 - 关闭对话框', async () => {
    expect(wrapper.vm.closeDialog).toBeDefined()
    wrapper.vm.closeDialog()
  })

  it('方法 - 提交反馈表单', async () => {
    expect(wrapper.vm.submitFeedbackForm).toBeDefined()
    await wrapper.vm.submitFeedbackForm()
  })

  it('响应式数据 - loading', () => {
    expect(typeof wrapper.vm.loading).toBe('boolean')
  })

  it('响应式数据 - recommendationList', () => {
    expect(Array.isArray(wrapper.vm.recommendationList)).toBe(true)
  })

  it('响应式数据 - pagination', () => {
    expect(typeof wrapper.vm.pagination).toBe('object')
  })

  it('响应式数据 - searchForm', () => {
    expect(typeof wrapper.vm.searchForm).toBe('object')
  })

  it('响应式数据 - currentRecommend', () => {
    expect(typeof wrapper.vm.currentRecommend).toBe('object')
  })

  it('响应式数据 - dialogVisible', () => {
    expect(typeof wrapper.vm.dialogVisible).toBe('boolean')
  })

  it('响应式数据 - feedbackVisible', () => {
    expect(typeof wrapper.vm.feedbackVisible).toBe('boolean')
  })

  it('响应式数据 - feedbackContent', () => {
    expect(typeof wrapper.vm.feedbackContent).toBe('string')
  })

  it('计算属性 - 建议类型选项', () => {
    expect(wrapper.vm.typeOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.typeOptions)).toBe(true)
  })

  it('计算属性 - 业务域选项', () => {
    expect(wrapper.vm.businessDomainOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.businessDomainOptions)).toBe(true)
  })

  it('计算属性 - 优先级选项', () => {
    expect(wrapper.vm.priorityOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.priorityOptions)).toBe(true)
  })

  it('计算属性 - 状态选项', () => {
    expect(wrapper.vm.statusOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.statusOptions)).toBe(true)
  })

  it('样式类名正确', () => {
    expect(wrapper.classes()).toContain('bi-recommendations')
  })

  it('显示建议实施流程', () => {
    const processSection = wrapper.find('.implementation-process')
    expect(processSection.exists()).toBe(true)
  })

  it('显示建议效果跟踪', () => {
    const trackingSection = wrapper.find('.effect-tracking')
    expect(trackingSection.exists()).toBe(true)
  })

  it('显示建议分类统计图表', () => {
    const categoryChart = wrapper.find('.category-chart')
    expect(categoryChart.exists()).toBe(true)
  })

  it('显示建议优先级分布图表', () => {
    const priorityChart = wrapper.find('.priority-chart')
    expect(priorityChart.exists()).toBe(true)
  })

  it('显示建议状态分布图表', () => {
    const statusChart = wrapper.find('.status-chart')
    expect(statusChart.exists()).toBe(true)
  })

  it('显示建议趋势图表', () => {
    const trendChart = wrapper.find('.trend-chart')
    expect(trendChart.exists()).toBe(true)
  })

  it('显示建议详情富文本内容', () => {
    const contentSection = wrapper.find('.recommendation-content')
    expect(contentSection.exists()).toBe(true)
  })

  it('显示建议实施步骤', () => {
    const stepsSection = wrapper.find('.implementation-steps')
    expect(stepsSection.exists()).toBe(true)
  })

  it('显示建议预期效果', () => {
    const expectedEffectSection = wrapper.find('.expected-effect')
    expect(expectedEffectSection.exists()).toBe(true)
  })

  it('显示建议实施风险', () => {
    const riskSection = wrapper.find('.risk-section')
    expect(riskSection.exists()).toBe(true)
  })

  it('显示建议相关文档', () => {
    const documentsSection = wrapper.find('.documents-section')
    expect(documentsSection.exists()).toBe(true)
  })
})
