<script setup lang="ts">
import { ref, onMounted, computed, watch, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Clock, Coins, User, Phone, MapPin, Calendar, CreditCard, Home, School, Car, Phone as PhoneIcon, PhoneFilled, AlertCircle, MapPin as MapPinIcon, Star } from 'lucide-vue-next'
import { getUserPets, getMerchantInfo, type Pet as PetType, type Service, type MerchantInfo } from '@/api/user'
import { getAvailableSlots, createAppointment, payAppointment, type TimeSlot } from '@/api/appointment'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Label from '@/components/ui/label/Label.vue'
import Textarea from '@/components/ui/textarea/Textarea.vue'
import { cn } from '@/lib/utils'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const service = ref<Service | null>(null)
const merchant = ref<MerchantInfo | null>(null)
const pets = ref<PetType[]>([])

const selectedDate = ref<string>('')
const selectedTimeSlot = ref<TimeSlot | null>(null)
const selectedPetId = ref<number | null>(null)
const notes = ref('')

const timeSlots = ref<TimeSlot[]>([])
const loadingSlots = ref(false)

const showPayDialog = ref(false)
const selectedPayMethod = ref<'wechat' | 'alipay'>('wechat')
const paying = ref(false)
const appointmentId = ref<number | null>(null)

const serviceType = ref<string>('')

const serviceFormData = ref({
  boardingDays: 1,
  petSize: '',
  specialCare: '',
  trainingGoal: '',
  behaviorIssues: '',
  trainingDuration: '',
  pickupAddress: '',
  dropoffAddress: '',
  flightNumber: '',
  distance: 0,
  petAge: 0,
  funeralType: '',
  memorialPreferences: '',
  customRequirements: '',
  emergencyContact: ''
})

const petSizeOptions = [
  { value: 'small', label: '小型犬 (0-10kg)' },
  { value: 'medium', label: '中型犬 (10-20kg)' },
  { value: 'large', label: '大型犬 (20-40kg)' },
  { value: 'giant', label: '巨型犬 (40kg+)' }
]

const trainingDurationOptions = [
  { value: '1week', label: '1 周' },
  { value: '2weeks', label: '2 周' },
  { value: '1month', label: '1 个月' },
  { value: '3months', label: '3 个月' }
]

const funeralTypeOptions = [
  { value: 'euthanasia', label: '安乐死' },
  { value: 'cremation', label: '火化' },
  { value: 'memorial', label: '纪念品制作' },
  { value: 'ceremony', label: '告别仪式' }
]

const formData = computed(() => ({
  petId: selectedPetId.value,
  date: selectedDate.value,
  timeSlotId: selectedTimeSlot.value?.id,
  notes: notes.value
}))

const formErrors = ref<Record<string, string>>({})

