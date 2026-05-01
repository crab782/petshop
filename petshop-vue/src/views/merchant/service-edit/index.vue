<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { useAsync, useForm } from '@/composables'
import { addService, updateService, getServiceById, type MerchantService } from '@/api/merchant'
import { Image as ImageIcon } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Label from '@/components/ui/label/Label.vue'

const route = useRoute()
const router = useRouter()

const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

const serviceId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!serviceId.value)
const pageTitle = computed(() => isEdit.value ? '编辑服务' : '添加服务')

const initialFormData = {
  name: '',
  description: '',
  price: 0,
  duration: 0,
  image: '',
  serviceType: 'other' as 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other',
  maxCapacity: 0,
  availableCapacity: 0,
  distance: 0,
  requirements: '',
  equipment: ''
}

const formErrors = ref<Record<string, string>>({})

const validate = () => {
  const errors: Record<string, string> = {}
  if (!formData.name || !formData.name.trim()) {
    errors.name = '请输入服务名称'
  } else if (formData.name.length > 100) {
    errors.name = '服务名称最多 100 个字符'
  }
  if (formData.price < 0) {
    errors.price = '价格最小为 0'
  }
  if (!formData.duration || formData.duration < 1) {
    errors.duration = '时长最少 1 分钟'
  }
  if (!formData.serviceType) {
    errors.serviceType = '请选择服务类型'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const { formData, reset: resetForm } = useForm(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = useAsync<MerchantService | null>(async () => {
  if (!serviceId.value) return null
  try {
    return await getServiceById(serviceId.value)
  } catch {
    toast.error('获取服务信息失败')
    return null
  }
})

const {
  loading: submitLoading,
  error: submitError,
  execute: executeSubmit
} = useAsync<MerchantService>(async (data: Partial<MerchantService>) => {
  if (isEdit.value && serviceId.value) {
    return await updateService(serviceId.value, data)
  }
  return await addService(data as Omit<MerchantService, 'id'>)
})

const loading = computed(() => fetchLoading.value || submitLoading.value)

const isBoardingService = computed(() => formData.serviceType === 'boarding')
const isTransportationService = computed(() => formData.serviceType === 'transportation')
const isTrainingService = computed(() => formData.serviceType === 'training')
const isFuneralService = computed(() => formData.serviceType === 'funeral')

const showCapacityFields = computed(() => isBoardingService.value)
const showDistanceField = computed(() => isTransportationService.value)
const showRequirementsField = computed(() =>
  isBoardingService.value ||
  isTransportationService.value ||
  isTrainingService.value ||
  isFuneralService.value
)
const showEquipmentField = computed(() =>
  isTransportationService.value ||
  isTrainingService.value ||
  isFuneralService.value
)

const fetchServiceData = async () => {
  if (!serviceId.value) return

  const result = await executeFetch()
  if (result) {
    resetForm({
      name: result.name || '',
      description: result.description || '',
      price: result.price || 0,
      duration: result.duration || 0,
      image: result.image || '',
      serviceType: result.serviceType || 'other',
      maxCapacity: result.maxCapacity || 0,
      availableCapacity: result.availableCapacity || 0,
      distance: result.distance || 0,
      requirements: result.requirements || '',
      equipment: result.equipment || ''
    })
  } else if (fetchError.value) {
    router.push('/merchant/services')
  }
}

const handleSubmit = async () => {
  if (!validate()) {
    toast.error('请检查表单填写是否正确')
    return
  }

  const data: Partial<MerchantService> = {
    name: formData.name,
    description: formData.description,
    price: formData.price,
    duration: formData.duration,
    image: formData.image,
    serviceType: formData.serviceType,
    maxCapacity: formData.maxCapacity,
    availableCapacity: formData.availableCapacity,
    distance: formData.distance,
    requirements: formData.requirements,
    equipment: formData.equipment
  }

  const result = await executeSubmit(data)

  if (result) {
    toast.success(isEdit.value ? '更新成功' : '添加成功')
    router.push('/merchant/services')
  } else if (submitError.value) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleCancel = () => {
  router.push('/merchant/services')
}

watch(serviceId, (newId) => {
  if (newId) {
    fetchServiceData()
  } else {
    resetForm()
  }
}, { immediate: true })

onMounted(() => {
  if (isEdit.value) {
    fetchServiceData()
  }
})
</script>

<template>
  <div class="service-edit">
    <h1 class="page-title">{{ pageTitle }}</h1>

    <Card>
      <CardContent>
        <div v-if="fetchLoading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else @submit.prevent="handleSubmit" class="service-form space-y-6 max-w-[600px]">
          <div class="space-y-2">
            <Label for="name">服务名称 <span class="text-red-500">*</span></Label>
            <Input
              id="name"
              v-model="formData.name"
              placeholder="请输入服务名称"
              maxlength="100"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-2">
            <Label for="serviceType">服务类型 <span class="text-red-500">*</span></Label>
            <select
              id="serviceType"
              v-model="formData.serviceType"
              class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.serviceType }"
            >
              <option v-for="type in serviceTypes" :key="type.value" :value="type.value">
                {{ type.label }}
              </option>
            </select>
            <p v-if="formErrors.serviceType" class="text-sm text-red-500">{{ formErrors.serviceType }}</p>
          </div>

          <div class="space-y-2">
            <Label for="description">服务描述</Label>
            <textarea
              id="description"
              v-model="formData.description"
              placeholder="请输入服务描述（选填）"
              rows="4"
              class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="loading"
            />
          </div>

          <div class="space-y-2">
            <Label for="price">价格 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Input
                id="price"
                v-model.number="formData.price"
                type="number"
                :min="0"
                :step="0.01"
                placeholder="请输入价格"
                class="w-[200px]"
                :disabled="loading"
                :class="{ 'border-red-500': formErrors.price }"
              />
              <span class="text-sm text-gray-500">元</span>
            </div>
            <p v-if="formErrors.price" class="text-sm text-red-500">{{ formErrors.price }}</p>
          </div>

          <div class="space-y-2">
            <Label for="duration">时长 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Input
                id="duration"
                v-model.number="formData.duration"
                type="number"
                :min="1"
                :step="1"
                placeholder="请输入时长"
                class="w-[200px]"
                :disabled="loading"
                :class="{ 'border-red-500': formErrors.duration }"
              />
              <span class="text-sm text-gray-500">分钟</span>
            </div>
            <p v-if="formErrors.duration" class="text-sm text-red-500">{{ formErrors.duration }}</p>
          </div>

          <template v-if="showCapacityFields">
            <div class="space-y-2">
              <Label for="maxCapacity">最大容量</Label>
              <div class="flex items-center gap-2">
                <Input
                  id="maxCapacity"
                  v-model.number="formData.maxCapacity"
                  type="number"
                  :min="0"
                  :step="1"
                  placeholder="请输入最大容量"
                  class="w-[200px]"
                  :disabled="loading"
                />
                <span class="text-sm text-gray-500">个</span>
              </div>
            </div>

            <div class="space-y-2">
              <Label for="availableCapacity">可用容量</Label>
              <div class="flex items-center gap-2">
                <Input
                  id="availableCapacity"
                  v-model.number="formData.availableCapacity"
                  type="number"
                  :min="0"
                  :step="1"
                  :max="formData.maxCapacity"
                  placeholder="请输入可用容量"
                  class="w-[200px]"
                  :disabled="loading"
                />
                <span class="text-sm text-gray-500">个</span>
              </div>
            </div>
          </template>

          <template v-if="showDistanceField">
            <div class="space-y-2">
              <Label for="distance">服务距离</Label>
              <div class="flex items-center gap-2">
                <Input
                  id="distance"
                  v-model.number="formData.distance"
                  type="number"
                  :min="0"
                  :precision="1"
                  :step="0.1"
                  placeholder="请输入服务距离"
                  class="w-[200px]"
                  :disabled="loading"
                />
                <span class="text-sm text-gray-500">公里</span>
              </div>
            </div>
          </template>

          <template v-if="showRequirementsField">
            <div class="space-y-2">
              <Label for="requirements">服务要求</Label>
              <textarea
                id="requirements"
                v-model="formData.requirements"
                placeholder="请输入服务要求（选填）"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="loading"
              />
            </div>
          </template>

          <template v-if="showEquipmentField">
            <div class="space-y-2">
              <Label for="equipment">服务设备</Label>
              <textarea
                id="equipment"
                v-model="formData.equipment"
                placeholder="请输入服务设备（选填）"
                rows="3"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="loading"
              />
            </div>
          </template>

          <div class="space-y-2">
            <Label for="image">服务图片</Label>
            <Input
              id="image"
              v-model="formData.image"
              placeholder="请输入图片 URL"
              :disabled="loading"
            />
            <div v-if="formData.image" class="mt-3">
              <div class="w-[200px] h-[150px] rounded-lg border overflow-hidden bg-gray-100 flex items-center justify-center">
                <img :src="formData.image" class="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <div class="flex gap-2 pt-4">
            <Button type="button" variant="outline" :disabled="loading" @click="handleCancel">
              取消
            </Button>
            <Button type="submit" variant="default" :loading="submitLoading" :disabled="loading">
              {{ isEdit ? '更新' : '保存' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.service-edit {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 24px 0;
}

.service-form {
  padding: 20px 0;
}
</style>
