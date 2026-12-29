// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/appointment-confirm/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, watch, h } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Clock, Coins, User, Phone, MapPin, Calendar, CreditCard, Home, School, Car, Phone as PhoneIcon, AlertCircle, MapPin as MapPinIcon, Star } from '@/migration/compat/icons'
import { getUserPets, getMerchantInfo, type Pet as PetType, type Service, type MerchantInfo } from '@/api/user'
import { getAvailableSlots, createAppointment, payAppointment, type TimeSlot } from '@/api/appointment'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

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

    return { __jsx: () => (
<div className={"vs-b70ai9 confirm-page max-w-[900px] mx-auto p-5"}><Card className={"p-12"}><div className={"flex items-center justify-center gap-2"}><div className={"animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></Card>
null
<><Card className={"mb-5"}><CardHeader className={"border-b"}><span className={"text-lg font-bold"}>确认预约</span></CardHeader>
<CardContent className={"pt-6"}><div className={"service-info-card mb-5"}><h3 className={"section-title text-base font-semibold text-gray-800 mb-4"}>服务信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务名称</span>
<Badge >{service.value?.name}</Badge></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务价格</span>
<span className={"price text-lg font-bold text-red-500"}>¥
{service.value?.price}</span></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务时长</span>
<span className={"flex items-center gap-1 text-gray-600"}><Clock className={"h-4 w-4"} />
 
{formatDuration(service.value?.duration)}</span></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务类型</span>
<Badge variant={getServiceTypeBadgeVariant(serviceType.value)}>{getServiceTypeName(serviceType.value)}</Badge></div>
<div className={"col-span-2 flex items-start gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务描述</span>
<span className={"text-gray-600"}>{service.value?.description || '暂无描述'}</span></div></div></div>
<div className={"merchant-info-card mt-5 mb-5"}><h3 className={"section-title text-base font-semibold text-gray-800 mb-4"}>商家信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>商家名称</span>
<div className={"flex items-center gap-2"}><img className={"w-8 h-8 rounded-full object-cover"} src={merchant.value?.logo} alt={true} />
<span >{merchant.value?.name}</span></div></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>商家评分</span>
<div className={"flex items-center gap-1"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < (merchant.value?.rating || 5) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'])} />))}
<span className={"ml-1 text-sm text-gray-600"}>{merchant.value?.rating || 5.0}</span></div></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>联系电话</span>
<span className={"flex items-center gap-1 text-gray-600"}><Phone className={"h-4 w-4"} />
 
{merchant.value?.phone || '暂无'}</span></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>商家地址</span>
<span className={"flex items-center gap-1 text-gray-600"}><MapPin className={"h-4 w-4"} />
 
{merchant.value?.address || '暂无'}</span></div></div></div>
<div className={"my-6 border-t border-gray-200"} />
<div className={"booking-form my-5"}><h3 className={"section-title text-base font-semibold text-gray-800 mb-4"}>预约信息</h3>
<div className={"form space-y-4"}><div className={"form-item"}><Label className={"mb-2"}>选择宠物 
<span className={"text-red-500"}>*</span></Label>
<Select onValueChange={(v) => { validateField('petId', v) }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.value?.petId })}><SelectValue placeholder={"请选择预约宠物"} /></SelectTrigger>
<SelectContent >{(pets.value)?.map((pet) => (<SelectItem key={pet.id} value={pet.id}><div className={"flex items-center gap-2"}><img className={"w-7 h-7 rounded-full object-cover"} src={pet.avatar} alt={true} />
null
<span className={"font-medium"}>{pet.name}</span>
<span className={"text-xs text-gray-400"}>{pet.type}</span>
<span className={"text-xs text-gray-400"}>{pet.breed}</span></div></SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.petId}</p>
<div className={"no-pet-tip mt-2 flex items-center gap-2"}><span className={"text-sm text-gray-400"}>暂无宠物，请先添加宠物</span>
<Button variant={"link"} size={"sm"} onClick={(e) => { router.push('/user/pets') }}>去添加</Button></div></div>
<div className={"form-item"}><Label className={"mb-2"}>预约日期 
<span className={"text-red-500"}>*</span></Label>
<Input type={"date"} min={new Date().toISOString().split('T')[0]} onChange={(e) => { validateField('date', selectedDate.value) }} className={cn("", { 'border-red-500': formErrors.value?.date })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.date}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>选择时间段 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center justify-center py-8"}><div className={"animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"} /></div>
null
null
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.timeSlotId}</p></div>
<><div className={"form-item"}><Label className={"mb-2"}>寄养天数 
<span className={"text-red-500"}>*</span></Label>
<Input type={"number"} min={"1"} max={"365"} placeholder={"请输入寄养天数"} onChange={(e) => { validateField('boardingDays', serviceFormData.value?.boardingDays) }} className={cn("", { 'border-red-500': formErrors.value?.boardingDays })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.boardingDays}</p>
<div className={"form-tip mt-1 text-xs text-gray-400"}>最少 1 天，最长 365 天</div></div>
<div className={"form-item"}><Label className={"mb-2"}>宠物体型 
<span className={"text-red-500"}>*</span></Label>
<Select onValueChange={(v) => { validateField('petSize', v) }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.value?.petSize })}><SelectValue placeholder={"请选择宠物体型"} /></SelectTrigger>
<SelectContent >{(petSizeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.petSize}</p>
<div className={"form-tip mt-1 text-xs text-gray-400"}>宠物体型会影响寄养空间和费用</div></div>
<div className={"form-item"}><Label className={"mb-2"}>特殊护理要求</Label>
<Textarea rows={3} placeholder={"如有特殊护理需求请说明（如定时喂药、特殊饮食等）..."} maxLength={"500"} /></div></>
<><div className={"form-item"}><Label className={"mb-2"}>训练目标 
<span className={"text-red-500"}>*</span></Label>
<Input placeholder={"请输入训练目标（如基本服从、技能训练等）"} maxLength={"200"} onChange={(e) => { validateField('trainingGoal', serviceFormData.value?.trainingGoal) }} className={cn("", { 'border-red-500': formErrors.value?.trainingGoal })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.trainingGoal}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>行为问题描述 
<span className={"text-red-500"}>*</span></Label>
<Textarea rows={3} placeholder={"请详细描述宠物的行为问题（如吠叫、攻击性、分离焦虑等）..."} maxLength={"500"} onChange={(e) => { validateField('behaviorIssues', serviceFormData.value?.behaviorIssues) }} className={cn("", { 'border-red-500': formErrors.value?.behaviorIssues })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.behaviorIssues}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>训练时长</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择训练时长（可选）"} /></SelectTrigger>
<SelectContent >{(trainingDurationOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<div className={"form-tip mt-1 text-xs text-gray-400"}>训练时长会影响最终费用</div></div></>
<><div className={"form-item"}><Label className={"mb-2"}>接送地址 
<span className={"text-red-500"}>*</span></Label>
<Input placeholder={"请输入详细的接送地址"} maxLength={"255"} onChange={(e) => { validateField('pickupAddress', serviceFormData.value?.pickupAddress) }} className={cn("", { 'border-red-500': formErrors.value?.pickupAddress })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.pickupAddress}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>送达地址 
<span className={"text-red-500"}>*</span></Label>
<Input placeholder={"请输入详细的送达地址"} maxLength={"255"} onChange={(e) => { validateField('dropoffAddress', serviceFormData.value?.dropoffAddress) }} className={cn("", { 'border-red-500': formErrors.value?.dropoffAddress })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.dropoffAddress}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>航班号</Label>
<Input placeholder={"如有航班请填写（可选）"} maxLength={"50"} /></div>
<div className={"form-item"}><Label className={"mb-2"}>预估距离</Label>
<Input type={"number"} min={"0"} step={"0.5"} placeholder={"请输入预估距离（km）"} />
<div className={"form-tip mt-1 text-xs text-gray-400"}>超过 5km 会收取距离附加费</div></div></>
<><div className={"form-item"}><Label className={"mb-2"}>宠物年龄 
<span className={"text-red-500"}>*</span></Label>
<Input type={"number"} min={"0"} step={"0.5"} placeholder={"请输入宠物年龄（岁）"} onChange={(e) => { validateField('petAge', serviceFormData.value?.petAge) }} className={cn("", { 'border-red-500': formErrors.value?.petAge })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.petAge}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>服务类型 
<span className={"text-red-500"}>*</span></Label>
<Select onValueChange={(v) => { validateField('funeralType', v) }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.value?.funeralType })}><SelectValue placeholder={"请选择服务类型"} /></SelectTrigger>
<SelectContent >{(funeralTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.funeralType}</p></div>
<div className={"form-item"}><Label className={"mb-2"}>纪念偏好</Label>
<Textarea rows={3} placeholder={"如有特殊纪念需求请说明（如纪念品类型、仪式要求等）..."} maxLength={"500"} /></div></>
<><div className={"form-item"}><Label className={"mb-2"}>定制需求 
<span className={"text-red-500"}>*</span></Label>
<Textarea rows={4} placeholder={"请详细描述您的定制需求..."} maxLength={"500"} onChange={(e) => { validateField('customRequirements', serviceFormData.value?.customRequirements) }} className={cn("", { 'border-red-500': formErrors.value?.customRequirements })} />
<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.customRequirements}</p></div></>
<div className={"form-item"}><Label className={"mb-2"}>紧急联系人</Label>
<div className={"relative"}><ElCompat __tag="PhoneFilled"></ElCompat>
<Input className={"pl-9"} placeholder={"请输入紧急联系人姓名和电话（格式：张三 13800138000）"} maxLength={"100"} /></div>
<div className={"form-tip mt-1 text-xs text-gray-400"}>以便在紧急情况下及时联系您</div></div>
<div className={"form-item"}><Label className={"mb-2"}>备注信息</Label>
<Textarea rows={3} placeholder={"如有特殊要求，请在此说明（如宠物性格、注意事项等）..."} maxLength={"200"} /></div></div></div>
<div className={"my-6 border-t border-gray-200"} />
<div className={"fee-info my-5"}><h3 className={"section-title text-base font-semibold text-gray-800 mb-4"}>费用说明</h3>
<div className={"fee-card bg-gray-50 rounded-lg p-4"}><div className={"fee-detail"}>{(priceBreakdown.value)?.map((item, index) => (<div className={"fee-row flex justify-between items-center py-2"} key={index}><span className={"fee-label text-gray-600"}>{item.label}
：</span>
<span className={"fee-value font-medium"}>¥
{item.amount.toFixed(2)}</span></div>))}
<div className={"my-4 border-t border-gray-200"} />
<div className={"fee-row total flex justify-between items-center font-bold"}><span className={"fee-label"}>合计费用：</span>
<span className={"fee-value total-price text-2xl text-red-500"}>¥
{totalPrice.value?.toFixed(2)}</span></div></div></div></div>
<div className={"submit-section flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200"}><Button size={"lg"} onClick={handleCancel}>返回</Button>
<Button size={"lg"} disabled={pets.value?.length === 0 || !selectedTimeSlot.value} loading={submitting.value} onClick={handleSubmit}> 提交预约 </Button></div></CardContent></Card>
<Dialog closeOnClickModal={false} closeOnPressEscape={false}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >支付订单</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"order-info mb-6"}><div className={"grid grid-cols-1 gap-3"}><div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>服务名称</span>
<span >{service.value?.name}</span></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>预约时间</span>
<span >{selectedDate.value}
 
{selectedTimeSlot.value?.timeRange}</span></div>
<div className={"flex items-center gap-2 border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>订单金额</span>
<span className={"price text-lg font-bold text-red-500"}>¥
{totalPrice.value?.toFixed(2)}</span></div></div></div>
<div className={"pay-methods mt-5"}><h4 className={"pay-method-title text-sm font-semibold text-gray-800 mb-4"}>选择支付方式</h4>
<div className={"pay-method-group flex gap-4"}><button onClick={(e) => { selectedPayMethod.value = 'wechat' }} className={cn("", [
                    'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                    selectedPayMethod.value === 'wechat' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                  ])}><div className={"flex flex-col items-center gap-2"}><CreditCard className={"h-6 w-6"} style={["color: #07C160"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span >微信支付</span></div></button>
<button onClick={(e) => { selectedPayMethod.value = 'alipay' }} className={cn("", [
                    'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                    selectedPayMethod.value === 'alipay' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  ])}><div className={"flex flex-col items-center gap-2"}><CreditCard className={"h-6 w-6"} style={["color: #1677FF"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span >支付宝</span></div></button></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={handleCancelPay}>取消支付</Button>
<Button disabled={paying.value} onClick={handlePay}><span className={"flex items-center gap-2"}><div className={"animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"} />
 支付中... </span>
null</Button></DialogFooter></DialogContent></Dialog></></div>
    ) }
  })
  return __vm.__jsx()
}
