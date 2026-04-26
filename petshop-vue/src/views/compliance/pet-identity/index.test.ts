/**
 * 宠物身份列表页面组件测试
 * 测试 PetIdentityList 组件的渲染、筛选、搜索、分页和操作功能
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ElMessage, ElMessageBox } from 'element-plus'
import PetIdentityList from '@/views/compliance/pet-identity/index.vue'

// Mock API 模块
vi.mock('@/api/compliance/pet-identity', () => ({
  getPetIdentityList: vi.fn(),
  deletePetIdentity: vi.fn(),
  generateArchive: vi.fn()
}))

// Mock 路由
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}))

// 导入 mock 的 API 函数
import { getPetIdentityList, deletePetIdentity, generateArchive } from '@/api/compliance/pet-identity'

describe('PetIdentityList 组件测试', () => {
  // 模拟的宠物数据
  const mockPetList = [
    {
      id: 1,
      name: '旺财',
      type: '狗',
      breed: '金毛',
      age: 3,
      gender: 'male',
      color: '金色',
      weight: 25.5,
      healthStatus: 'healthy',
      chipCode: '123456789012345',
      avatar: 'http://example.com/pet1.jpg'
    },
    {
      id: 2,
      name: '咪咪',
      type: '猫',
      breed: '英短',
      age: 2,
      gender: 'female',
      color: '灰色',
      weight: 4.5,
      healthStatus: 'healthy',
      chipCode: '987654321098765',
      avatar: 'http://example.com/pet2.jpg'
    }
  ]

  const mockApiResponse = {
    code: 0,
    message: 'success',
    data: {
      list: mockPetList,
      total: 2
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('组件渲染测试', () => {
    it('应该正常渲染组件', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList, {
        global: {
          stubs: {
            'el-table': true,
            'el-table-column': true,
            'el-pagination': true,
            'el-card': true,
            'el-form': true,
            'el-form-item': true,
            'el-input': true,
            'el-select': true,
            'el-option': true,
            'el-button': true,
            'el-tag': true,
            'el-image': true
          }
        }
      })

      expect(wrapper.exists()).toBe(true)
    })

    it('应该显示页面标题', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)

      const title = wrapper.find('.page-title')
      expect(title.text()).toContain('宠物身份备案')
    })

    it('应该显示录入宠物身份按钮', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)

      const createButton = wrapper.find('el-button[type="primary"]')
      expect(createButton.exists()).toBe(true)
      expect(createButton.text()).toContain('录入宠物身份')
    })

    it('应该渲染搜索表单', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)

      // 检查搜索输入框
      const nameInput = wrapper.find('el-input[placeholder="请输入宠物名称"]')
      expect(nameInput.exists()).toBe(true)

      // 检查类型选择器
      const typeSelect = wrapper.find('el-select[v-model="searchForm.type"]')
      expect(typeSelect.exists()).toBe(true)
    })
  })

  describe('数据加载测试', () => {
    it('组件挂载时应该加载宠物列表', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      mount(PetIdentityList)

      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledTimes(1)
      expect(getPetIdentityList).toHaveBeenCalledWith({
        name: '',
        type: '',
        gender: '',
        healthStatus: '',
        page: 1,
        pageSize: 10
      })
    })

    it('API 调用成功时应该显示数据', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      expect(vm.petList).toHaveLength(2)
      expect(vm.pagination.total).toBe(2)
    })

    it('API 调用失败时应该显示错误消息', async () => {
      const errorMessage = { code: 1, message: '获取失败' }
      vi.mocked(getPetIdentityList).mockRejectedValue(errorMessage)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      expect(ElMessage).toHaveBeenCalled()
    })

    it('加载时应该显示 loading 状态', () => {
      vi.mocked(getPetIdentityList).mockImplementation(
        () => new Promise(() => {}) // 永远不 resolve 的 promise
      )

      const wrapper = mount(PetIdentityList)

      // 检查是否显示 loading
      expect(wrapper.find('.el-table').attributes('v-loading')).toBe('true')
    })
  })

  describe('搜索筛选功能测试', () => {
    it('应该可以输入宠物名称进行搜索', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.searchForm.name = '旺财'
      await wrapper.vm.$nextTick()

      vm.handleSearch()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          name: '旺财',
          page: 1
        })
      )
    })

    it('应该可以按宠物类型筛选', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.searchForm.type = '狗'
      await wrapper.vm.$nextTick()

      vm.handleSearch()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          type: '狗',
          page: 1
        })
      )
    })

    it('应该可以按性别筛选', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.searchForm.gender = 'male'
      await wrapper.vm.$nextTick()

      vm.handleSearch()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          gender: 'male',
          page: 1
        })
      )
    })

    it('应该可以按健康状态筛选', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.searchForm.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      vm.handleSearch()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          healthStatus: 'healthy',
          page: 1
        })
      )
    })

    it('重置按钮应该清空所有筛选条件', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.searchForm.name = '旺财'
      vm.searchForm.type = '狗'
      vm.searchForm.gender = 'male'
      vm.searchForm.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      vm.handleReset()
      await flushPromises()

      expect(vm.searchForm.name).toBe('')
      expect(vm.searchForm.type).toBe('')
      expect(vm.searchForm.gender).toBe('')
      expect(vm.searchForm.healthStatus).toBe('')
    })
  })

  describe('分页功能测试', () => {
    it('分页大小改变时应该重新加载数据', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.handleSizeChange()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 1,
          pageSize: 10
        })
      )
    })

    it('页码改变时应该重新加载数据', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.pagination.page = 2
      vm.handlePageChange()
      await flushPromises()

      expect(getPetIdentityList).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 2
        })
      )
    })
  })

  describe('操作按钮功能测试', () => {
    it('点击录入按钮应该跳转到创建页面', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const mockPush = vi.fn()
      vi.mocked('vue-router').useRouter = vi.fn().mockReturnValue({
        push: mockPush
      })

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.handleCreate()

      expect(mockPush).toHaveBeenCalledWith('/compliance/pet-identity/create')
    })

    it('点击详情按钮应该跳转到详情页面', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const mockPush = vi.fn()
      vi.mocked('vue-router').useRouter = vi.fn().mockReturnValue({
        push: mockPush
      })

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.handleViewDetail(mockPetList[0])

      expect(mockPush).toHaveBeenCalledWith('/compliance/pet-identity/detail?id=1')
    })

    it('点击编辑按钮应该跳转到编辑页面', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const mockPush = vi.fn()
      vi.mocked('vue-router').useRouter = vi.fn().mockReturnValue({
        push: mockPush
      })

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.handleEdit(mockPetList[0])

      expect(mockPush).toHaveBeenCalledWith('/compliance/pet-identity/create?id=1')
    })

    it('点击生成档案按钮应该生成档案并跳转', async () => {
      vi.mocked(generateArchive).mockResolvedValue({ code: 0, message: 'success' })

      const mockPush = vi.fn()
      vi.mocked('vue-router').useRouter = vi.fn().mockReturnValue({
        push: mockPush
      })

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      await vm.handleGenerateArchive(mockPetList[0])

      expect(generateArchive).toHaveBeenCalledWith(1)
      expect(mockPush).toHaveBeenCalledWith('/compliance/pet-identity/archive?id=1')
    })

    it('生成档案失败时应该显示错误消息', async () => {
      vi.mocked(generateArchive).mockResolvedValue({ code: 1, message: '生成失败' })

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      await vm.handleGenerateArchive(mockPetList[0])

      expect(ElMessage).toHaveBeenCalled()
    })

    it('点击删除按钮应该弹出确认框', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)
      vi.mocked(ElMessageBox.confirm).mockRejectedValue('cancel')

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      vm.handleDelete(mockPetList[0])

      expect(ElMessageBox.confirm).toHaveBeenCalled()
    })

    it('确认删除后应该调用删除 API', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)
      vi.mocked(deletePetIdentity).mockResolvedValue({ code: 0, message: 'success' })
      vi.mocked(ElMessageBox.confirm).mockResolvedValue(true)

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      await vm.handleDelete(mockPetList[0])

      expect(deletePetIdentity).toHaveBeenCalledWith(1)
      expect(getPetIdentityList).toHaveBeenCalled()
    })

    it('取消删除时不应该调用删除 API', async () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)
      vi.mocked(ElMessageBox.confirm).mockRejectedValue('cancel')

      const wrapper = mount(PetIdentityList)
      await flushPromises()

      const vm = wrapper.vm as any
      try {
        await vm.handleDelete(mockPetList[0])
      } catch (e) {
        // 忽略错误
      }

      expect(deletePetIdentity).not.toHaveBeenCalled()
    })
  })

  describe('辅助函数测试', () => {
    it('getTypeTag 应该返回正确的标签类型', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      const vm = wrapper.vm as any

      expect(vm.getTypeTag('猫')).toBe('')
      expect(vm.getTypeTag('狗')).toBe('warning')
      expect(vm.getTypeTag('其他')).toBe('info')
    })

    it('getHealthStatusTag 应该返回正确的标签颜色', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      const vm = wrapper.vm as any

      expect(vm.getHealthStatusTag('healthy')).toBe('success')
      expect(vm.getHealthStatusTag('sick')).toBe('danger')
      expect(vm.getHealthStatusTag('recovering')).toBe('warning')
    })

    it('getHealthStatusText 应该返回正确的状态文本', () => {
      vi.mocked(getPetIdentityList).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityList)
      const vm = wrapper.vm as any

      expect(vm.getHealthStatusText('healthy')).toBe('健康')
      expect(vm.getHealthStatusText('sick')).toBe('患病')
      expect(vm.getHealthStatusText('recovering')).toBe('康复中')
    })
  })
})
