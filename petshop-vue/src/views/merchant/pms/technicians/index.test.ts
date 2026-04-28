import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Technicians from './index.vue'
import * as technicianApi from '@/api/pms/technician'

// Mock API
vi.mock('@/api/pms/technician', () => ({
  getTechnicianList: vi.fn(),
  deleteTechnician: vi.fn(),
  updateTechnicianStatus: vi.fn(),
  getTechnicianStats: vi.fn(),
  approveTechnicianLeave: vi.fn(),
  getTechnicianCommission: vi.fn(),
  settleTechnicianCommission: vi.fn()
}))

// Mock Element Plus
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn()
    },
    ElMessageBox: {
      confirm: vi.fn()
    }
  }
})

describe('Technicians', () => {
  const mockTechnicians = [
    {
      id: 1,
      merchantId: 1,
      userId: 101,
      employeeNo: 'EMP001',
      name: '张技师',
      technicianType: 'technician',
      level: 'senior',
      phone: '13800138001',
      email: 'zhang@example.com',
      avatar: 'https://example.com/avatar1.jpg',
      bio: '资深宠物美容师',
      specialization: ['美容', '洗澡'],
      certificates: ['证书 A', '证书 B'],
      workStatus: 'active',
      hireDate: '2023-01-01',
      resignationDate: '',
      commissionRate: 30,
      baseSalary: 5000,
      totalServices: 150,
      totalRevenue: 75000,
      avgRating: 4.8
    },
    {
      id: 2,
      merchantId: 1,
      userId: 102,
      employeeNo: 'EMP002',
      name: '李兽医',
      technicianType: 'veterinarian',
      level: 'expert',
      phone: '13800138002',
      email: 'li@example.com',
      avatar: 'https://example.com/avatar2.jpg',
      bio: '执业兽医师',
      specialization: ['内科', '外科'],
      certificates: ['兽医资格证'],
      workStatus: 'active',
      hireDate: '2022-06-01',
      resignationDate: '',
      commissionRate: 40,
      baseSalary: 8000,
      totalServices: 200,
      totalRevenue: 120000,
      avgRating: 4.9
    },
    {
      id: 3,
      merchantId: 1,
      userId: 103,
      employeeNo: 'EMP003',
      name: '王护士',
      technicianType: 'nurse',
      level: 'intermediate',
      phone: '13800138003',
      email: 'wang@example.com',
      avatar: 'https://example.com/avatar3.jpg',
      bio: '宠物护理师',
      specialization: ['护理'],
      certificates: ['护理证'],
      workStatus: 'on_leave',
      hireDate: '2023-06-01',
      resignationDate: '',
      commissionRate: 25,
      baseSalary: 4000,
      totalServices: 80,
      totalRevenue: 32000,
      avgRating: 4.6
    },
    {
      id: 4,
      merchantId: 1,
      userId: 104,
      employeeNo: 'EMP004',
      name: '赵技师',
      technicianType: 'technician',
      level: 'junior',
      phone: '13800138004',
      email: 'zhao@example.com',
      workStatus: 'resigned',
      hireDate: '2023-01-01',
      resignationDate: '2024-01-01',
      commissionRate: 20,
      baseSalary: 3500,
      totalServices: 50,
      totalRevenue: 20000,
      avgRating: 4.3
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(Technicians)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.technicians-container').exists()).toBe(true)
  })

  it('displays stats cards', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const statCards = wrapper.findAll('.stat-card')
    expect(statCards.length).toBeGreaterThanOrEqual(3)
    
    const text = wrapper.text()
    expect(text).toContain('总人数')
    expect(text).toContain('在职人数')
    expect(text).toContain('平均评分')
  })

  it('calculates stats correctly', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    expect(vm.stats.total).toBe(4)
    expect(vm.stats.active).toBe(2)
    expect(vm.stats.avgRating).toBe('4.6')
  })

  it('displays search form', () => {
    const wrapper = mount(Technicians)
    
    const nameInput = wrapper.find('input[placeholder*="姓名"]')
    expect(nameInput.exists()).toBe(true)

    const typeSelect = wrapper.findAll('select')
    expect(typeSelect.length).toBeGreaterThan(0)
  })

  it('displays technician table', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const tableRows = wrapper.findAll('.el-table__row')
    expect(tableRows.length).toBe(4)
  })

  it('displays technician information', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('张技师')
    expect(text).toContain('EMP001')
    expect(text).toContain('李兽医')
    expect(text).toContain('王护士')
  })

  it('displays technician type tags', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('技师')
    expect(text).toContain('兽医')
    expect(text).toContain('护士')
  })

  it('displays level tags', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('高级')
    expect(text).toContain('专家')
    expect(text).toContain('中级')
    expect(text).toContain('初级')
  })

  it('displays status tags', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('在职')
    expect(text).toContain('休假')
    expect(text).toContain('离职')
  })

  it('displays rating with rate component', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('4.8')
    expect(text).toContain('4.9')
    expect(text).toContain('4.6')
  })

  it('displays add technician button', () => {
    const wrapper = mount(Technicians)
    
    const addButton = wrapper.find('button:contains("添加技师")')
    expect(addButton.exists()).toBe(true)
  })

  it('displays edit button for each technician', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const editButtons = wrapper.findAll('button:contains("编辑")')
    expect(editButtons.length).toBe(4)
  })

  it('displays stats button for each technician', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const statsButtons = wrapper.findAll('button:contains("统计")')
    expect(statsButtons.length).toBe(4)
  })

  it('handles search by name', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const nameInput = wrapper.find('input[placeholder*="姓名"]')
    await nameInput.setValue('张')
    
    const searchButton = wrapper.find('button:contains("搜索")')
    await searchButton.trigger('click')

    const vm = wrapper.vm as any
    expect(vm.searchForm.name).toBe('张')
  })

  it('handles search by type', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.searchForm.technicianType = 'technician'
    
    const searchButton = wrapper.find('button:contains("搜索")')
    await searchButton.trigger('click')

    expect(vm.searchForm.technicianType).toBe('technician')
  })

  it('handles search by level', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.searchForm.level = 'senior'
    
    const searchButton = wrapper.find('button:contains("搜索")')
    await searchButton.trigger('click')

    expect(vm.searchForm.level).toBe('senior')
  })

  it('handles search by status', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.searchForm.workStatus = 'active'
    
    const searchButton = wrapper.find('button:contains("搜索")')
    await searchButton.trigger('click')

    expect(vm.searchForm.workStatus).toBe('active')
  })

  it('handles reset', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.searchForm.name = 'test'
    vm.searchForm.technicianType = 'technician'
    vm.searchForm.level = 'senior'
    vm.searchForm.workStatus = 'active'
    
    const resetButton = wrapper.find('button:contains("重置")')
    await resetButton.trigger('click')

    expect(vm.searchForm.name).toBe('')
    expect(vm.searchForm.technicianType).toBe('')
    expect(vm.searchForm.level).toBe('')
    expect(vm.searchForm.workStatus).toBe('')
  })

  it('handles create technician navigation', async () => {
    const wrapper = mount(Technicians)
    await nextTick()

    const addButton = wrapper.find('button:contains("添加技师")')
    expect(addButton.exists()).toBe(true)
  })

  it('handles edit technician navigation', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const editButton = wrapper.find('button:contains("编辑")')
    expect(editButton.exists()).toBe(true)
  })

  it('handles view stats', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const technician = mockTechnicians[0]
    vm.handleViewStats(technician)
    await nextTick()

    expect(vm.statsDialogVisible).toBe(true)
    expect(vm.currentTechnician).toBe(technician)
  })

  it('displays stats dialog with technician details', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.handleViewStats(mockTechnicians[0])
    await nextTick()

    const dialog = wrapper.find('.el-dialog')
    expect(dialog.exists()).toBe(true)
    
    const text = wrapper.text()
    expect(text).toContain('张技师')
    expect(text).toContain('EMP001')
  })

  it('handles status change to disable', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const confirmMock = vi.mocked(ElMessageBox.confirm)
    confirmMock.mockResolvedValue({} as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const technician = mockTechnicians[0]
    await vm.handleStatusChange(technician)

    expect(confirmMock).toHaveBeenCalled()
  })

  it('handles status change to enable', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ 
      data: [{ ...mockTechnicians[0], workStatus: 'resigned' }], 
      total: 1 
    } as any)

    const confirmMock = vi.mocked(ElMessageBox.confirm)
    confirmMock.mockResolvedValue({} as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const technician = { ...mockTechnicians[0], workStatus: 'resigned' }
    await vm.handleStatusChange(technician)

    expect(confirmMock).toHaveBeenCalled()
  })

  it('handles delete technician confirmation', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const deleteMock = vi.mocked(technicianApi.deleteTechnician)
    deleteMock.mockResolvedValue({} as any)

    const confirmMock = vi.mocked(ElMessageBox.confirm)
    confirmMock.mockResolvedValue({} as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    const technician = mockTechnicians[3]
    await vm.handleDelete(technician)

    expect(confirmMock).toHaveBeenCalled()
    expect(deleteMock).toHaveBeenCalledWith(4)
  })

  it('deletes technician successfully', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const deleteMock = vi.mocked(technicianApi.deleteTechnician)
    deleteMock.mockResolvedValue({} as any)

    const confirmMock = vi.mocked(ElMessageBox.confirm)
    confirmMock.mockResolvedValue({} as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    await vm.handleDelete(mockTechnicians[3])

    expect(deleteMock).toHaveBeenCalledWith(4)
    expect(ElMessage.success).toHaveBeenCalledWith('删除成功')
    expect(getTechnicianListMock).toHaveBeenCalledTimes(2)
  })

  it('handles pagination', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    expect(vm.pagination.page).toBe(1)
    expect(vm.pagination.pageSize).toBe(10)
  })

  it('handles page size change', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const vm = wrapper.vm as any
    vm.pagination.pageSize = 20
    
    expect(vm.pagination.pageSize).toBe(20)
  })

  it('gets type label correctly', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    
    expect(vm.getTypeLabel('technician')).toBe('技师')
    expect(vm.getTypeLabel('veterinarian')).toBe('兽医')
    expect(vm.getTypeLabel('nurse')).toBe('护士')
  })

  it('gets level label correctly', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    
    expect(vm.getLevelLabel('junior')).toBe('初级')
    expect(vm.getLevelLabel('intermediate')).toBe('中级')
    expect(vm.getLevelLabel('senior')).toBe('高级')
    expect(vm.getLevelLabel('expert')).toBe('专家')
  })

  it('gets status label correctly', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    
    expect(vm.getStatusLabel('active')).toBe('在职')
    expect(vm.getStatusLabel('on_leave')).toBe('休假')
    expect(vm.getStatusLabel('resigned')).toBe('离职')
  })

  it('handles API error gracefully', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
    expect(ElMessage.error).toHaveBeenCalledWith('获取技师列表失败')
  })

  it('has empty state when no data', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: [], total: 0 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const tableRows = wrapper.findAll('.el-table__row')
    expect(tableRows.length).toBe(0)
  })

  it('displays loading state', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    expect(vm.loading).toBe(false)
  })

  it('has correct initial stats', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    
    expect(vm.stats.total).toBe(0)
    expect(vm.stats.active).toBe(0)
    expect(vm.stats.avgRating).toBe(0)
  })

  it('has correct initial search form', () => {
    const wrapper = mount(Technicians)
    const vm = wrapper.vm as any
    
    expect(vm.searchForm).toEqual({
      name: '',
      technicianType: '',
      level: '',
      workStatus: ''
    })
  })

  it('displays pagination component', () => {
    const wrapper = mount(Technicians)
    
    const pagination = wrapper.find('.pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('displays table with border and stripe', async () => {
    const getTechnicianListMock = vi.mocked(technicianApi.getTechnicianList)
    getTechnicianListMock.mockResolvedValue({ data: mockTechnicians, total: 4 } as any)

    const wrapper = mount(Technicians)
    await flushPromises()
    await nextTick()

    const table = wrapper.find('.el-table')
    expect(table.classes()).toContain('el-table--border')
    expect(table.classes()).toContain('el-table--stripe')
  })
})
