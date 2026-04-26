import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Reports from '../../src/views/admin/bi/reports/index.vue'
import { createTestingPinia } from '@pinia/testing'

// Mock API calls
vi.mock('@/api/bi/reports', () => ({
  getReports: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      records: [
        { id: 1, reportName: '测试报表', reportType: 'dashboard', status: 1 }
      ],
      total: 1
    }
  })),
  getReportDetail: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      id: 1,
      reportName: '测试报表',
      reportType: 'dashboard'
    }
  })),
  createReport: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, reportName: '新报表' }
  })),
  updateReport: vi.fn(() => Promise.resolve({
    code: 200,
    data: { id: 1, reportName: '更新后的报表' }
  })),
  deleteReport: vi.fn(() => Promise.resolve({
    code: 200
  })),
  publishReport: vi.fn(() => Promise.resolve({
    code: 200
  })),
  exportReport: vi.fn(() => Promise.resolve({
    code: 200,
    data: 'export_url'
  }))
}))

describe('Reports', () => {
  let wrapper: any

  beforeEach(async () => {
    wrapper = mount(Reports, {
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
          'el-tree': true
        }
      }
    })

    await flushPromises()
  })

  it('渲染成功', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('显示报表列表表格', () => {
    const table = wrapper.find('.reports-table')
    expect(table.exists()).toBe(true)
  })

  it('显示搜索表单', () => {
    const searchForm = wrapper.find('.search-form')
    expect(searchForm.exists()).toBe(true)
  })

  it('显示报表名称搜索框', () => {
    const reportNameInput = wrapper.find('.report-name-input')
    expect(reportNameInput.exists()).toBe(true)
  })

  it('显示报表类型筛选器', () => {
    const reportTypeSelect = wrapper.find('.report-type-select')
    expect(reportTypeSelect.exists()).toBe(true)
  })

  it('显示业务域筛选器', () => {
    const businessDomainSelect = wrapper.find('.business-domain-select')
    expect(businessDomainSelect.exists()).toBe(true)
  })

  it('显示状态筛选器', () => {
    const statusSelect = wrapper.find('.status-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('显示分页组件', () => {
    const pagination = wrapper.find('.pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('显示新建报表按钮', () => {
    const addButton = wrapper.find('.add-report-button')
    expect(addButton.exists()).toBe(true)
  })

  it('显示报表模板按钮', () => {
    const templateButton = wrapper.find('.template-button')
    expect(templateButton.exists()).toBe(true)
  })

  it('显示刷新按钮', () => {
    const refreshButton = wrapper.find('.refresh-button')
    expect(refreshButton.exists()).toBe(true)
  })

  it('显示批量操作按钮', () => {
    const batchButton = wrapper.find('.batch-button')
    expect(batchButton.exists()).toBe(true)
  })

  it('显示新建报表对话框', () => {
    const dialog = wrapper.find('.create-report-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示编辑报表对话框', () => {
    const dialog = wrapper.find('.edit-report-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示报表预览对话框', () => {
    const dialog = wrapper.find('.preview-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('显示报表详情', () => {
    expect(wrapper.text()).toContain('测试报表')
  })

  it('显示报表类型', () => {
    expect(wrapper.text()).toContain('dashboard')
  })

  it('显示报表状态', () => {
    expect(wrapper.text()).toContain('已发布')
  })

  it('操作按钮存在 - 查看', () => {
    const viewButton = wrapper.find('.view-button')
    expect(viewButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 编辑', () => {
    const editButton = wrapper.find('.edit-button')
    expect(editButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 删除', () => {
    const deleteButton = wrapper.find('.delete-button')
    expect(deleteButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 发布', () => {
    const publishButton = wrapper.find('.publish-button')
    expect(publishButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 导出', () => {
    const exportButton = wrapper.find('.export-button')
    expect(exportButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 分享', () => {
    const shareButton = wrapper.find('.share-button')
    expect(shareButton.exists()).toBe(true)
  })

  it('操作按钮存在 - 预览', () => {
    const previewButton = wrapper.find('.preview-button')
    expect(previewButton.exists()).toBe(true)
  })

  it('方法 - 加载报表列表', async () => {
    expect(wrapper.vm.loadReports).toBeDefined()
    await wrapper.vm.loadReports()
  })

  it('方法 - 搜索报表', async () => {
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

  it('方法 - 查看报表详情', async () => {
    expect(wrapper.vm.handleView).toBeDefined()
    wrapper.vm.handleView({ id: 1 })
  })

  it('方法 - 删除报表', async () => {
    expect(wrapper.vm.handleDelete).toBeDefined()
    await wrapper.vm.handleDelete({ id: 1 })
  })

  it('方法 - 发布报表', async () => {
    expect(wrapper.vm.handlePublish).toBeDefined()
    await wrapper.vm.handlePublish({ id: 1 })
  })

  it('方法 - 下架报表', async () => {
    expect(wrapper.vm.handleUnpublish).toBeDefined()
    await wrapper.vm.handleUnpublish({ id: 1 })
  })

  it('方法 - 导出报表', async () => {
    expect(wrapper.vm.handleExport).toBeDefined()
    await wrapper.vm.handleExport({ id: 1 })
  })

  it('方法 - 分享报表', async () => {
    expect(wrapper.vm.handleShare).toBeDefined()
    await wrapper.vm.handleShare({ id: 1 })
  })

  it('方法 - 预览报表', async () => {
    expect(wrapper.vm.handlePreview).toBeDefined()
    await wrapper.vm.handlePreview({ id: 1 })
  })

  it('方法 - 提交表单', async () => {
    expect(wrapper.vm.submitForm).toBeDefined()
  })

  it('方法 - 关闭对话框', async () => {
    expect(wrapper.vm.closeDialog).toBeDefined()
    wrapper.vm.closeDialog()
  })

  it('方法 - 选择报表模板', async () => {
    expect(wrapper.vm.selectTemplate).toBeDefined()
    wrapper.vm.selectTemplate({ id: 1 })
  })

  it('方法 - 刷新报表数据', async () => {
    expect(wrapper.vm.handleRefresh).toBeDefined()
    await wrapper.vm.handleRefresh({ id: 1 })
  })

  it('方法 - 克隆报表', async () => {
    expect(wrapper.vm.handleClone).toBeDefined()
    await wrapper.vm.handleClone({ id: 1 })
  })

  it('表单验证 - 报表名称必填', async () => {
    expect(wrapper.vm.reportFormRules).toBeDefined()
    expect(wrapper.vm.reportFormRules.reportName).toBeDefined()
  })

  it('表单验证 - 报表类型必填', async () => {
    expect(wrapper.vm.reportFormRules.reportType).toBeDefined()
  })

  it('响应式数据 - loading', () => {
    expect(typeof wrapper.vm.loading).toBe('boolean')
  })

  it('响应式数据 - reportList', () => {
    expect(Array.isArray(wrapper.vm.reportList)).toBe(true)
  })

  it('响应式数据 - pagination', () => {
    expect(typeof wrapper.vm.pagination).toBe('object')
  })

  it('响应式数据 - searchForm', () => {
    expect(typeof wrapper.vm.searchForm).toBe('object')
  })

  it('响应式数据 - reportForm', () => {
    expect(typeof wrapper.vm.reportForm).toBe('object')
  })

  it('响应式数据 - dialogVisible', () => {
    expect(typeof wrapper.vm.dialogVisible).toBe('boolean')
  })

  it('响应式数据 - previewVisible', () => {
    expect(typeof wrapper.vm.previewVisible).toBe('boolean')
  })

  it('计算属性 - 报表类型选项', () => {
    expect(wrapper.vm.reportTypeOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.reportTypeOptions)).toBe(true)
  })

  it('计算属性 - 业务域选项', () => {
    expect(wrapper.vm.businessDomainOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.businessDomainOptions)).toBe(true)
  })

  it('计算属性 - 状态选项', () => {
    expect(wrapper.vm.statusOptions).toBeDefined()
    expect(Array.isArray(wrapper.vm.statusOptions)).toBe(true)
  })

  it('样式类名正确', () => {
    expect(wrapper.classes()).toContain('bi-reports')
  })

  it('显示报表统计信息', () => {
    const statsSection = wrapper.find('.reports-stats')
    expect(statsSection.exists()).toBe(true)
  })

  it('显示最近更新时间', () => {
    expect(wrapper.text()).toContain('更新时间')
  })

  it('显示报表分类树', () => {
    const categoryTree = wrapper.find('.category-tree')
    expect(categoryTree.exists()).toBe(true)
  })

  it('显示报表模板列表', () => {
    const templateList = wrapper.find('.template-list')
    expect(templateList.exists()).toBe(true)
  })

  it('显示分享链接生成区域', () => {
    const shareLinkSection = wrapper.find('.share-link-section')
    expect(shareLinkSection.exists()).toBe(true)
  })

  it('显示报表订阅功能', () => {
    const subscriptionSection = wrapper.find('.subscription-section')
    expect(subscriptionSection.exists()).toBe(true)
  })

  it('显示报表定时发送功能', () => {
    const scheduledSection = wrapper.find('.scheduled-section')
    expect(scheduledSection.exists()).toBe(true)
  })
})
