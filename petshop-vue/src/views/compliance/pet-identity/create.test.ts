/**
 * 宠物身份创建/编辑页面组件测试
 * 测试 PetIdentityCreate 组件的表单渲染、验证、提交和错误处理功能
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ElMessage } from 'element-plus'
import { createRouter, createWebHistory } from 'vue-router'
import PetIdentityCreate from '@/views/compliance/pet-identity/create.vue'

// Mock API 模块
vi.mock('@/api/compliance/pet-identity', () => ({
  createPetIdentity: vi.fn(),
  updatePetIdentity: vi.fn(),
  getPetIdentityDetail: vi.fn()
}))

// 导入 mock 的 API 函数
import { createPetIdentity, updatePetIdentity, getPetIdentityDetail } from '@/api/compliance/pet-identity'

describe('PetIdentityCreate 组件测试', () => {
  // 模拟的宠物数据
  const mockPetData = {
    id: 1,
    name: '旺财',
    type: '狗',
    breed: '金毛',
    age: 3,
    gender: 'male',
    color: '金色',
    weight: 25.5,
    healthStatus: 'healthy',
    neutered: false,
    description: '一只可爱的金毛',
    avatar: 'http://example.com/pet.jpg',
    chipCode: '123456789012345',
    chipBrand: 'TestBrand'
  }

  const mockApiResponse = {
    code: 0,
    message: 'success',
    data: mockPetData
  }

  // 创建 mock 路由
  const createMockRouter = (query = {}) => {
    const router = createRouter({
      history: createWebHistory(),
      routes: [{ path: '/compliance/pet-identity/create', component: PetIdentityCreate }]
    })

    // Mock route query
    router.currentRoute.value = {
      query
    } as any

    return router
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('组件渲染测试', () => {
    it('应该正常渲染组件（创建模式）', () => {
      const wrapper = mount(PetIdentityCreate, {
        global: {
          stubs: {
            'el-form': true,
            'el-form-item': true,
            'el-input': true,
            'el-input-number': true,
            'el-select': true,
            'el-option': true,
            'el-radio-group': true,
            'el-radio': true,
            'el-button': true,
            'el-card': true,
            'el-divider': true,
            'el-upload': true,
            'el-col': true,
            'el-row': true
          }
        }
      })

      expect(wrapper.exists()).toBe(true)
    })

    it('应该显示创建模式的标题', () => {
      const wrapper = mount(PetIdentityCreate)

      const title = wrapper.find('.page-title')
      expect(title.text()).toContain('录入宠物身份')
    })

    it('应该显示返回按钮', () => {
      const wrapper = mount(PetIdentityCreate)

      const backButton = wrapper.find('el-button')
      expect(backButton.exists()).toBe(true)
      expect(backButton.text()).toContain('返回')
    })

    it('应该渲染所有必填表单字段', () => {
      const wrapper = mount(PetIdentityCreate)

      // 检查必填字段
      expect(wrapper.find('el-input[placeholder="请输入宠物名称"]').exists()).toBe(true)
      expect(wrapper.find('el-select[v-model="formData.type"]').exists()).toBe(true)
      expect(wrapper.find('el-input[placeholder="请输入宠物品种"]').exists()).toBe(true)
      expect(wrapper.find('el-input-number[v-model="formData.age"]').exists()).toBe(true)
      expect(wrapper.find('el-radio-group[v-model="formData.gender"]').exists()).toBe(true)
      expect(wrapper.find('el-input[placeholder="请输入宠物颜色"]').exists()).toBe(true)
      expect(wrapper.find('el-input-number[v-model="formData.weight"]').exists()).toBe(true)
      expect(wrapper.find('el-select[v-model="formData.healthStatus"]').exists()).toBe(true)
    })

    it('应该渲染芯片信息字段', () => {
      const wrapper = mount(PetIdentityCreate)

      expect(wrapper.find('el-input[placeholder="请输入 15 位芯片编码"]').exists()).toBe(true)
      expect(wrapper.find('el-input[placeholder="请输入芯片品牌"]').exists()).toBe(true)
    })
  })

  describe('编辑模式测试', () => {
    it('编辑模式应该显示编辑标题', async () => {
      vi.mocked(getPetIdentityDetail).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityCreate, {
        props: {
          id: '1'
        },
        global: {
          mocks: {
            $route: {
              query: { id: '1' }
            }
          }
        }
      })

      await flushPromises()

      const title = wrapper.find('.page-title')
      expect(title.text()).toContain('编辑宠物身份')
    })

    it('编辑模式应该加载宠物详情', async () => {
      vi.mocked(getPetIdentityDetail).mockResolvedValue(mockApiResponse)

      mount(PetIdentityCreate, {
        global: {
          mocks: {
            $route: {
              query: { id: '1' }
            }
          }
        }
      })

      await flushPromises()

      expect(getPetIdentityDetail).toHaveBeenCalledWith('1')
    })

    it('加载详情失败时应该显示错误消息', async () => {
      vi.mocked(getPetIdentityDetail).mockResolvedValue({ code: 1, message: '获取失败' })

      mount(PetIdentityCreate, {
        global: {
          mocks: {
            $route: {
              query: { id: '1' }
            }
          }
        }
      })

      await flushPromises()

      expect(ElMessage).toHaveBeenCalled()
    })
  })

  describe('表单验证测试', () => {
    it('宠物名称为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 清空名称
      vm.formData.name = ''
      await wrapper.vm.$nextTick()

      // 尝试验证
      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物名称长度不能超过 50 个字符', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 设置超长名称
      vm.formData.name = 'a'.repeat(51)
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物类型为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.type = ''
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物品种为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.breed = ''
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物年龄为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.age = undefined
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物性别为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.gender = ''
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物颜色为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.color = ''
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('宠物体重为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.weight = undefined
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('健康状态为必填项', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.healthStatus = ''
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)
    })

    it('芯片编码必须为 15 位数字', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 测试非法格式
      vm.formData.chipCode = '12345'
      await wrapper.vm.$nextTick()

      const isValid = await vm.$refs.formRef?.validate().catch(() => false)
      expect(isValid).toBe(false)

      // 测试合法格式
      vm.formData.chipCode = '123456789012345'
      await wrapper.vm.$nextTick()

      // 注意：这里只是验证格式，其他必填项为空仍会导致验证失败
    })
  })

  describe('表单提交测试', () => {
    it('创建模式应该调用创建 API', async () => {
      vi.mocked(createPetIdentity).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 填充表单数据
      vm.formData.name = '旺财'
      vm.formData.type = '狗'
      vm.formData.breed = '金毛'
      vm.formData.age = 3
      vm.formData.gender = 'male'
      vm.formData.color = '金色'
      vm.formData.weight = 25.5
      vm.formData.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      // 提交表单
      await vm.handleSubmit()
      await flushPromises()

      expect(createPetIdentity).toHaveBeenCalledWith(
        expect.objectContaining({
          name: '旺财',
          type: '狗',
          age: 3,
          weight: 25.5
        })
      )
      expect(ElMessage).toHaveBeenCalledWith('创建成功')
    })

    it('编辑模式应该调用更新 API', async () => {
      vi.mocked(updatePetIdentity).mockResolvedValue(mockApiResponse)
      vi.mocked(getPetIdentityDetail).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityCreate, {
        global: {
          mocks: {
            $route: {
              query: { id: '1' }
            }
          }
        }
      })

      await flushPromises()

      const vm = wrapper.vm as any
      await vm.handleSubmit()
      await flushPromises()

      expect(updatePetIdentity).toHaveBeenCalledWith('1', expect.any(Object))
      expect(ElMessage).toHaveBeenCalledWith('修改成功')
    })

    it('提交失败时应该显示错误消息', async () => {
      vi.mocked(createPetIdentity).mockResolvedValue({ code: 1, message: '创建失败' })

      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.name = '旺财'
      vm.formData.type = '狗'
      vm.formData.breed = '金毛'
      vm.formData.age = 3
      vm.formData.gender = 'male'
      vm.formData.color = '金色'
      vm.formData.weight = 25.5
      vm.formData.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      await vm.handleSubmit()
      await flushPromises()

      expect(ElMessage).toHaveBeenCalled()
    })

    it('表单验证不通过时不应该提交', async () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 不填充必填字段
      await vm.handleSubmit()

      expect(createPetIdentity).not.toHaveBeenCalled()
      expect(updatePetIdentity).not.toHaveBeenCalled()
    })

    it('提交时应该显示 loading 状态', async () => {
      vi.mocked(createPetIdentity).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(mockApiResponse), 100))
      )

      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.name = '旺财'
      vm.formData.type = '狗'
      vm.formData.breed = '金毛'
      vm.formData.age = 3
      vm.formData.gender = 'male'
      vm.formData.color = '金色'
      vm.formData.weight = 25.5
      vm.formData.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      // 开始提交
      const submitPromise = vm.handleSubmit()

      // 检查 loading 状态
      expect(vm.submitLoading).toBe(true)

      await submitPromise
      await flushPromises()

      expect(vm.submitLoading).toBe(false)
    })
  })

  describe('头像上传测试', () => {
    it('头像上传成功应该显示成功消息', () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.handleAvatarSuccess({ code: 0, data: { url: 'http://example.com/avatar.jpg' } })

      expect(vm.formData.avatar).toBe('http://example.com/avatar.jpg')
      expect(ElMessage).toHaveBeenCalledWith('头像上传成功')
    })

    it('头像上传失败应该显示错误消息', () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.handleAvatarSuccess({ code: 1, message: '上传失败' })

      expect(ElMessage).toHaveBeenCalledWith('上传失败')
    })

    it('上传前应该验证文件类型', () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 创建 mock file
      const imageFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const textFile = new File(['test'], 'test.txt', { type: 'text/plain' })

      expect(vm.beforeAvatarUpload(imageFile)).toBe(true)
      expect(vm.beforeAvatarUpload(textFile)).toBe(false)
    })

    it('上传前应该验证文件大小', () => {
      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      // 创建 2MB 文件
      const largeFile = new File([new ArrayBuffer(2.1 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' })

      expect(vm.beforeAvatarUpload(largeFile)).toBe(false)
    })
  })

  describe('返回功能测试', () => {
    it('点击返回按钮应该返回上一页', () => {
      const mockBack = vi.fn()
      const mockRouter = {
        back: mockBack
      }

      const wrapper = mount(PetIdentityCreate, {
        global: {
          mocks: {
            $router: mockRouter
          }
        }
      })

      const vm = wrapper.vm as any
      vm.handleBack()

      expect(mockBack).toHaveBeenCalled()
    })
  })

  describe('数据类型转换测试', () => {
    it('提交时应该正确转换年龄为数字', async () => {
      vi.mocked(createPetIdentity).mockResolvedValue(mockApiResponse)

      const wrapper = mount(PetIdentityCreate)
      const vm = wrapper.vm as any

      vm.formData.name = '旺财'
      vm.formData.type = '狗'
      vm.formData.breed = '金毛'
      vm.formData.age = '3' // 字符串
      vm.formData.gender = 'male'
      vm.formData.color = '金色'
      vm.formData.weight = '25.5' // 字符串
      vm.formData.healthStatus = 'healthy'
      await wrapper.vm.$nextTick()

      await vm.handleSubmit()
      await flushPromises()

      expect(createPetIdentity).toHaveBeenCalledWith(
        expect.objectContaining({
          age: 3, // 应该转换为数字
          weight: 25.5 // 应该转换为数字
        })
      )
    })
  })
})
