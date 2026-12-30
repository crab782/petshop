// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/service-pricing/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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
const route = useRoute()
const router = useRouter()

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
{service.value ? (<CardDescription >服务：
{service.value?.name}</CardDescription>) : null}</div></div></div></CardHeader>
{loading.value ? (<CardContent className={"min-h-[400px] flex items-center justify-center"}><div className={"text-center"}>加载中...</div></CardContent>) : ((service.value ? (<CardContent className={"space-y-8"}><div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>服务信息</h3>
<div className={"grid grid-cols-3 gap-4 p-4 border rounded-lg"}><div ><div className={"text-sm text-gray-500"}>服务名称</div>
<div className={"font-medium"}>{service.value?.name}</div></div>
<div ><div className={"text-sm text-gray-500"}>服务类型</div>
<div className={"font-medium"}>{service.value?.serviceType || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>基础价格</div>
<div className={"font-medium"}>¥
{(service.value?.price || 0).toFixed(2)}</div></div></div></div>
<Separator  />
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>定价策略</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >基础价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={pricingForm.value?.basePrice ?? ''} onChange={(e) => { pricingForm.value.basePrice = e.target?.value ?? e }} min={"0"} step={"1"} />
<span className={"text-sm text-gray-500"}>服务的标准价格</span></div></div>
<div className={"space-y-2"}><Label >会员价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={pricingForm.value?.memberPrice ?? ''} onChange={(e) => { pricingForm.value.memberPrice = e.target?.value ?? e }} min={"0"} step={"1"} />
<span className={"text-sm text-gray-500"}>会员专享价格，建议低于基础价格</span></div></div>
<div className={"space-y-2"}><Label >时段价格</Label>
<div className={"space-y-2"}><Button size={"sm"} onClick={handleAddTimePeriod}><Plus className={"w-4 h-4 mr-2"} />
 添加时段 </Button>
<div className={"border rounded-lg overflow-hidden mt-2"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>时段类型</TableHead>
<TableHead className={"w-24"}>开始时间</TableHead>
<TableHead className={"w-24"}>结束时间</TableHead>
<TableHead className={"w-24"}>价格倍数</TableHead>
<TableHead >说明</TableHead>
<TableHead className={"w-32"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(pricingForm.value?.timePeriodPrices)?.map((row, index) => (<TableRow key={index}><TableCell ><span className={cn("", ['px-2 py-1 rounded text-xs font-medium', getPeriodTypeClass(row.period)])}>{getPeriodTypeLabel(row.period)}</span></TableCell>
<TableCell >{row.startTime}</TableCell>
<TableCell >{row.endTime}</TableCell>
<TableCell >{row.priceMultiplier}
x</TableCell>
<TableCell >{row.description}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEditTimePeriod(row) }}>编辑</Button>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteTimePeriod(index) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></TableCell></TableRow>))}
{pricingForm.value?.timePeriodPrices.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"6"}>暂无时段价格</TableCell></TableRow>) : null}</TableBody></Table></div></div></div>
<div className={"flex items-center gap-2"}><Button disabled={saving.value} onClick={handleSavePricing}><Save className={"w-4 h-4 mr-2"} />
 
{saving.value ? '保存中...' : '保存定价策略'}</Button></div></div></div>
<Separator  />
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>预约规则</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >提前预约时间 (小时)</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.advanceBookingHours ?? ''} onChange={(e) => { bookingRulesForm.value.advanceBookingHours = e.target?.value ?? e }} min={"0"} max={"720"} />
<span className={"text-sm text-gray-500"}>用户需提前多久预约</span></div></div>
<div className={"space-y-2"}><Label >取消政策</Label>
<Select value={bookingRulesForm.value?.cancellationPolicy} onValueChange={(v) => { bookingRulesForm.value.cancellationPolicy = v }}><SelectTrigger className={"w-[200px]"}><SelectValue  /></SelectTrigger>
<SelectContent >{(cancellationPolicyOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
{bookingRulesForm.value?.cancellationPolicy === 'partial' ? (<div className={"space-y-2"}><Label >取消费率</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.cancellationFeeRate ?? ''} onChange={(e) => { bookingRulesForm.value.cancellationFeeRate = e.target?.value ?? e }} min={"0"} max={"1"} step={"0.1"} />
<span className={"text-sm text-gray-500"}>取消时收取的费用比例（0-1）</span></div></div>) : null}
<div className={"space-y-2"}><Label >最小提前预约 (小时)</Label>
<Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.bookingRules.minAdvanceHours ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.minAdvanceHours = e.target?.value ?? e }} min={"0"} max={"168"} /></div>
<div className={"space-y-2"}><Label >最大提前预约 (天)</Label>
<Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.bookingRules.maxAdvanceDays ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.maxAdvanceDays = e.target?.value ?? e }} min={"1"} max={"365"} /></div>
<div className={"flex items-center justify-between space-y-0"}><Label >允许当天预约</Label>
<Switch modelValue={bookingRulesForm.value?.bookingRules.allowSameDayBooking} onUpdate={(v) => { bookingRulesForm.value.bookingRules.allowSameDayBooking = v }} /></div>
<div className={"space-y-2"}><Label >休息日</Label>
<div className={"flex flex-wrap gap-2"}>{(weekDayOptions)?.map((day) => (<label className={"flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50"} key={day.value}><input className={"rounded"} type={"checkbox"} value={day.value} value={bookingRulesForm.value?.bookingRules.restDays ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.restDays = e.target.checked }} />
 
{day.label}</label>))}</div></div>
<div className={"flex items-center gap-2"}><Button disabled={saving.value} onClick={handleSaveBookingRules}><Save className={"w-4 h-4 mr-2"} />
 
