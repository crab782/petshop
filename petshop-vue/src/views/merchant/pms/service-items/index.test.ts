import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import ServiceItems from './index.vue'
import * as serviceItemApi from '@/api/pms/serviceItem'

// Mock API
vi.mock('@/api/pms/serviceItem', () => ({
  getServiceItems: vi.fn(),
  deleteServiceItem: vi.fn(),
  batchUpdateServiceItemsStatus: vi.fn(),
  batchDeleteServiceItems: vi.fn()
}))

// Mock Element Plus Message
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn()
    }
  }
})

describe('ServiceItems', () => {
  const mockServiceItems = [
    {
      id: 1,
      merchantId: 1,
      name: '宠物洗澡',
      code: 'SVC001',
      description: '基础洗澡服务',
      type: 'grooming',
      duration: 60,
      price: 198,
      costPrice: 100,
      unit: '次',
      status: 1,
      isPopular: 1,
      images: 'https://example.com/image1.jpg',
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 2,
      merchantId: 1,
      name: '宠物美容',
      code: 'SVC002',
      description: '全身美容造型',
      type: 'grooming',
      duration: 120,
      price: 398,
      costPrice: 200,
      unit: '次',
      status: 1,
      isPopular: 0,
      createdAt: '2024-01-02T00:00:00Z'
    },
    {
      id: 3,
      merchantId: 1,
      name: '宠物医疗检查',
      code: 'SVC003',
      description: '全面身体检查',
      type: 'medical',
      duration: 30,
      price: 298,
      status: 0,
      createdAt: '2024-01-03T00:00:00Z'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(ServiceItems)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.pms-service-items').exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(ServiceItems)
    const title = wrapper.find('.page-title')
    expect(title.text()).toContain('PMS 服务项目管理')
  })

  it('loads service items on mount', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    expect(getServiceItemsMock).toHaveBeenCalledTimes(1)
  })

  it('displays service items in table', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const tableRows = wrapper.findAll('.el-table__row')
    expect(tableRows.length).toBeGreaterThan(0)
    
    const text = wrapper.text()
    expect(text).toContain('宠物洗澡')
    expect(text).toContain('SVC001')
    expect(text).toContain('¥198.00')
  })

  it('displays service type tags with correct colors', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('美容洗护')
    expect(text).toContain('医疗服务')
  })

  it('displays popular tag for popular services', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('热门')
  })

  it('handles search input', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const searchInput = wrapper.find('input[placeholder*="服务名称"]')
    await searchInput.setValue('洗澡')
    
    const inputElement = searchInput.element as HTMLInputElement
    expect(inputElement.value).toBe('洗澡')
  })

  it('filters services by keyword', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    // 模拟搜索"洗澡"
    const vm = wrapper.vm as any
    vm.keyword = '洗澡'
    await nextTick()

    const filteredText = wrapper.text()
    expect(filteredText).toContain('宠物洗澡')
    expect(filteredText).not.toContain('宠物医疗检查')
  })

  it('filters services by price range', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.minPrice = 200
    vm.maxPrice = 400
    await nextTick()

    const filteredText = wrapper.text()
    expect(filteredText).toContain('宠物美容')
    expect(filteredText).not.toContain('宠物洗澡')
  })

  it('filters services by status', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.setFilter('status', '1')
    await nextTick()

    const filteredText = wrapper.text()
    expect(filteredText).toContain('宠物洗澡')
    expect(filteredText).toContain('宠物美容')
  })

  it('filters services by service type', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.serviceTypeFilter = 'grooming'
    await nextTick()

    const filteredText = wrapper.text()
    expect(filteredText).toContain('宠物洗澡')
    expect(filteredText).toContain('宠物美容')
  })

  it('handles add service navigation', async () => {
    const wrapper = mount(ServiceItems)
    await nextTick()

    const addButton = wrapper.find('button:contains("添加服务项目")')
    expect(addButton.exists()).toBe(true)
  })

  it('handles edit service navigation', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const editButtons = wrapper.findAll('button[aria-label="编辑"]')
    expect(editButtons.length).toBeGreaterThan(0)
  })

  it('handles delete service confirmation', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const deleteServiceItemMock = vi.mocked(serviceItemApi.deleteServiceItem)
    deleteServiceItemMock.mockResolvedValue({} as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    // 模拟确认对话框
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    const deleteButton = wrapper.find('button[aria-label="删除"]')
    await deleteButton.trigger('click')
    await nextTick()

    expect(window.confirm).toHaveBeenCalled()
  })

  it('deletes service successfully', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const deleteServiceItemMock = vi.mocked(serviceItemApi.deleteServiceItem)
    deleteServiceItemMock.mockResolvedValue({} as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const serviceToDelete = mockServiceItems[0]
    await vm.handleDelete(serviceToDelete)

    expect(deleteServiceItemMock).toHaveBeenCalledWith(1)
    expect(ElMessage.success).toHaveBeenCalledWith('删除成功')
    expect(getServiceItemsMock).toHaveBeenCalledTimes(2)
  })

  it('handles status change', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const batchUpdateMock = vi.mocked(serviceItemApi.batchUpdateServiceItemsStatus)
    batchUpdateMock.mockResolvedValue({ updatedCount: 1, requestedCount: 1 } as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const service = mockServiceItems[0]
    await vm.handleStatusChange(service)

    expect(batchUpdateMock).toHaveBeenCalledWith([1], 1)
  })

  it('handles batch enable', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const batchUpdateMock = vi.mocked(serviceItemApi.batchUpdateServiceItemsStatus)
    batchUpdateMock.mockResolvedValue({ updatedCount: 2, requestedCount: 2 } as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.selectedRows = [mockServiceItems[0], mockServiceItems[1]]
    await vm.handleBatchEnable()

    expect(batchUpdateMock).toHaveBeenCalledWith([1, 2], 1)
    expect(ElMessage.success).toHaveBeenCalledWith('批量启用成功')
  })

  it('handles batch disable', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const batchUpdateMock = vi.mocked(serviceItemApi.batchUpdateServiceItemsStatus)
    batchUpdateMock.mockResolvedValue({ updatedCount: 2, requestedCount: 2 } as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.selectedRows = [mockServiceItems[0], mockServiceItems[1]]
    await vm.handleBatchDisable()

    expect(batchUpdateMock).toHaveBeenCalledWith([1, 2], 0)
    expect(ElMessage.success).toHaveBeenCalledWith('批量禁用成功')
  })

  it('handles batch delete confirmation', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)
    
    const batchDeleteMock = vi.mocked(serviceItemApi.batchDeleteServiceItems)
    batchDeleteMock.mockResolvedValue({ deletedCount: 2, ids: [1, 2] } as any)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.selectedRows = [mockServiceItems[0], mockServiceItems[1]]
    
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await vm.handleBatchDelete()

    expect(window.confirm).toHaveBeenCalled()
    expect(batchDeleteMock).toHaveBeenCalledWith([1, 2])
  })

  it('shows warning when no selection for batch operations', async () => {
    const wrapper = mount(ServiceItems)
    await nextTick()

    const vm = wrapper.vm as any
    vm.selectedRows = []
    await vm.handleBatchEnable()

    expect(ElMessage.warning).toHaveBeenCalledWith('请先选择服务项目')
  })

  it('handles reset filters', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.keyword = 'test'
    vm.minPrice = 100
    vm.maxPrice = 500
    vm.setFilter('status', '1')
    
    await nextTick()
    vm.handleReset()
    await nextTick()

    expect(vm.keyword).toBe('')
    expect(vm.minPrice).toBeUndefined()
    expect(vm.maxPrice).toBeUndefined()
  })

  it('handles pagination', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.handlePageChange(2)
    
    expect(vm.page).toBe(2)
  })

  it('handles page size change', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.handleSizeChange(20)
    
    expect(vm.pageSize).toBe(20)
    expect(vm.page).toBe(1)
  })

  it('formats price correctly', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    expect(vm.formatPrice(198)).toBe('¥198.00')
    expect(vm.formatPrice(398.5)).toBe('¥398.50')
  })

  it('formats duration correctly', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    expect(vm.formatDuration(30)).toBe('30 分钟')
    expect(vm.formatDuration(60)).toBe('1 小时')
    expect(vm.formatDuration(90)).toBe('1 小时 30 分钟')
    expect(vm.formatDuration(120)).toBe('2 小时')
  })

  it('formats date correctly', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    const date = '2024-01-15T00:00:00Z'
    expect(vm.formatDate(date)).toBeTruthy()
    expect(vm.formatDate(undefined)).toBe('-')
  })

  it('gets service type label correctly', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    expect(vm.getServiceTypeLabel('grooming')).toBe('美容洗护')
    expect(vm.getServiceTypeLabel('medical')).toBe('医疗服务')
    expect(vm.getServiceTypeLabel('boarding')).toBe('寄养服务')
    expect(vm.getServiceTypeLabel('unknown')).toBe('其他服务')
    expect(vm.getServiceTypeLabel(undefined)).toBe('其他服务')
  })

  it('navigates to manage process', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const mockRouterPush = vi.fn()
    vm.$router = { push: mockRouterPush }
    
    vm.handleManageProcess(mockServiceItems[0])
    
    expect(mockRouterPush).toHaveBeenCalledWith('/merchant/pms/service-process?serviceItemId=1')
  })

  it('navigates to manage standard', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue(mockServiceItems)

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const mockRouterPush = vi.fn()
    vm.$router = { push: mockRouterPush }
    
    vm.handleManageStandard(mockServiceItems[0])
    
    expect(mockRouterPush).toHaveBeenCalledWith('/merchant/pms/service-standard?serviceItemId=1')
  })

  it('handles API error gracefully', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
    expect(ElMessage.error).toHaveBeenCalledWith('获取服务项目列表失败')
  })

  it('has empty state when no data', async () => {
    const getServiceItemsMock = vi.mocked(serviceItemApi.getServiceItems)
    getServiceItemsMock.mockResolvedValue([])

    const wrapper = mount(ServiceItems)
    await flushPromises()
    await nextTick()

    const tableRows = wrapper.findAll('.el-table__row')
    expect(tableRows.length).toBe(0)
  })

  it('displays loading state', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    expect(vm.loading).toBe(false)
  })

  it('has correct initial form data', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    expect(vm.formData).toEqual({
      id: 0,
      name: '',
      code: '',
      description: '',
      type: 'other',
      duration: 0,
      price: 0,
      costPrice: 0,
      unit: '次',
      status: 1,
      categoryId: undefined,
      icon: '',
      images: '',
      isPopular: 0,
      sortOrder: 0
    })
  })

  it('has validation rules defined', () => {
    const wrapper = mount(ServiceItems)
    const vm = wrapper.vm as any
    
    expect(vm.rules).toBeDefined()
    expect(vm.rules.name).toBeDefined()
    expect(vm.rules.price).toBeDefined()
    expect(vm.rules.duration).toBeDefined()
  })
})