const validateField = (field: string, value: unknown) => {
  delete formErrors.value[field]

  if (field === 'petId' && !value) {
    formErrors.value.petId = '请选择预约宠物'
  } else if (field === 'date' && !value) {
    formErrors.value.date = '请选择预约日期'
  } else if (field === 'timeSlotId' && !value) {
    formErrors.value.timeSlotId = '请选择预约时间段'
  } else if (field === 'boardingDays' && (!value || (value as number) < 1)) {
    formErrors.value.boardingDays = '寄养天数至少为 1 天'
  } else if (field === 'petSize' && !value) {
    formErrors.value.petSize = '请选择宠物体型'
  } else if (field === 'trainingGoal' && !value) {
    formErrors.value.trainingGoal = '请输入训练目标'
  } else if (field === 'behaviorIssues' && !value) {
    formErrors.value.behaviorIssues = '请描述行为问题'
  } else if (field === 'pickupAddress' && !value) {
    formErrors.value.pickupAddress = '请输入接送地址'
  } else if (field === 'dropoffAddress' && !value) {
    formErrors.value.dropoffAddress = '请输入送达地址'
  } else if (field === 'petAge' && (value as number) < 0) {
    formErrors.value.petAge = '宠物年龄不能为负数'
  } else if (field === 'funeralType' && !value) {
    formErrors.value.funeralType = '请选择服务类型'
  } else if (field === 'customRequirements' && !value) {
    formErrors.value.customRequirements = '请输入定制需求'
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}

  if (!selectedPetId.value) {
    formErrors.value.petId = '请选择预约宠物'
  }
  if (!selectedDate.value) {
    formErrors.value.date = '请选择预约日期'
  }
  if (!selectedTimeSlot.value) {
    formErrors.value.timeSlotId = '请选择预约时间段'
  }

  if (serviceType.value === 'boarding') {
    if (!serviceFormData.value.boardingDays || serviceFormData.value.boardingDays < 1) {
      formErrors.value.boardingDays = '寄养天数至少为 1 天'
    }
    if (!serviceFormData.value.petSize) {
      formErrors.value.petSize = '请选择宠物体型'
    }
  } else if (serviceType.value === 'training') {
    if (!serviceFormData.value.trainingGoal) {
      formErrors.value.trainingGoal = '请输入训练目标'
    }
    if (!serviceFormData.value.behaviorIssues) {
      formErrors.value.behaviorIssues = '请描述行为问题'
    }
  } else if (serviceType.value === 'transportation') {
    if (!serviceFormData.value.pickupAddress) {
      formErrors.value.pickupAddress = '请输入接送地址'
    }
    if (!serviceFormData.value.dropoffAddress) {
      formErrors.value.dropoffAddress = '请输入送达地址'
    }
  } else if (serviceType.value === 'funeral') {
    if (serviceFormData.value.petAge < 0) {
      formErrors.value.petAge = '宠物年龄不能为负数'
    }
    if (!serviceFormData.value.funeralType) {
      formErrors.value.funeralType = '请选择服务类型'
    }
  } else if (serviceType.value === 'other') {
    if (!serviceFormData.value.customRequirements) {
      formErrors.value.customRequirements = '请输入定制需求'
    }
  }

  return Object.keys(formErrors.value).length === 0
}

const isDateDisabled = (dateStr: string) => {
  const date = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

const fetchServiceInfo = async () => {
  const serviceData = route.query.service
  const typeFromQuery = route.query.serviceType as string

  if (serviceData) {
    try {
      service.value = JSON.parse(serviceData as string)
      serviceType.value = typeFromQuery || service.value.serviceType || service.value.category || ''
      if (service.value?.merchantId) {
        await fetchMerchantInfo(service.value.merchantId)
      }
    } catch {
      toast.error('服务信息解析失败')
      router.push('/user/services')
    }
  } else {
    toast.error('缺少服务参数')
    router.push('/user/services')
  }
}

const fetchMerchantInfo = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    merchant.value = res || null
  } catch {
    toast.error('获取商家信息失败')
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
    if (pets.value.length > 0) {
      selectedPetId.value = pets.value[0].id
    }
  } catch {
    toast.error('获取宠物列表失败')
  }
}

const fetchAvailableSlots = async (date: string) => {
  if (!service.value || !date) return

  loadingSlots.value = true
  try {
    const res = await getAvailableSlots(service.value.id, date)
    timeSlots.value = res?.slots || []
  } catch {
    toast.error('获取可用时间段失败')
    timeSlots.value = []
  } finally {
    loadingSlots.value = false
  }
}

watch(selectedDate, (newDate) => {
  if (newDate) {
    selectedTimeSlot.value = null
    fetchAvailableSlots(newDate)
  } else {
    timeSlots.value = []
    selectedTimeSlot.value = null
  }
})

const handleTimeSlotSelect = (slot: TimeSlot) => {
  if (!slot.isAvailable || slot.availableSlots <= 0) {
    toast.warning('该时间段已约满，请选择其他时间段')
    return
  }
  selectedTimeSlot.value = slot
}

const calculateDistanceFee = (distance: number) => {
  if (distance <= 5) return 0
  if (distance <= 10) return distance * 5
  return distance * 8
}

