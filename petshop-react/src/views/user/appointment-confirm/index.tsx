import { useEffect, useMemo, useState , useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertCircle,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Star,
  User,
} from 'lucide-react'
import {
  createAppointment,
  getAvailableSlots,
  payAppointment,
  type TimeSlot,
} from '@/api/appointment'
import {
  getMerchantInfoById,
  getUserPets,
  type MerchantInfo,
  type Pet,
  type Service,
} from '@/api/user'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'
import './appointment-confirm.css'

interface ServiceFormData {
  boardingDays: number
  petSize: string
  specialCare: string
  trainingGoal: string
  behaviorIssues: string
  trainingDuration: string
  pickupAddress: string
  dropoffAddress: string
  flightNumber: string
  distance: number
  petAge: number
  funeralType: string
  memorialPreferences: string
  customRequirements: string
  emergencyContact: string
}

const INITIAL_SERVICE_FORM: ServiceFormData = {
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
  emergencyContact: '',
}

const petSizeOptions = [
  { value: 'small', label: '小型犬 (0-10kg)' },
  { value: 'medium', label: '中型犬 (10-20kg)' },
  { value: 'large', label: '大型犬 (20-40kg)' },
  { value: 'giant', label: '巨型犬 (40kg+)' },
]

const trainingDurationOptions = [
  { value: '1week', label: '1 周' },
  { value: '2weeks', label: '2 周' },
  { value: '1month', label: '1 个月' },
  { value: '3months', label: '3 个月' },
]

const funeralTypeOptions = [
  { value: 'euthanasia', label: '安乐死' },
  { value: 'cremation', label: '火化' },
  { value: 'memorial', label: '纪念品制作' },
  { value: 'ceremony', label: '告别仪式' },
]

const NONE = '__none__'

const formatDuration = (minutes?: number) => {
  if (!minutes) return '60 分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getServiceTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    boarding: '寄养服务',
    training: '训练服务',
    transportation: '出行服务',
    funeral: '殡葬服务',
    grooming: '美容服务',
    medical: '医疗服务',
    other: '其他服务',
  }
  return typeMap[type] || type || '宠物服务'
}

const getServiceTypeBadgeVariant = (
  type: string
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const typeMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    boarding: 'secondary',
    training: 'default',
    transportation: 'outline',
    funeral: 'outline',
    grooming: 'secondary',
    medical: 'destructive',
    other: 'outline',
  }
  return typeMap[type] || 'outline'
}

const calculateDistanceFee = (distance: number) => {
  if (distance <= 5) return 0
  if (distance <= 10) return distance * 5
  return distance * 8
}

const renderStars = (rating: number) =>
  Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={cn(
        'h-4 w-4',
        i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
      )}
    />
  ))

const AppointmentConfirmPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [service, setService] = useState<Service | null>(null)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [pets, setPets] = useState<Pet[]>([])

  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null)
  const [selectedPetId, setSelectedPetId] = useState<number | null>(null)
  const [notes, setNotes] = useState('')

  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)

  const [showPayDialog, setShowPayDialog] = useState(false)
  const [selectedPayMethod, setSelectedPayMethod] = useState<'wechat' | 'alipay'>('wechat')
  const [paying, setPaying] = useState(false)
  const [appointmentId, setAppointmentId] = useState<number | null>(null)

  const [serviceType, setServiceType] = useState('')
  const [serviceFormData, setServiceFormData] = useState<ServiceFormData>(INITIAL_SERVICE_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const updateFormField = <K extends keyof ServiceFormData>(field: K, value: ServiceFormData[K]) => {
    setServiceFormData((prev) => ({ ...prev, [field]: value }))
    validateField(field, value)
  }

  const validateField = (field: string, value: unknown) => {
    setFormErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      if (field === 'petId' && !value) next.petId = '请选择预约宠物'
      else if (field === 'date' && !value) next.date = '请选择预约日期'
      else if (field === 'timeSlotId' && !value) next.timeSlotId = '请选择预约时间段'
      else if (field === 'boardingDays' && (!value || (value as number) < 1))
        next.boardingDays = '寄养天数至少为 1 天'
      else if (field === 'petSize' && !value) next.petSize = '请选择宠物体型'
      else if (field === 'trainingGoal' && !value) next.trainingGoal = '请输入训练目标'
      else if (field === 'behaviorIssues' && !value) next.behaviorIssues = '请描述行为问题'
      else if (field === 'pickupAddress' && !value) next.pickupAddress = '请输入接送地址'
      else if (field === 'dropoffAddress' && !value) next.dropoffAddress = '请输入送达地址'
      else if (field === 'petAge' && (value as number) < 0) next.petAge = '宠物年龄不能为负数'
      else if (field === 'funeralType' && !value) next.funeralType = '请选择服务类型'
      else if (field === 'customRequirements' && !value)
        next.customRequirements = '请输入定制需求'
      return next
    })
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!selectedPetId) errors.petId = '请选择预约宠物'
    if (!selectedDate) errors.date = '请选择预约日期'
    if (!selectedTimeSlot) errors.timeSlotId = '请选择预约时间段'

    if (serviceType === 'boarding') {
      if (!serviceFormData.boardingDays || serviceFormData.boardingDays < 1)
        errors.boardingDays = '寄养天数至少为 1 天'
      if (!serviceFormData.petSize) errors.petSize = '请选择宠物体型'
    } else if (serviceType === 'training') {
      if (!serviceFormData.trainingGoal) errors.trainingGoal = '请输入训练目标'
      if (!serviceFormData.behaviorIssues) errors.behaviorIssues = '请描述行为问题'
    } else if (serviceType === 'transportation') {
      if (!serviceFormData.pickupAddress) errors.pickupAddress = '请输入接送地址'
      if (!serviceFormData.dropoffAddress) errors.dropoffAddress = '请输入送达地址'
    } else if (serviceType === 'funeral') {
      if (serviceFormData.petAge < 0) errors.petAge = '宠物年龄不能为负数'
      if (!serviceFormData.funeralType) errors.funeralType = '请选择服务类型'
    } else if (serviceType === 'other') {
      if (!serviceFormData.customRequirements)
        errors.customRequirements = '请输入定制需求'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const fetchMerchantInfo = async (merchantId: number) => {
    try {
      const res = await getMerchantInfoById(merchantId)
      setMerchant(res || null)
    } catch {
      toast.error('获取商家信息失败')
    }
  }

  const fetchServiceInfo = async () => {
    const serviceData = searchParams.get('service')
    const typeFromQuery = searchParams.get('serviceType') || ''

    if (!serviceData) {
      toast.error('缺少服务参数')
      navigate('/user/services/list', { replace: true })
      return
    }

    try {
      const parsed = JSON.parse(serviceData) as Service
      if (!parsed || typeof parsed !== 'object' || !parsed.id) throw new Error('invalid service')
      setService(parsed)
      setServiceType(typeFromQuery || parsed.serviceType || parsed.category || '')
      if (parsed?.merchantId) {
        await fetchMerchantInfo(parsed.merchantId)
      }
    } catch {
      toast.error('服务信息解析失败')
      navigate('/user/services/list', { replace: true })
    }
  }
  const fetchServiceInfoRef = useRef(fetchServiceInfo)
  fetchServiceInfoRef.current = fetchServiceInfo

  const fetchPets = async () => {
    try {
      const res = await getUserPets()
      const list = res || []
      setPets(list)
      if (list.length > 0) setSelectedPetId(list[0].id)
    } catch {
      toast.error('获取宠物列表失败')
    }
  }
  const fetchPetsRef = useRef(fetchPets)
  fetchPetsRef.current = fetchPets

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      fetchServiceInfoRef.current().catch(() => undefined),
      fetchPetsRef.current().catch(() => undefined),
    ]).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedDate || !service) {
      setTimeSlots([])
      setSelectedTimeSlot(null)
      return
    }

    let active = true
    setSelectedTimeSlot(null)
    setLoadingSlots(true)
    getAvailableSlots(service.id, selectedDate)
      .then((res) => {
        if (active) setTimeSlots(Array.isArray(res) ? res : (res as { slots?: TimeSlot[] } | null)?.slots || [])
      })
      .catch(() => {
        toast.error('获取可用时间段失败')
        if (active) setTimeSlots([])
      })
      .finally(() => {
        if (active) setLoadingSlots(false)
      })
    return () => {
      active = false
    }
  }, [selectedDate, service])

  const isSlotAvailable = (slot: TimeSlot) => {
    const enabled = slot.available ?? slot.isAvailable ?? true
    return enabled && (slot.availableSlots == null || slot.availableSlots > 0)
  }

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    if (!isSlotAvailable(slot)) {
      toast.warning('该时间段已约满，请选择其他时间段')
      return
    }
    setSelectedTimeSlot(slot)
    validateField('timeSlotId', slot.id)
  }

  const priceBreakdown = useMemo(() => {
    const breakdown: Array<{ label: string; amount: number }> = []
    if (!service) return breakdown

    breakdown.push({ label: '基础价格', amount: service.price })

    if (serviceType === 'boarding' && serviceFormData.boardingDays > 1) {
      breakdown.push({
        label: `天数 (${serviceFormData.boardingDays}天)`,
        amount: service.price * (serviceFormData.boardingDays - 1),
      })
    }

    if (serviceType === 'transportation' && serviceFormData.distance > 0) {
      const distanceFee = calculateDistanceFee(serviceFormData.distance)
      if (distanceFee > 0) breakdown.push({ label: '距离附加费', amount: distanceFee })
    }
    return breakdown
  }, [service, serviceType, serviceFormData.boardingDays, serviceFormData.distance])

  const totalPrice = useMemo(() => {
    if (!service) return 0
    let total = service.price

    if (serviceType === 'boarding' && serviceFormData.boardingDays > 1) {
      total = service.price * serviceFormData.boardingDays
    }
    if (serviceType === 'transportation' && serviceFormData.distance > 0) {
      total += calculateDistanceFee(serviceFormData.distance)
    }
    return total
  }, [service, serviceType, serviceFormData.boardingDays, serviceFormData.distance])

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.warning('请完善表单信息')
      return
    }
    if (!selectedPetId) {
      toast.warning('请选择预约宠物')
      return
    }
    if (!selectedDate) {
      toast.warning('请选择预约日期')
      return
    }
    if (!selectedTimeSlot) {
      toast.warning('请选择预约时间段')
      return
    }
    if (!service) return

    setSubmitting(true)
    try {
      const serviceRequirements: Record<string, unknown> = {}

      if (serviceType === 'boarding') {
        serviceRequirements.boardingDays = serviceFormData.boardingDays
        serviceRequirements.petSize = serviceFormData.petSize
        serviceRequirements.specialCare = serviceFormData.specialCare
      } else if (serviceType === 'training') {
        serviceRequirements.trainingGoal = serviceFormData.trainingGoal
        serviceRequirements.behaviorIssues = serviceFormData.behaviorIssues
        serviceRequirements.trainingDuration = serviceFormData.trainingDuration
      } else if (serviceType === 'transportation') {
        serviceRequirements.pickupAddress = serviceFormData.pickupAddress
        serviceRequirements.dropoffAddress = serviceFormData.dropoffAddress
        serviceRequirements.flightNumber = serviceFormData.flightNumber
        serviceRequirements.distance = serviceFormData.distance
      } else if (serviceType === 'funeral') {
        serviceRequirements.petAge = serviceFormData.petAge
        serviceRequirements.funeralType = serviceFormData.funeralType
        serviceRequirements.memorialPreferences = serviceFormData.memorialPreferences
      } else if (serviceType === 'other') {
        serviceRequirements.customRequirements = serviceFormData.customRequirements
      }

      const appointmentData = {
        serviceId: service.id,
        timeSlotId: selectedTimeSlot.id,
        petId: selectedPetId,
        remark: notes || undefined,
        serviceType,
        serviceRequirements,
        address: serviceFormData.pickupAddress || serviceFormData.dropoffAddress,
        distance: serviceFormData.distance > 0 ? serviceFormData.distance : undefined,
        emergencyContact: serviceFormData.emergencyContact,
      }

      const res = await createAppointment(appointmentData)
      setAppointmentId(res?.appointmentId ? Number(res.appointmentId) : null)
      toast.success('预约创建成功')
      setShowPayDialog(true)
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string }
      toast.error(err?.response?.data?.message || err?.message || '预约失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePay = async () => {
    if (!appointmentId) return

    setPaying(true)
    try {
      await payAppointment(appointmentId, selectedPayMethod)
      toast.success('支付成功')
      setShowPayDialog(false)
      navigate('/user/appointments')
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string }
      toast.error(err?.response?.data?.message || err?.message || '支付失败，请稍后重试')
    } finally {
      setPaying(false)
    }
  }

  const handleCancelPay = () => {
    setShowPayDialog(false)
    navigate('/user/appointments')
  }

  const handleCancel = () => {
    navigate(-1)
  }

  const getSlotStatusClass = (slot: TimeSlot) => {
    if (!isSlotAvailable(slot)) return 'slot-disabled'
    if (selectedTimeSlot?.id === slot.id) return 'slot-selected'
    return 'slot-available'
  }

  return (
    <div className="confirm-page max-w-[900px] mx-auto p-5">
      {loading ? (
        <Card className="p-12">
          <div className="flex items-center justify-center gap-2">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
            加载中...
          </div>
        </Card>
      ) : !service ? (
        <Card className="p-12">
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <AlertCircle className="h-12 w-12 text-gray-300" />
            <span>加载服务信息中...</span>
          </div>
        </Card>
      ) : (
        <>
          <Card className="mb-5">
            <CardHeader className="border-b">
              <span className="text-lg font-bold">确认预约</span>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="service-info-card mb-5">
                <h3 className="section-title text-base font-semibold text-gray-800 mb-4">
                  服务信息
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务名称</span>
                    <Badge>{service.name}</Badge>
                  </div>
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务价格</span>
                    <span className="price text-lg font-bold text-red-500">¥{service.price}</span>
                  </div>
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务时长</span>
                    <span className="flex items-center gap-1 text-gray-600">
                      <Clock className="h-4 w-4" />
                      {formatDuration(service.duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务类型</span>
                    <Badge variant={getServiceTypeBadgeVariant(serviceType)}>
                      {getServiceTypeName(serviceType)}
                    </Badge>
                  </div>
                  <div className="col-span-2 flex items-start gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务描述</span>
                    <span className="text-gray-600">{service.description || '暂无描述'}</span>
                  </div>
                </div>
              </div>

              {merchant && (
                <div className="merchant-info-card mt-5 mb-5">
                  <h3 className="section-title text-base font-semibold text-gray-800 mb-4">
                    商家信息
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                      <span className="text-gray-500 w-24 shrink-0">商家名称</span>
                      <div className="flex items-center gap-2">
                        {merchant.logo && (
                          <img
                            src={merchant.logo}
                            className="w-8 h-8 rounded-full object-cover"
                            alt=""
                          />
                        )}
                        <span>{merchant.name}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                      <span className="text-gray-500 w-24 shrink-0">商家评分</span>
                      <div className="flex items-center gap-1">
                        {renderStars(merchant.rating || 5)}
                        <span className="ml-1 text-sm text-gray-600">
                          {merchant.rating || 5.0}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                      <span className="text-gray-500 w-24 shrink-0">联系电话</span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <Phone className="h-4 w-4" />
                        {merchant.phone || '暂无'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                      <span className="text-gray-500 w-24 shrink-0">商家地址</span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <MapPin className="h-4 w-4" />
                        {merchant.address || '暂无'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="my-6 border-t border-gray-200" />

              <div className="booking-form my-5">
                <h3 className="section-title text-base font-semibold text-gray-800 mb-4">
                  预约信息
                </h3>

                <div className="form space-y-4">
                  <div className="form-item">
                    <Label className="mb-2">
                      选择宠物 <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={selectedPetId ? String(selectedPetId) : undefined}
                      onValueChange={(value) => {
                        const petId = Number(value)
                        setSelectedPetId(petId)
                        validateField('petId', petId)
                      }}
                    >
                      <SelectTrigger className={cn(formErrors.petId && 'border-red-500')}>
                        <SelectValue placeholder="请选择预约宠物" />
                      </SelectTrigger>
                      <SelectContent>
                        {pets.map((pet) => (
                          <SelectItem key={pet.id} value={String(pet.id)}>
                            <div className="flex items-center gap-2">
                              {pet.avatar ? (
                                <img
                                  src={pet.avatar}
                                  className="w-7 h-7 rounded-full object-cover"
                                  alt=""
                                />
                              ) : (
                                <User className="h-7 w-7 text-gray-400" />
                              )}
                              <span className="font-medium">{pet.name}</span>
                              <span className="text-xs text-gray-400">{pet.type}</span>
                              {pet.breed && (
                                <span className="text-xs text-gray-400">{pet.breed}</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.petId && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.petId}</p>
                    )}
                    {pets.length === 0 && (
                      <div className="no-pet-tip mt-2 flex items-center gap-2">
                        <span className="text-sm text-gray-400">暂无宠物，请先添加宠物</span>
                        <Button variant="link" size="sm" onClick={() => navigate('/user/pets')}>
                          去添加
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="form-item">
                    <Label className="mb-2" htmlFor="appointment-date">
                      预约日期 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="appointment-date"
                      type="date"
                      value={selectedDate}
                      min={new Date().toISOString().split('T')[0]}
                      className={cn(formErrors.date && 'border-red-500')}
                      onChange={(e) => {
                        setSelectedDate(e.target.value)
                        validateField('date', e.target.value)
                      }}
                    />
                    {formErrors.date && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.date}</p>
                    )}
                  </div>

                  {selectedDate && (
                    <div className="form-item">
                      <Label className="mb-2">
                        选择时间段 <span className="text-red-500">*</span>
                      </Label>
                      {loadingSlots ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                        </div>
                      ) : timeSlots.length > 0 ? (
                        <div className="time-slots-grid grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                          {timeSlots.map((slot) => (
                            <div
                              key={slot.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => handleTimeSlotSelect(slot)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  handleTimeSlotSelect(slot)
                                }
                              }}
                              className={cn(
                                'time-slot-item cursor-pointer border-2 rounded-lg p-3 text-center transition-all',
                                getSlotStatusClass(slot)
                              )}
                            >
                              <div className="slot-time text-base font-medium text-gray-800 mb-1.5">
                                {slot.timeRange}
                              </div>
                              <div
                                className={cn(
                                  'slot-available text-xs',
                                  isSlotAvailable(slot) ? 'text-green-600' : 'text-gray-400'
                                )}
                              >
                                {isSlotAvailable(slot)
                                  ? `剩余 ${slot.availableSlots ?? 0} 个名额`
                                  : '已约满'}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-8 text-gray-400">
                          暂无可用时间段
                        </div>
                      )}
                      {formErrors.timeSlotId && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.timeSlotId}</p>
                      )}
                    </div>
                  )}

                  {serviceType === 'boarding' && (
                    <>
                      <div className="form-item">
                        <Label className="mb-2" htmlFor="boarding-days">
                          寄养天数 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="boarding-days"
                          type="number"
                          min={1}
                          max={365}
                          value={serviceFormData.boardingDays}
                          className={cn(formErrors.boardingDays && 'border-red-500')}
                          placeholder="请输入寄养天数"
                          onChange={(e) =>
                            updateFormField('boardingDays', Number(e.target.value))
                          }
                        />
                        {formErrors.boardingDays && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.boardingDays}
                          </p>
                        )}
                        <div className="form-tip mt-1 text-xs text-gray-400">
                          最少 1 天，最长 365 天
                        </div>
                      </div>

                      <div className="form-item">
                        <Label className="mb-2">宠物体型 <span className="text-red-500">*</span></Label>
                        <Select
                          value={serviceFormData.petSize || undefined}
                          onValueChange={(value) => updateFormField('petSize', value)}
                        >
                          <SelectTrigger className={cn(formErrors.petSize && 'border-red-500')}>
                            <SelectValue placeholder="请选择宠物体型" />
                          </SelectTrigger>
                          <SelectContent>
                            {petSizeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formErrors.petSize && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.petSize}</p>
                        )}
                        <div className="form-tip mt-1 text-xs text-gray-400">
                          宠物体型会影响寄养空间和费用
                        </div>
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="special-care">
                          特殊护理要求
                        </Label>
                        <Textarea
                          id="special-care"
                          rows={3}
                          maxLength={500}
                          value={serviceFormData.specialCare}
                          placeholder="如有特殊护理需求请说明（如定时喂药、特殊饮食等）..."
                          onChange={(e) =>
                            setServiceFormData((prev) => ({
                              ...prev,
                              specialCare: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </>
                  )}

                  {serviceType === 'training' && (
                    <>
                      <div className="form-item">
                        <Label className="mb-2" htmlFor="training-goal">
                          训练目标 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="training-goal"
                          maxLength={200}
                          value={serviceFormData.trainingGoal}
                          className={cn(formErrors.trainingGoal && 'border-red-500')}
                          placeholder="请输入训练目标（如基本服从、技能训练等）"
                          onChange={(e) =>
                            updateFormField('trainingGoal', e.target.value)
                          }
                        />
                        {formErrors.trainingGoal && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.trainingGoal}
                          </p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="behavior-issues">
                          行为问题描述 <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                          id="behavior-issues"
                          rows={3}
                          maxLength={500}
                          value={serviceFormData.behaviorIssues}
                          className={cn(formErrors.behaviorIssues && 'border-red-500')}
                          placeholder="请详细描述宠物的行为问题（如吠叫、攻击性、分离焦虑等）..."
                          onChange={(e) =>
                            updateFormField('behaviorIssues', e.target.value)
                          }
                        />
                        {formErrors.behaviorIssues && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.behaviorIssues}
                          </p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2">训练时长</Label>
                        <Select
                          value={serviceFormData.trainingDuration || undefined}
                          onValueChange={(value) =>
                            setServiceFormData((prev) => ({
                              ...prev,
                              trainingDuration: value === NONE ? '' : value,
                            }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="请选择训练时长（可选）" />
                          </SelectTrigger>
                          <SelectContent>
                            {trainingDurationOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="form-tip mt-1 text-xs text-gray-400">
                          训练时长会影响最终费用
                        </div>
                      </div>
                    </>
                  )}

                  {serviceType === 'transportation' && (
                    <>
                      <div className="form-item">
                        <Label className="mb-2" htmlFor="pickup-address">
                          接送地址 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="pickup-address"
                          maxLength={255}
                          value={serviceFormData.pickupAddress}
                          className={cn(formErrors.pickupAddress && 'border-red-500')}
                          placeholder="请输入详细的接送地址"
                          onChange={(e) =>
                            updateFormField('pickupAddress', e.target.value)
                          }
                        />
                        {formErrors.pickupAddress && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.pickupAddress}
                          </p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="dropoff-address">
                          送达地址 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="dropoff-address"
                          maxLength={255}
                          value={serviceFormData.dropoffAddress}
                          className={cn(formErrors.dropoffAddress && 'border-red-500')}
                          placeholder="请输入详细的送达地址"
                          onChange={(e) =>
                            updateFormField('dropoffAddress', e.target.value)
                          }
                        />
                        {formErrors.dropoffAddress && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.dropoffAddress}
                          </p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="flight-number">
                          航班号
                        </Label>
                        <Input
                          id="flight-number"
                          maxLength={50}
                          value={serviceFormData.flightNumber}
                          placeholder="如有航班请填写（可选）"
                          onChange={(e) =>
                            setServiceFormData((prev) => ({
                              ...prev,
                              flightNumber: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="distance">
                          预估距离
                        </Label>
                        <Input
                          id="distance"
                          type="number"
                          min={0}
                          step={0.5}
                          value={serviceFormData.distance}
                          placeholder="请输入预估距离（km）"
                          onChange={(e) =>
                            setServiceFormData((prev) => ({
                              ...prev,
                              distance: Number(e.target.value),
                            }))
                          }
                        />
                        <div className="form-tip mt-1 text-xs text-gray-400">
                          超过 5km 会收取距离附加费
                        </div>
                      </div>
                    </>
                  )}

                  {serviceType === 'funeral' && (
                    <>
                      <div className="form-item">
                        <Label className="mb-2" htmlFor="pet-age">
                          宠物年龄 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="pet-age"
                          type="number"
                          min={0}
                          step={0.5}
                          value={serviceFormData.petAge}
                          className={cn(formErrors.petAge && 'border-red-500')}
                          placeholder="请输入宠物年龄（岁）"
                          onChange={(e) => updateFormField('petAge', Number(e.target.value))}
                        />
                        {formErrors.petAge && (
                          <p className="text-xs text-red-500 mt-1">{formErrors.petAge}</p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2">服务类型 <span className="text-red-500">*</span></Label>
                        <Select
                          value={serviceFormData.funeralType || undefined}
                          onValueChange={(value) => updateFormField('funeralType', value)}
                        >
                          <SelectTrigger className={cn(formErrors.funeralType && 'border-red-500')}>
                            <SelectValue placeholder="请选择服务类型" />
                          </SelectTrigger>
                          <SelectContent>
                            {funeralTypeOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formErrors.funeralType && (
                          <p className="text-xs text-red-500 mt-1">
                            {formErrors.funeralType}
                          </p>
                        )}
                      </div>

                      <div className="form-item">
                        <Label className="mb-2" htmlFor="memorial-preferences">
                          纪念偏好
                        </Label>
                        <Textarea
                          id="memorial-preferences"
                          rows={3}
                          maxLength={500}
                          value={serviceFormData.memorialPreferences}
                          placeholder="如有特殊纪念需求请说明（如纪念品类型、仪式要求等）..."
                          onChange={(e) =>
                            setServiceFormData((prev) => ({
                              ...prev,
                              memorialPreferences: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </>
                  )}

                  {serviceType === 'other' && (
                    <div className="form-item">
                      <Label className="mb-2" htmlFor="custom-requirements">
                        定制需求 <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="custom-requirements"
                        rows={4}
                        maxLength={500}
                        value={serviceFormData.customRequirements}
                        className={cn(formErrors.customRequirements && 'border-red-500')}
                        placeholder="请详细描述您的定制需求..."
                        onChange={(e) =>
                          updateFormField('customRequirements', e.target.value)
                        }
                      />
                      {formErrors.customRequirements && (
                        <p className="text-xs text-red-500 mt-1">
                          {formErrors.customRequirements}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="form-item">
                    <Label className="mb-2" htmlFor="emergency-contact">
                      紧急联系人
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="emergency-contact"
                        maxLength={100}
                        className="pl-9"
                        value={serviceFormData.emergencyContact}
                        placeholder="请输入紧急联系人姓名和电话（格式：张三 13800138000）"
                        onChange={(e) =>
                          setServiceFormData((prev) => ({
                            ...prev,
                            emergencyContact: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="form-tip mt-1 text-xs text-gray-400">
                      以便在紧急情况下及时联系您
                    </div>
                  </div>

                  <div className="form-item">
                    <Label className="mb-2" htmlFor="appointment-notes">
                      备注信息
                    </Label>
                    <Textarea
                      id="appointment-notes"
                      rows={3}
                      maxLength={200}
                      value={notes}
                      placeholder="如有特殊要求，请在此说明（如宠物性格、注意事项等）..."
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="my-6 border-t border-gray-200" />

              <div className="fee-info my-5">
                <h3 className="section-title text-base font-semibold text-gray-800 mb-4">
                  费用说明
                </h3>
                <div className="fee-card bg-gray-50 rounded-lg p-4">
                  <div className="fee-detail">
                    {priceBreakdown.map((item, index) => (
                      <div
                        key={index}
                        className="fee-row flex justify-between items-center py-2"
                      >
                        <span className="fee-label text-gray-600">{item.label}：</span>
                        <span className="fee-value font-medium">
                          ¥{item.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="my-4 border-t border-gray-200" />
                    <div className="fee-row total flex justify-between items-center font-bold">
                      <span className="fee-label">合计费用：</span>
                      <span className="fee-value total-price text-2xl text-red-500">
                        ¥{totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="submit-section flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200">
                <Button size="lg" onClick={handleCancel}>
                  返回
                </Button>
                <Button
                  size="lg"
                  disabled={pets.length === 0 || !selectedTimeSlot}
                  loading={submitting}
                  onClick={handleSubmit}
                >
                  提交预约
                </Button>
              </div>
            </CardContent>
          </Card>

          <Dialog
            open={showPayDialog}
            onOpenChange={(open) => {
              if (!open && !paying) handleCancelPay()
            }}
          >
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>支付订单</DialogTitle>
              </DialogHeader>
            <div className="py-4">
              <div className="order-info mb-6">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">服务名称</span>
                    <span>{service?.name}</span>
                  </div>
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">预约时间</span>
                    <span>
                      {selectedDate} {selectedTimeSlot?.timeRange}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 border-b border-gray-100 py-3">
                    <span className="text-gray-500 w-24 shrink-0">订单金额</span>
                    <span className="price text-lg font-bold text-red-500">
                      ¥{totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pay-methods mt-5">
                <h4 className="pay-method-title text-sm font-semibold text-gray-800 mb-4">
                  选择支付方式
                </h4>
                <div className="pay-method-group flex gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPayMethod('wechat')}
                    className={cn(
                      'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                      selectedPayMethod === 'wechat'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="h-6 w-6" style={{ color: '#07C160' }} />
                      <span>微信支付</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPayMethod('alipay')}
                    className={cn(
                      'pay-method-item flex-1 border-2 rounded-lg p-4 cursor-pointer transition-all',
                      selectedPayMethod === 'alipay'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="h-6 w-6" style={{ color: '#1677FF' }} />
                      <span>支付宝</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
              <DialogFooter>
                <Button variant="outline" onClick={handleCancelPay}>
                  取消支付
                </Button>
                <Button disabled={paying} onClick={handlePay}>
                  {paying ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      支付中...
                    </span>
                  ) : (
                    `确认支付 ¥${totalPrice.toFixed(2)}`
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  )
}

export default AppointmentConfirmPage