{saving.value ? '保存中...' : '保存预约规则'}</Button></div></div></div></CardContent>) : null))}
{service.value ? (<CardContent className={"space-y-8"}><div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>服务信息</h3>
<div className={"grid grid-cols-3 gap-4 p-4 border rounded-lg"}><div ><div className={"text-sm text-gray-500"}>服务名称</div>
<div className={"font-medium"}>{service.value?.name}</div></div>
<div ><div className={"text-sm text-gray-500"}>服务类型</div>
<div className={"font-medium"}>{service.value?.serviceType || '-'}</div></div>
<div ><div className={"text-sm text-gray-500"}>基础价格</div>
<div className={"font-medium"}>¥
{(service.value?.price || 0).toFixed(2)}</div></div></div></div>
<Separator  />
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>定价策略</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >基础价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={pricingForm.value?.basePrice ?? ''} onChange={(e) => { pricingForm.value.basePrice = e.target?.value ?? e }} min={"0"} step={"1"} />
<span className={"text-sm text-gray-500"}>服务的标准价格</span></div></div>
<div className={"space-y-2"}><Label >会员价格</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={pricingForm.value?.memberPrice ?? ''} onChange={(e) => { pricingForm.value.memberPrice = e.target?.value ?? e }} min={"0"} step={"1"} />
<span className={"text-sm text-gray-500"}>会员专享价格，建议低于基础价格</span></div></div>
<div className={"space-y-2"}><Label >时段价格</Label>
<div className={"space-y-2"}><Button size={"sm"} onClick={handleAddTimePeriod}><Plus className={"w-4 h-4 mr-2"} />
 添加时段 </Button>
<div className={"border rounded-lg overflow-hidden mt-2"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>时段类型</TableHead>
<TableHead className={"w-24"}>开始时间</TableHead>
<TableHead className={"w-24"}>结束时间</TableHead>
<TableHead className={"w-24"}>价格倍数</TableHead>
<TableHead >说明</TableHead>
<TableHead className={"w-32"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(pricingForm.value?.timePeriodPrices)?.map((row, index) => (<TableRow key={index}><TableCell ><span className={cn("", ['px-2 py-1 rounded text-xs font-medium', getPeriodTypeClass(row.period)])}>{getPeriodTypeLabel(row.period)}</span></TableCell>
<TableCell >{row.startTime}</TableCell>
<TableCell >{row.endTime}</TableCell>
<TableCell >{row.priceMultiplier}
x</TableCell>
<TableCell >{row.description}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEditTimePeriod(row) }}>编辑</Button>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteTimePeriod(index) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></TableCell></TableRow>))}
{pricingForm.value?.timePeriodPrices.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"6"}>暂无时段价格</TableCell></TableRow>) : null}</TableBody></Table></div></div></div>
<div className={"flex items-center gap-2"}><Button disabled={saving.value} onClick={handleSavePricing}><Save className={"w-4 h-4 mr-2"} />
 