const totalPrice = computed(() => {
  if (!service.value) return 0

  let total = service.value.price

  if (serviceType.value === 'boarding' && serviceFormData.value.boardingDays > 1) {
    total = service.value.price * serviceFormData.value.boardingDays
  }

  if (serviceType.value === 'transportation' && serviceFormData.value.distance > 0) {
    total += calculateDistanceFee(serviceFormData.value.distance)
  }

  return total
})

const priceBreakdown = computed(() => {
  const breakdown: Array<{ label: string; amount: number }> = []

  if (!service.value) return breakdown

  breakdown.push({
    label: '基础价格',
    amount: service.value.price
  })

  if (serviceType.value === 'boarding' && serviceFormData.value.boardingDays > 1) {
    breakdown.push({
      label: `天数 (${serviceFormData.value.boardingDays}天)`,
      amount: service.value.price * (serviceFormData.value.boardingDays - 1)
    })
  }

  if (serviceType.value === 'transportation' && serviceFormData.value.distance > 0) {
    const distanceFee = calculateDistanceFee(serviceFormData.value.distance)
    if (distanceFee > 0) {
      breakdown.push({
        label: '距离附加费',
        amount: distanceFee
      })
    }
  }

  return breakdown
})

const handleSubmit = async () => {
  if (!validateForm()) {
    toast.warning('请完善表单信息')
    return
  }

  if (!selectedPetId.value) {
    toast.warning('请选择预约宠物')
    return
  }
  if (!selectedDate.value) {
    toast.warning('请选择预约日期')
    return
  }
  if (!selectedTimeSlot.value) {
    toast.warning('请选择预约时间段')
    return
  }

  submitting.value = true
  try {
    const serviceRequirements: any = {}

    if (serviceType.value === 'boarding') {
      serviceRequirements.boardingDays = serviceFormData.value.boardingDays
      serviceRequirements.petSize = serviceFormData.value.petSize
      serviceRequirements.specialCare = serviceFormData.value.specialCare
    } else if (serviceType.value === 'training') {
      serviceRequirements.trainingGoal = serviceFormData.value.trainingGoal
      serviceRequirements.behaviorIssues = serviceFormData.value.behaviorIssues
      serviceRequirements.trainingDuration = serviceFormData.value.trainingDuration
    } else if (serviceType.value === 'transportation') {
      serviceRequirements.pickupAddress = serviceFormData.value.pickupAddress
      serviceRequirements.dropoffAddress = serviceFormData.value.dropoffAddress
      serviceRequirements.flightNumber = serviceFormData.value.flightNumber
      serviceRequirements.distance = serviceFormData.value.distance
    } else if (serviceType.value === 'funeral') {
      serviceRequirements.petAge = serviceFormData.value.petAge
      serviceRequirements.funeralType = serviceFormData.value.funeralType
      serviceRequirements.memorialPreferences = serviceFormData.value.memorialPreferences
    } else if (serviceType.value === 'other') {
      serviceRequirements.customRequirements = serviceFormData.value.customRequirements
    }

    const appointmentData = {
      serviceId: service.value.id,
      timeSlotId: selectedTimeSlot.value.id,
      petId: selectedPetId.value,
      notes: notes.value,
      serviceType: serviceType.value,
      serviceRequirements: JSON.stringify(serviceRequirements),
      address: serviceFormData.value.pickupAddress || serviceFormData.value.dropoffAddress,
      distance: serviceFormData.value.distance > 0 ? serviceFormData.value.distance : undefined,
      emergencyContact: serviceFormData.value.emergencyContact
    }

    const res = await createAppointment(appointmentData)

    appointmentId.value = res.appointmentId
    toast.success('预约创建成功')
    showPayDialog.value = true
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || '预约失败，请稍后重试'
    toast.error(message)
  } finally {
    submitting.value = false
  }
}

