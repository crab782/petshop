<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Upload, Sparkles, X } from 'lucide-vue-next'
import {
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  type ServiceItemCreateRequest,
  type ServiceItemUpdateRequest
} from '@/api/pms/serviceItem'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Switch from '@/components/ui/switch/Switch.vue'

const router = useRouter()
const route = useRoute()

// 表单数据
const formData = ref<ServiceItemCreateRequest & { id?: number; status?: 0 | 1 }>({
  name: '',
  code: '',
  description: '',
  type: 'other',
  duration: 60,
  price: 0,
  costPrice: 0,
  unit: '次',
  categoryId: undefined,
  icon: '',
  images: '',
  isPopular: 0,
  sortOrder: 0,
  status: 1
})

const formErrors = ref<Record<string, string>>({})
const loading = ref(false)
const isEdit = ref(false)
const imageUrl = ref('')

// 服务类型选项
const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

// 单位选项
const unitOptions = [
  { value: '次', label: '次' },
  { value: '小时', label: '小时' },
  { value: '天', label: '天' },
  { value: '套餐', label: '套餐' }
]

// 表单验证
const validateForm = (): boolean => {
  formErrors.value = {}
  let isValid = true

  if (!formData.value.name) {
    formErrors.value.name = '请输入服务名称'
    isValid = false
  } else if (formData.value.name.length < 2 || formData.value.name.length > 100) {
    formErrors.value.name = '长度在 2 到 100 个字符'
    isValid = false
  }
  if (formData.value.price < 0) {
    formErrors.value.price = '价格必须大于等于 0'
    isValid = false
  }
  if (formData.value.duration < 1) {
    formErrors.value.duration = '时长必须大于 0'
    isValid = false
  }
  if (formData.value.code && formData.value.code.length > 50) {
    formErrors.value.code = '编码长度不能超过 50 个字符'
    isValid = false
  }

  return isValid
}

// 图片上传处理
const handleImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    imageUrl.value = e.target?.result as string
    formData.value.images = imageUrl.value
  }
  reader.readAsDataURL(file)
}

// 图片移除
const handleImageRemove = () => {
  imageUrl.value = ''
  formData.value.images = ''
}

// 自动生成服务编码
const generateCode = () => {
  if (!formData.value.name) {
    toast.warning('请先输入服务名称')
    return
  }
  const prefix = formData.value.type ? formData.value.type.substring(0, 3).toUpperCase() : 'SVC'
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.random().toString(36).substring(2, 5).toUpperCase()
  formData.value.code = `${prefix}-${timestamp}-${random}`
}

// 保存服务项目
const handleSave = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    const data = {
      ...formData.value,
      images: formData.value.images || undefined,
      icon: formData.value.icon || undefined,
      categoryId: formData.value.categoryId || undefined
    }

    if (isEdit.value && formData.value.id) {
      await updateServiceItem(formData.value.id, data as ServiceItemUpdateRequest)
      toast.success('服务项目更新成功')
    } else {
      await createServiceItem(data as ServiceItemCreateRequest)
      toast.success('服务项目创建成功')
    }

    router.push('/merchant/pms/service-items')
  } catch (error) {
    toast.error(isEdit.value ? '更新服务项目失败' : '创建服务项目失败')
    console.error('保存服务项目失败:', error)
  } finally {
    loading.value = false
  }
}

// 取消并返回
const handleCancel = () => {
  router.back()
}

// 加载服务项目详情
const loadServiceItemDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  isEdit.value = true
  loading.value = true
  try {
    const detail = await getServiceItemDetail(parseInt(id))
    formData.value = {
      id: detail.id,
      name: detail.name,
      code: detail.code || '',
      description: detail.description || '',
      type: detail.type || 'other',
      duration: detail.duration,
      price: Number(detail.price),
      costPrice: detail.costPrice ? Number(detail.costPrice) : 0,
      unit: detail.unit || '次',
      categoryId: detail.categoryId || undefined,
      icon: detail.icon || '',
      images: detail.images || '',
      isPopular: detail.isPopular || 0,
      sortOrder: detail.sortOrder || 0,
      status: detail.status
    }

    if (detail.images) {
      imageUrl.value = detail.images.split(',')[0]
    }
  } catch (error) {
    toast.error('获取服务项目详情失败')
    console.error('获取服务项目详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  if (route.query.id) {
    loadServiceItemDetail()
  }
})
</script>