{saving.value ? '保存中...' : '保存定价策略'}</Button></div></div></div>
<Separator  />
<div className={"space-y-4"}><h3 className={"text-lg font-semibold"}>预约规则</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >提前预约时间 (小时)</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.advanceBookingHours ?? ''} onChange={(e) => { bookingRulesForm.value.advanceBookingHours = e.target?.value ?? e }} min={"0"} max={"720"} />
<span className={"text-sm text-gray-500"}>用户需提前多久预约</span></div></div>
<div className={"space-y-2"}><Label >取消政策</Label>
<Select value={bookingRulesForm.value?.cancellationPolicy} onValueChange={(v) => { bookingRulesForm.value.cancellationPolicy = v }}><SelectTrigger className={"w-[200px]"}><SelectValue  /></SelectTrigger>
<SelectContent >{(cancellationPolicyOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
{bookingRulesForm.value?.cancellationPolicy === 'partial' ? (<div className={"space-y-2"}><Label >取消费率</Label>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.cancellationFeeRate ?? ''} onChange={(e) => { bookingRulesForm.value.cancellationFeeRate = e.target?.value ?? e }} min={"0"} max={"1"} step={"0.1"} />
<span className={"text-sm text-gray-500"}>取消时收取的费用比例（0-1）</span></div></div>) : null}
<div className={"space-y-2"}><Label >最小提前预约 (小时)</Label>
<Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.bookingRules.minAdvanceHours ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.minAdvanceHours = e.target?.value ?? e }} min={"0"} max={"168"} /></div>
<div className={"space-y-2"}><Label >最大提前预约 (天)</Label>
<Input className={"w-[200px]"} type={"number"} value={bookingRulesForm.value?.bookingRules.maxAdvanceDays ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.maxAdvanceDays = e.target?.value ?? e }} min={"1"} max={"365"} /></div>
<div className={"flex items-center justify-between space-y-0"}><Label >允许当天预约</Label>
<Switch modelValue={bookingRulesForm.value?.bookingRules.allowSameDayBooking} onUpdate={(v) => { bookingRulesForm.value.bookingRules.allowSameDayBooking = v }} /></div>
<div className={"space-y-2"}><Label >休息日</Label>
<div className={"flex flex-wrap gap-2"}>{(weekDayOptions)?.map((day) => (<label className={"flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50"} key={day.value}><input className={"rounded"} type={"checkbox"} value={day.value} value={bookingRulesForm.value?.bookingRules.restDays ?? ''} onChange={(e) => { bookingRulesForm.value.bookingRules.restDays = e.target.checked }} />
 
{day.label}</label>))}</div></div>
<div className={"flex items-center gap-2"}><Button disabled={saving.value} onClick={handleSaveBookingRules}><Save className={"w-4 h-4 mr-2"} />
 
{saving.value ? '保存中...' : '保存预约规则'}</Button></div></div></div></CardContent>) : null}</Card>
<Dialog open={timePeriodDialogVisible.value} onOpenChange={(v) => { timePeriodDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >时段价格</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >时段类型</Label>
<Select value={currentTimePeriod.value?.period} onValueChange={(v) => { currentTimePeriod.value.period = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(periodOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始时间</Label>
<Input value={currentTimePeriod.value?.startTime ?? ''} onChange={(e) => { currentTimePeriod.value.startTime = e.target?.value ?? e }} type={"time"} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input value={currentTimePeriod.value?.endTime ?? ''} onChange={(e) => { currentTimePeriod.value.endTime = e.target?.value ?? e }} type={"time"} /></div>
<div className={"space-y-2"}><Label >价格倍数</Label>
<Input type={"number"} value={currentTimePeriod.value?.priceMultiplier ?? ''} onChange={(e) => { currentTimePeriod.value.priceMultiplier = e.target?.value ?? e }} min={"0"} max={"10"} step={"0.1"} /></div>
<div className={"space-y-2"}><Label >说明</Label>
<Input value={currentTimePeriod.value?.description ?? ''} onChange={(e) => { currentTimePeriod.value.description = e.target?.value ?? e }} placeholder={"例如：周末高峰时段"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { timePeriodDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveTimePeriod}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