const handlePay = async () => {
  if (!appointmentId.value) return

  paying.value = true
  try {
    await payAppointment(appointmentId.value, selectedPayMethod.value)
    toast.success('支付成功')
    showPayDialog.value = false
    router.push('/user/appointments')
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || '支付失败，请稍后重试'
    toast.error(message)
  } finally {
    paying.value = false
  }
}

const handleCancelPay = () => {
  showPayDialog.value = false
  router.push('/user/appointments')
}

const handleCancel = () => {
  router.back()
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '60 分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getSlotStatusClass = (slot: TimeSlot) => {
  if (!slot.isAvailable || slot.availableSlots <= 0) {
    return 'slot-disabled'
  }
  if (selectedTimeSlot.value?.id === slot.id) {
    return 'slot-selected'
  }
  return 'slot-available'
}

const getServiceTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    'boarding': '寄养服务',
    'training': '训练服务',
    'transportation': '出行服务',
    'funeral': '殡葬服务',
    'grooming': '美容服务',
    'medical': '医疗服务',
    'other': '其他服务'
  }
  return typeMap[type] || type || '宠物服务'
}

const getServiceTypeBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const typeMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'boarding': 'secondary',
    'training': 'default',
    'transportation': 'outline',
    'funeral': 'outline',
    'grooming': 'secondary',
    'medical': 'destructive',
    'other': 'outline'
  }
  return typeMap[type] || 'outline'
}

const renderStars = (rating: number) => {
  const stars = []
  const fullStars = Math.floor(rating)
  for (let i = 0; i < 5; i++) {
    stars.push(
      h(Star, { key: i, class: `h-4 w-4 ${i < fullStars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}` })
    )
  }
  return stars
}

onMounted(() => {
  loading.value = true
  Promise.all([fetchServiceInfo(), fetchPets()]).finally(() => {
    loading.value = false
  })
})
</script>