<template>
  <div class="pms-service-item-edit p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-900">{{ isEdit ? '编辑服务项目' : '添加服务项目' }}</h2>
      <Button variant="outline" @click="handleCancel">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回列表
      </Button>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else @submit.prevent="handleSave" class="space-y-6">
          <!-- 基本信息 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">基本信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务名称 <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.name"
                  placeholder="请输入服务名称"
                  maxlength="100"
                  :class="formErrors.name ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.name" class="text-xs text-red-500">{{ formErrors.name }}</p>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务编码</label>
                <div class="flex gap-2">
                  <Input
                    v-model="formData.code"
                    placeholder="请输入服务编码或点击生成"
                    maxlength="50"
                    class="flex-1"
                    :class="formErrors.code ? 'border-red-500' : ''"
                  />
                  <Button variant="outline" type="button" @click="generateCode">
                    <Sparkles class="h-4 w-4 mr-1" />
                    生成编码
                  </Button>
                </div>
                <p v-if="formErrors.code" class="text-xs text-red-500">{{ formErrors.code }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 mt-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务类型 <span class="text-red-500">*</span></label>
                <Select v-model="formData.type">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择服务类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in serviceTypes" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">计量单位 <span class="text-red-500">*</span></label>
                <Select v-model="formData.unit">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择计量单位" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in unitOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="space-y-2 mt-4">
              <label class="text-sm font-medium text-gray-700">服务描述</label>
              <textarea
                v-model="formData.description"
                placeholder="请输入服务描述"
                maxlength="1000"
                rows="4"
                class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              ></textarea>
            </div>
          </div>

          <!-- 价格和时间 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">价格和时间</h3>
            <div class="grid grid-cols-3 gap-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务价格 <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.price"
                  type="number"
                  :min="0"
                  step="1"
                  :class="formErrors.price ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.price" class="text-xs text-red-500">{{ formErrors.price }}</p>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">成本价格</label>
                <Input
                  v-model="formData.costPrice"
                  type="number"
                  :min="0"
                  step="1"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务时长(分钟) <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.duration"
                  type="number"
                  :min="1"
                  step="5"
                  :class="formErrors.duration ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.duration" class="text-xs text-red-500">{{ formErrors.duration }}</p>
              </div>
            </div>
          </div>

          <!-- 图片和展示 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">图片和展示</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务图标</label>
                <Input
                  v-model="formData.icon"
                  placeholder="请输入图标 URL"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">服务图片</label>
                <div class="flex items-center gap-4">
                  <label class="w-[200px] h-[150px] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-400 transition relative overflow-hidden">
                    <input type="file" accept="image/*" class="hidden" @change="handleImageChange" />
                    <img v-if="imageUrl" :src="imageUrl" class="w-full h-full object-cover rounded-lg" />
                    <Upload v-else class="h-12 w-12 text-gray-400" />
                  </label>
                  <Button v-if="imageUrl" variant="outline" size="sm" type="button" @click="handleImageRemove">
                    <X class="h-4 w-4 mr-1" />
                    移除
                  </Button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 mt-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">是否热门</label>
                <div class="flex gap-4">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" :value="1" v-model="formData.isPopular" class="text-primary" />
                    <span class="text-sm text-gray-700">是</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="radio" :value="0" v-model="formData.isPopular" class="text-primary" />
                    <span class="text-sm text-gray-700">否</span>
                  </label>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">状态</label>
                <div class="flex items-center gap-2">
                  <Switch :model-value="formData.status === 1" @update:model-value="(v) => formData.status = v ? 1 : 0" />
                  <span class="text-sm text-gray-600">{{ formData.status === 1 ? '启用' : '禁用' }}</span>
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">排序</label>
                <Input
                  v-model="formData.sortOrder"
                  type="number"
                  :min="0"
                  step="1"
                  placeholder="数字越小越靠前"
                />
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-3 pt-4 border-t">
            <Button class="bg-primary" :disabled="loading" type="submit">
              保存
            </Button>
            <Button variant="outline" type="button" @click="handleCancel">
              取消
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
