// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/service-pricing/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Save, ArrowLeft, Plus, Trash2, Clock, AlertCircle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { getServiceById, updateServicePricing, updateServiceBookingRules, type MerchantService, type TimePeriodPrice, type BookingRules } from '@/api/merchant'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const serviceId = ref<number>(Number(route.query.id))
const loading = ref(false)
const saving = ref(false)

const service = ref<MerchantService | null>(null)

const pricingForm = ref({
  basePrice: 0,
  memberPrice: 0,
  timePeriodPrices: [] as TimePeriodPrice[]
})

const bookingRulesForm = ref({
  advanceBookingHours: 24,
  cancellationPolicy: 'free' as 'free' | 'partial' | 'non_refundable',
  cancellationFeeRate: 0,
  bookingRules: {
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
    allowSameDayBooking: false,
    restDays: [] as number[]
  } as BookingRules
})

const timePeriodDialogVisible = ref(false)
const currentTimePeriod = ref<TimePeriodPrice>({
  period: 'weekday',
  startTime: '00:00',
  endTime: '23:59',
  priceMultiplier: 1
})

const cancellationPolicyOptions = [
  { value: 'free', label: '免费取消' },
  { value: 'partial', label: '部分扣款' },
  { value: 'non_refundable', label: '不可取消' }
]

const weekDayOptions = [
  { value: 0, label: '周日' },
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' }
]

const periodOptions = [
  { value: 'weekday', label: '工作日' },
  { value: 'weekend', label: '周末' },
  { value: 'holiday', label: '节假日' }
]

const fetchServiceDetail = async () => {
  if (!serviceId.value) {
    toast.error('服务 ID 不能为空')
    return
  }
  
  loading.value = true
  try {
    const data = await getServiceById(serviceId.value)
    service.value = data
    
    pricingForm.value.basePrice = data.basePrice || data.price || 0
    pricingForm.value.memberPrice = data.memberPrice || data.price || 0
    
    if (data.timePeriodPrices) {
      try {
        pricingForm.value.timePeriodPrices = JSON.parse(data.timePeriodPrices)
      } catch (e) {
        console.error('解析时段价格失败:', e)
      }
    }
    
    if (data.advanceBookingHours !== undefined) {
      bookingRulesForm.value.advanceBookingHours = data.advanceBookingHours
    }
    if (data.cancellationPolicy) {
      bookingRulesForm.value.cancellationPolicy = data.cancellationPolicy as any
    }
    if (data.cancellationFeeRate !== undefined) {
      bookingRulesForm.value.cancellationFeeRate = data.cancellationFeeRate
    }
    if (data.bookingRules) {
      try {
        const rules = JSON.parse(data.bookingRules)
        bookingRulesForm.value.bookingRules = { ...bookingRulesForm.value.bookingRules, ...rules }
      } catch (e) {
        console.error('解析预约规则失败:', e)
      }
    }
  } catch (error) {
    toast.error('获取服务详情失败')
    console.error('获取服务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAddTimePeriod = () => {
  currentTimePeriod.value = {
    period: 'weekday',
    startTime: '00:00',
    endTime: '23:59',
    priceMultiplier: 1
  }
  timePeriodDialogVisible.value = true
}

const handleEditTimePeriod = (row: TimePeriodPrice) => {
  currentTimePeriod.value = { ...row }
  timePeriodDialogVisible.value = true
}

const handleDeleteTimePeriod = (index: number) => {
  pricingForm.value.timePeriodPrices.splice(index, 1)
}

const handleSaveTimePeriod = () => {
  const index = pricingForm.value.timePeriodPrices.findIndex(
    p => p.period === currentTimePeriod.value.period && 
         p.startTime === currentTimePeriod.value.startTime
  )
  
  if (index >= 0) {
    pricingForm.value.timePeriodPrices[index] = currentTimePeriod.value
  } else {
    pricingForm.value.timePeriodPrices.push(currentTimePeriod.value)
  }
  
  timePeriodDialogVisible.value = false
}

const handleSavePricing = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServicePricing(serviceId.value, {
      basePrice: pricingForm.value.basePrice,
      memberPrice: pricingForm.value.memberPrice,
      timePeriodPrices: pricingForm.value.timePeriodPrices
    })
    toast.success('定价策略保存成功')
  } catch (error) {
    toast.error('保存定价策略失败')
    console.error('保存定价策略失败:', error)
  } finally {
    saving.value = false
  }
}

const handleSaveBookingRules = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServiceBookingRules(serviceId.value, {
      advanceBookingHours: bookingRulesForm.value.advanceBookingHours,
      cancellationPolicy: bookingRulesForm.value.cancellationPolicy,
      cancellationFeeRate: bookingRulesForm.value.cancellationFeeRate,
      bookingRules: bookingRulesForm.value.bookingRules
    })
    toast.success('预约规则保存成功')
  } catch (error) {
    toast.error('保存预约规则失败')
    console.error('保存预约规则失败:', error)
  } finally {
    saving.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getPeriodTypeLabel = (period: string) => {
  const map: Record<string, string> = {
    weekday: '工作日',
    weekend: '周末',
    holiday: '节假日'
  }
  return map[period] || period
}

const getPeriodTypeClass = (period: string) => {
  const map: Record<string, string> = {
    weekday: 'bg-gray-100 text-gray-700',
    weekend: 'bg-yellow-100 text-yellow-700',
    holiday: 'bg-red-100 text-red-700'
  }
  return map[period] || 'bg-gray-100 text-gray-700'
}

onMounted(() => {
  fetchServiceDetail()
})

    return { __jsx: () => (
<div className={"vs-9fwg7e p-6 space-y-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<div ><CardTitle className={"text-xl"}>服务定价与预约规则</CardTitle>
<CardDescription >服务：
{service.value?.name}</CardDescription></div></div></div></CardHeader>
<CardContent className={"min-h-[400px] flex items-center justify-center"}><div className={"text-center"}>加载中...</div></CardContent>
null</Card>
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >时段价格</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >时段类型</Label>
<Select ><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(periodOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始时间</Label>
<Input type={"time"} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input type={"time"} /></div>
<div className={"space-y-2"}><Label >价格倍数</Label>
<Input type={"number"} min={"0"} max={"10"} step={"0.1"} /></div>
<div className={"space-y-2"}><Label >说明</Label>
<Input placeholder={"例如：周末高峰时段"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { timePeriodDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveTimePeriod}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