<template>
  <div class="confirm-page max-w-[900px] mx-auto p-5">
    <Card v-if="loading" class="p-12">
      <div class="flex items-center justify-center gap-2">
        <div class="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        加载中...
      </div>
    </Card>

    <Card v-else-if="!service" class="p-12">
      <div class="flex flex-col items-center gap-2 text-gray-500">
        <AlertCircle class="h-12 w-12 text-gray-300" />
        <span>加载服务信息中...</span>
      </div>
    </Card>

    <template v-else>
      <Card class="mb-5">
        <CardHeader class="border-b">
          <span class="text-lg font-bold">确认预约</span>
        </CardHeader>
        <CardContent class="pt-6">
          <div class="service-info-card mb-5">
            <h3 class="section-title text-base font-semibold text-gray-800 mb-4">服务信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">服务名称</span>
                <Badge>{{ service.name }}</Badge>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">服务价格</span>
                <span class="price text-lg font-bold text-red-500">¥{{ service.price }}</span>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">服务时长</span>
                <span class="flex items-center gap-1 text-gray-600">
                  <Clock class="h-4 w-4" />
                  {{ formatDuration(service.duration) }}
                </span>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">服务类型</span>
                <Badge :variant="getServiceTypeBadgeVariant(serviceType)">
                  {{ getServiceTypeName(serviceType) }}
                </Badge>
              </div>
              <div class="col-span-2 flex items-start gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">服务描述</span>
                <span class="text-gray-600">{{ service.description || '暂无描述' }}</span>
              </div>
            </div>
          </div>

          <div v-if="merchant" class="merchant-info-card mt-5 mb-5">
            <h3 class="section-title text-base font-semibold text-gray-800 mb-4">商家信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">商家名称</span>
                <div class="flex items-center gap-2">
                  <img
                    v-if="merchant.logo"
                    :src="merchant.logo"
                    class="w-8 h-8 rounded-full object-cover"
                    alt=""
                  />
                  <span>{{ merchant.name }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">商家评分</span>
                <div class="flex items-center gap-1">
                  <component
                    v-for="(_, i) in 5"
                    :key="i"
                    :is="Star"
                    :class="['h-4 w-4', i < (merchant.rating || 5) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300']"
                  />
                  <span class="ml-1 text-sm text-gray-600">{{ merchant.rating || 5.0 }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">联系电话</span>
                <span class="flex items-center gap-1 text-gray-600">
                  <Phone class="h-4 w-4" />
                  {{ merchant.phone || '暂无' }}
                </span>
              </div>
              <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                <span class="text-gray-500 w-24 shrink-0">商家地址</span>
                <span class="flex items-center gap-1 text-gray-600">
                  <MapPin class="h-4 w-4" />
                  {{ merchant.address || '暂无' }}
                </span>
              </div>
            </div>
          </div>

          <div class="my-6 border-t border-gray-200" />

          <div class="booking-form my-5">
            <h3 class="section-title text-base font-semibold text-gray-800 mb-4">预约信息</h3>

            <div class="form space-y-4">
              <div class="form-item">
                <Label class="mb-2">选择宠物 <span class="text-red-500">*</span></Label>
                <Select v-model="selectedPetId" @update:model-value="validateField('petId', $event)">
                  <SelectTrigger :class="{ 'border-red-500': formErrors.petId }">
                    <SelectValue placeholder="请选择预约宠物" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="pet in pets"
                      :key="pet.id"
                      :value="pet.id"
                    >
                      <div class="flex items-center gap-2">
                        <img
                          v-if="pet.avatar"
                          :src="pet.avatar"
                          class="w-7 h-7 rounded-full object-cover"
                          alt=""
                        />
                        <User v-else class="h-7 w-7 text-gray-400" />
                        <span class="font-medium">{{ pet.name }}</span>
                        <span class="text-xs text-gray-400">{{ pet.type }}</span>
                        <span v-if="pet.breed" class="text-xs text-gray-400">{{ pet.breed }}</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p v-if="formErrors.petId" class="text-xs text-red-500 mt-1">{{ formErrors.petId }}</p>
                <div v-if="pets.length === 0" class="no-pet-tip mt-2 flex items-center gap-2">
                  <span class="text-sm text-gray-400">暂无宠物，请先添加宠物</span>
                  <Button variant="link" size="sm" @click="router.push('/user/pets')">去添加</Button>
                </div>
              </div>

              <div class="form-item">
                <Label class="mb-2">预约日期 <span class="text-red-500">*</span></Label>
                <Input
                  v-model="selectedDate"
                  type="date"
                  :min="new Date().toISOString().split('T')[0]"
                  :class="{ 'border-red-500': formErrors.date }"
                  @change="validateField('date', selectedDate)"
                />
                <p v-if="formErrors.date" class="text-xs text-red-500 mt-1">{{ formErrors.date }}</p>
              </div>

              <div v-if="selectedDate" class="form-item">
                <Label class="mb-2">选择时间段 <span class="text-red-500">*</span></Label>
                <div v-if="loadingSlots" class="flex items-center justify-center py-8">
                  <div class="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                </div>
                <div v-else-if="timeSlots.length > 0" class="time-slots-grid grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  <div
                    v-for="slot in timeSlots"
                    :key="slot.id"
                    :class="['time-slot-item cursor-pointer border-2 rounded-lg p-3 text-center transition-all', getSlotStatusClass(slot)]"
                    @click="handleTimeSlotSelect(slot)"
                  >
                    <div class="slot-time text-base font-medium text-gray-800 mb-1.5">{{ slot.timeRange }}</div>
                    <div class="slot-available text-xs" :class="slot.availableSlots > 0 ? 'text-green-600' : 'text-gray-400'">
                      <template v-if="slot.availableSlots > 0">
                        剩余 {{ slot.availableSlots }} 个名额
                      </template>
                      <template v-else>
                        已约满
                      </template>
                    </div>
                  </div>
                </div>
                <div v-else class="flex items-center justify-center py-8 text-gray-400">
                  暂无可用时间段
                </div>
                <p v-if="formErrors.timeSlotId" class="text-xs text-red-500 mt-1">{{ formErrors.timeSlotId }}</p>
              </div>

              <template v-if="serviceType === 'boarding'">
                <div class="form-item">
                  <Label class="mb-2">寄养天数 <span class="text-red-500">*</span></Label>
                  <Input
                    v-model.number="serviceFormData.boardingDays"
                    type="number"
                    min="1"
                    max="365"
                    :class="{ 'border-red-500': formErrors.boardingDays }"
                    placeholder="请输入寄养天数"
                    @change="validateField('boardingDays', serviceFormData.boardingDays)"
                  />
                  <p v-if="formErrors.boardingDays" class="text-xs text-red-500 mt-1">{{ formErrors.boardingDays }}</p>
                  <div class="form-tip mt-1 text-xs text-gray-400">最少 1 天，最长 365 天</div>
                </div>

                <div class="form-item">
                  <Label class="mb-2">宠物体型 <span class="text-red-500">*</span></Label>
                  <Select v-model="serviceFormData.petSize" @update:model-value="validateField('petSize', $event)">
                    <SelectTrigger :class="{ 'border-red-500': formErrors.petSize }">
                      <SelectValue placeholder="请选择宠物体型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="option in petSizeOptions"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p v-if="formErrors.petSize" class="text-xs text-red-500 mt-1">{{ formErrors.petSize }}</p>
                  <div class="form-tip mt-1 text-xs text-gray-400">宠物体型会影响寄养空间和费用</div>
                </div>

                <div class="form-item">
                  <Label class="mb-2">特殊护理要求</Label>
                  <Textarea
                    v-model="serviceFormData.specialCare"
                    :rows="3"
                    placeholder="如有特殊护理需求请说明（如定时喂药、特殊饮食等）..."
                    maxlength="500"
                  />
                </div>
              </template>

              <template v-else-if="serviceType === 'training'">
                <div class="form-item">
                  <Label class="mb-2">训练目标 <span class="text-red-500">*</span></Label>
                  <Input
                    v-model="serviceFormData.trainingGoal"
                    placeholder="请输入训练目标（如基本服从、技能训练等）"
                    maxlength="200"
                    :class="{ 'border-red-500': formErrors.trainingGoal }"
                    @change="validateField('trainingGoal', serviceFormData.trainingGoal)"
                  />
                  <p v-if="formErrors.trainingGoal" class="text-xs text-red-500 mt-1">{{ formErrors.trainingGoal }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">行为问题描述 <span class="text-red-500">*</span></Label>
                  <Textarea
                    v-model="serviceFormData.behaviorIssues"
                    :rows="3"
                    placeholder="请详细描述宠物的行为问题（如吠叫、攻击性、分离焦虑等）..."
                    maxlength="500"
                    :class="{ 'border-red-500': formErrors.behaviorIssues }"
                    @change="validateField('behaviorIssues', serviceFormData.behaviorIssues)"
                  />
                  <p v-if="formErrors.behaviorIssues" class="text-xs text-red-500 mt-1">{{ formErrors.behaviorIssues }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">训练时长</Label>
                  <Select v-model="serviceFormData.trainingDuration">
                    <SelectTrigger>
                      <SelectValue placeholder="请选择训练时长（可选）" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="option in trainingDurationOptions"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <div class="form-tip mt-1 text-xs text-gray-400">训练时长会影响最终费用</div>
                </div>
              </template>

              <template v-else-if="serviceType === 'transportation'">
                <div class="form-item">
                  <Label class="mb-2">接送地址 <span class="text-red-500">*</span></Label>
                  <Input
                    v-model="serviceFormData.pickupAddress"
                    placeholder="请输入详细的接送地址"
                    maxlength="255"
                    :class="{ 'border-red-500': formErrors.pickupAddress }"
                    @change="validateField('pickupAddress', serviceFormData.pickupAddress)"
                  />
                  <p v-if="formErrors.pickupAddress" class="text-xs text-red-500 mt-1">{{ formErrors.pickupAddress }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">送达地址 <span class="text-red-500">*</span></Label>
                  <Input
                    v-model="serviceFormData.dropoffAddress"
                    placeholder="请输入详细的送达地址"
                    maxlength="255"
                    :class="{ 'border-red-500': formErrors.dropoffAddress }"
                    @change="validateField('dropoffAddress', serviceFormData.dropoffAddress)"
                  />
                  <p v-if="formErrors.dropoffAddress" class="text-xs text-red-500 mt-1">{{ formErrors.dropoffAddress }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">航班号</Label>
                  <Input
                    v-model="serviceFormData.flightNumber"
                    placeholder="如有航班请填写（可选）"
                    maxlength="50"
                  />
                </div>

                <div class="form-item">
                  <Label class="mb-2">预估距离</Label>
                  <Input
                    v-model.number="serviceFormData.distance"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="请输入预估距离（km）"
                  />
                  <div class="form-tip mt-1 text-xs text-gray-400">超过 5km 会收取距离附加费</div>
                </div>
              </template>

              <template v-else-if="serviceType === 'funeral'">
                <div class="form-item">
                  <Label class="mb-2">宠物年龄 <span class="text-red-500">*</span></Label>
                  <Input
                    v-model.number="serviceFormData.petAge"
                    type="number"
                    min="0"
                    step="0.5"
                    placeholder="请输入宠物年龄（岁）"
                    :class="{ 'border-red-500': formErrors.petAge }"
                    @change="validateField('petAge', serviceFormData.petAge)"
                  />
                  <p v-if="formErrors.petAge" class="text-xs text-red-500 mt-1">{{ formErrors.petAge }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">服务类型 <span class="text-red-500">*</span></Label>
                  <Select v-model="serviceFormData.funeralType" @update:model-value="validateField('funeralType', $event)">
                    <SelectTrigger :class="{ 'border-red-500': formErrors.funeralType }">
                      <SelectValue placeholder="请选择服务类型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        v-for="option in funeralTypeOptions"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.label }}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p v-if="formErrors.funeralType" class="text-xs text-red-500 mt-1">{{ formErrors.funeralType }}</p>
                </div>

                <div class="form-item">
                  <Label class="mb-2">纪念偏好</Label>
                  <Textarea
                    v-model="serviceFormData.memorialPreferences"
                    :rows="3"
                    placeholder="如有特殊纪念需求请说明（如纪念品类型、仪式要求等）..."
                    maxlength="500"
                  />
                </div>
              </template>

              <template v-else-if="serviceType === 'other'">
                <div class="form-item">
                  <Label class="mb-2">定制需求 <span class="text-red-500">*</span></Label>
                  <Textarea
                    v-model="serviceFormData.customRequirements"
                    :rows="4"
                    placeholder="请详细描述您的定制需求..."
                    maxlength="500"
                    :class="{ 'border-red-500': formErrors.customRequirements }"
                    @change="validateField('customRequirements', serviceFormData.customRequirements)"
                  />
                  <p v-if="formErrors.customRequirements" class="text-xs text-red-500 mt-1">{{ formErrors.customRequirements }}</p>
                </div>
              </template>

              <div class="form-item">
                <Label class="mb-2">紧急联系人</Label>
                <div class="relative">
                  <PhoneFilled class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    v-model="serviceFormData.emergencyContact"
                    placeholder="请输入紧急联系人姓名和电话（格式：张三 13800138000）"
                    maxlength="100"
                    class="pl-9"
                  />
                </div>
                <div class="form-tip mt-1 text-xs text-gray-400">以便在紧急情况下及时联系您</div>
              </div>

              <div class="form-item">
                <Label class="mb-2">备注信息</Label>
                <Textarea
                  v-model="notes"
                  :rows="3"
                  placeholder="如有特殊要求，请在此说明（如宠物性格、注意事项等）..."
                  maxlength="200"
                />
              </div>
            </div>
          </div>

          <div class="my-6 border-t border-gray-200" />

          <div class="fee-info my-5">
            <h3 class="section-title text-base font-semibold text-gray-800 mb-4">费用说明</h3>
            <div class="fee-card bg-gray-50 rounded-lg p-4">
              <div class="fee-detail">
                <div
                  v-for="(item, index) in priceBreakdown"
                  :key="index"
                  class="fee-row flex justify-between items-center py-2"
                >
                  <span class="fee-label text-gray-600">{{ item.label }}：</span>
                  <span class="fee-value font-medium">¥{{ item.amount.toFixed(2) }}</span>
                </div>
                <div class="my-4 border-t border-gray-200" />
                <div class="fee-row total flex justify-between items-center font-bold">
                  <span class="fee-label">合计费用：</span>
                  <span class="fee-value total-price text-2xl text-red-500">¥{{ totalPrice.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="submit-section flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200">
            <Button size="lg" @click="handleCancel">返回</Button>
            <Button
              size="lg"
              :disabled="pets.length === 0 || !selectedTimeSlot"
              :loading="submitting"
              @click="handleSubmit"
            >
              提交预约
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog v-model:open="showPayDialog" :close-on-click-modal="false" :close-on-press-escape="false">
        <DialogContent class="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>支付订单</DialogTitle>
          </DialogHeader>
          <div class="py-4">
            <div class="order-info mb-6">
              <div class="grid grid-cols-1 gap-3">
                <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                  <span class="text-gray-500 w-24 shrink-0">服务名称</span>
                  <span>{{ service?.name }}</span>
                </div>
                <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                  <span class="text-gray-500 w-24 shrink-0">预约时间</span>
                  <span>{{ selectedDate }} {{ selectedTimeSlot?.timeRange }}</span>
                </div>
                <div class="flex items-center gap-2 border-b border-gray-100 py-3">
                  <span class="text-gray-500 w-24 shrink-0">订单金额</span>
                  <span class="price text-lg font-bold text-red-500">¥{{ totalPrice.toFixed(2) }}</span>
                </div>
              </div>
            </div>

            <div class="pay-methods mt-5">
              <h4 class="pay-method-title text-sm font-semibold text-gray-800 mb-4">选择支付方式</h4>
              <div class="pay-method-group flex gap-4">
                <button
                  :class="[
                    'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                    selectedPayMethod === 'wechat' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                  ]"
                  @click="selectedPayMethod = 'wechat'"
                >
                  <div class="flex flex-col items-center gap-2">
                    <CreditCard class="h-6 w-6" style="color: #07C160" />
                    <span>微信支付</span>
                  </div>
                </button>
                <button
                  :class="[
                    'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                    selectedPayMethod === 'alipay' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  ]"
                  @click="selectedPayMethod = 'alipay'"
                >
                  <div class="flex flex-col items-center gap-2">
                    <CreditCard class="h-6 w-6" style="color: #1677FF" />
                    <span>支付宝</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="handleCancelPay">取消支付</Button>
            <Button :disabled="paying" @click="handlePay">
              <span v-if="paying" class="flex items-center gap-2">
                <div class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                支付中...
              </span>
              <span v-else>确认支付 ¥{{ totalPrice.toFixed(2) }}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </template>
  </div>
</template>

<style scoped>
.confirm-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.time-slot-item {
  border: 2px solid #dcdfe6;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.time-slot-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.slot-available {
  color: #67c23a;
}

.slot-disabled {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  cursor: not-allowed;
  opacity: 0.6;
}

.slot-disabled:hover {
  border-color: #e4e7ed;
  box-shadow: none;
}

.slot-disabled .slot-time {
  color: #c0c4cc;
}

.slot-disabled .slot-available {
  color: #c0c4cc;
}

.slot-selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.slot-selected .slot-time {
  color: #409eff;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.pay-method-item {
  transition: all 0.3s;
}

@media (max-width: 768px) {
  .confirm-page {
    padding: 10px;
  }

  .time-slots-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }

  .submit-section {
    flex-direction: column;
  }

  .submit-section .el-button {
    width: 100%;
  }

  .pay-method-group {
    flex-direction: column;
  }
}
</style>
