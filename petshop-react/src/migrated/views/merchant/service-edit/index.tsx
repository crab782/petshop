// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/service-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import { addService, updateService, getServiceById, type MerchantService } from '@/api/merchant'
import { Image as ImageIcon } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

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

const { formData, reset: resetForm } = createForm(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = createAsync<MerchantService | null>(async () => {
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
} = createAsync<MerchantService>(async (data: Partial<MerchantService>) => {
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

    return { __jsx: () => (
<div className={"vs-it0x2c service-edit"}><h1 className={"page-title"}>{pageTitle.value}</h1>
<Card ><CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
