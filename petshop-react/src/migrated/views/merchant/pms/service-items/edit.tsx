// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-items/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Upload, Sparkles, X } from '@/migration/compat/icons'
import {
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  type ServiceItemCreateRequest,
  type ServiceItemUpdateRequest
} from '@/api/pms/serviceItem'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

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

    return { __jsx: () => (
<div className={"vs-tyjsyn pms-service-item-edit p-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>{isEdit.value ? '编辑服务项目' : '添加服务项目'}</h2>
<Button variant={"outline"} onClick={handleCancel}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回列表 </Button></div>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
