// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, onUnmounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Calendar, Timer, AlertTriangle } from '@/migration/compat/icons'
import { getUserAppointments, cancelAppointment, type Appointment } from '@/api/user'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AppointmentWithExtra extends Appointment {
  timeSlot?: string
  queueNumber?: number
  paymentDeadline?: string
  petName?: string
}

const router = useRouter()
const loading = ref(false)
const appointments = ref<AppointmentWithExtra[]>([])
const statusFilter = ref<string>('全部')
const searchKeyword = ref('')
const dateRangeStart = ref('')
const dateRangeEnd = ref('')
const cancelDialogVisible = ref(false)
const currentCancelId = ref<number | null>(null)
const paymentCountdowns = ref<Record<number, string>>({})
let countdownTimer: ReturnType<typeof setInterval> | null = null

const statusOptions = [
  { label: '全部', value: '全部' },
  { label: '待支付', value: 'pending_payment' },
  { label: '待就诊', value: 'paid' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const statusLabelMap: Record<string, string> = {
  'pending_payment': '待支付',
  'paid': '待就诊',
  'checked_in': '已签到',
  'in_service': '服务中',
  'completed': '已完成',
  'cancelled': '已取消',
  'no_show': '爽约'
}

const statusTagType = (_status: string) => {
  return 'info'
}

const statusTagVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'pending_payment': 'outline',
    'paid': 'default',
    'checked_in': 'secondary',
    'in_service': 'secondary',
    'completed': 'secondary',
    'cancelled': 'destructive',
    'no_show': 'destructive'
  }
  return map[status] || 'outline'
}

const getStatusLabel = (status: string) => {
  return statusLabelMap[status] || status
}

const isToday = (dateStr: string) => {
  const date = new Date(dateStr)
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

const canCheckIn = (row: AppointmentWithExtra) => {
  return row.status === 'paid' && isToday(row.appointmentTime)
}

const canCancel = (status: string) => {
  return status === 'pending_payment' || status === 'paid'
}

const canPay = (status: string) => {
  return status === 'pending_payment'
}

const canReview = (status: string) => {
  return status === 'completed'
}

const canViewQueue = (status: string) => {
  return status === 'checked_in'
}

const calculatePaymentCountdown = (deadline: string) => {
  const now = new Date().getTime()
  const end = new Date(deadline).getTime()
  const diff = end - now
  
  if (diff <= 0) {
    return '已超时'
  }
  
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

const updatePaymentCountdowns = () => {
  appointments.value.forEach(apt => {
    if (apt.status === 'pending_payment' && apt.paymentDeadline) {
      paymentCountdowns.value[apt.id] = calculatePaymentCountdown(apt.paymentDeadline)
    }
  })
}

const startCountdownTimer = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  countdownTimer = setInterval(() => {
    updatePaymentCountdowns()
  }, 1000)
}

const filteredAppointments = computed(() => {
  let filtered = [...appointments.value]

  // 状态筛选
  if (statusFilter.value !== '全部') {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.id.toString().includes(keyword) ||
      (item.serviceName && item.serviceName.toLowerCase().includes(keyword)) ||
      (item.merchantName && item.merchantName.toLowerCase().includes(keyword))
    )
  }

  // 日期筛选
  if (dateRangeStart.value && dateRangeEnd.value) {
    const start = new Date(dateRangeStart.value)
    const end = new Date(dateRangeEnd.value)
    end.setHours(23, 59, 59, 999)
    filtered = filtered.filter(item => {
      const appointmentDate = new Date(item.appointmentTime)
      return appointmentDate >= start && appointmentDate <= end
    })
  }

  return filtered
})

const fetchAppointments = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (statusFilter.value !== '全部') {
      params.status = statusFilter.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (dateRangeStart.value) {
      params.startDate = dateRangeStart.value
    }
    if (dateRangeEnd.value) {
      params.endDate = dateRangeEnd.value
    }
    const res = await getUserAppointments(params)
    // request.ts拦截器已解包，res直接是响应数据 { data: Appointment[], total: number }
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
    updatePaymentCountdowns()
    startCountdownTimer()
  } catch {
    toast.error('获取预约列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchAppointments()
}

const handleCancel = (row: AppointmentWithExtra) => {
  currentCancelId.value = row.id
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentCancelId.value) return
  try {
    await cancelAppointment(currentCancelId.value)
    toast.success('取消预约成功')
    cancelDialogVisible.value = false
    fetchAppointments()
  } catch {
    toast.error('取消预约失败')
  }
}

const handleDetail = (row: AppointmentWithExtra) => {
  router.push(`/user/appointments/detail/${row.id}`)
}

const handlePay = (row: AppointmentWithExtra) => {
  router.push(`/user/pay/${row.id}?type=appointment`)
}

const handleCheckIn = (row: AppointmentWithExtra) => {
  router.push(`/user/check-in/${row.id}`)
}

const handleViewQueue = (row: AppointmentWithExtra) => {
  router.push(`/user/queue/${row.id}`)
}

const handleReview = (row: AppointmentWithExtra) => {
  router.push(`/user/review/create?appointmentId=${row.id}`)
}

const getRefundPolicy = (row: AppointmentWithExtra) => {
  const appointmentTime = new Date(row.appointmentTime)
  const now = new Date()
  const hoursDiff = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  if (hoursDiff >= 24) {
    return '提前24小时取消可全额退款'
  } else {
    return '24小时内取消不退款并记录爽约'
  }
}

onMounted(() => {
  fetchAppointments()
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})

    return { __jsx: () => (
<div className={"vs-11212j user-appointments p-5 max-w-6xl mx-auto"}><div className={"page-header mb-6 text-center"}><h1 className={"page-title text-2xl font-bold text-gray-800"}>我的预约</h1></div>
<div className={"appointments-content"}><Card className={"filter-card mb-6"}><CardContent className={"pt-6"}><div className={"filter-section flex flex-wrap items-center gap-4"}><div className={"search-box flex-1 min-w-[300px]"}><div className={"relative"}><Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索预约编号、服务名称或商家"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} /></div></div>
<div className={"date-filter flex items-center gap-2"}><Calendar className={"h-4 w-4 text-gray-400"} />
<Input className={"w-[150px]"} value={dateRange ?? ''} onChange={(e) => { dateRange = e.target?.value ?? e }} type={"date"} />
<span className={"text-gray-400"}>至</span>
<Input className={"w-[150px]"} value={dateRangeEnd.value ?? ''} onChange={(e) => { dateRangeEnd.value = e.target?.value ?? e }} type={"date"} /></div>
<div className={"status-filter flex items-center gap-2"}><span className={"filter-label text-sm font-medium text-gray-600"}>状态：</span>
<div className={"filter-buttons flex flex-wrap gap-2"}>{(statusOptions)?.map((option) => (<button key={option.value} onClick={(e) => { statusFilter.value = option.value }} className={cn("", [
                    'px-4 py-2 text-sm rounded-full transition-all border',
                    statusFilter.value === option.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                  ])}>{option.label}</button>))}</div></div></div></CardContent></Card>
<Card className={"appointments-card"}><CardContent className={"pt-0"}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b border-gray-200"}><th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>预约编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>商家名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>预约时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>排队号</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>操作</th></tr></thead>
{loading.value ? (<tbody ><tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"7"}><div className={"flex items-center justify-center gap-2"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></td></tr></tbody>) : ((filteredAppointments.value?.length === 0 ? (<tbody ><tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"7"}> 暂无预约记录 </td></tr></tbody>) : (<tbody >{(filteredAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-4 py-3 text-center text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm max-w-[150px]"}><div className={"service-name font-medium text-gray-800"}>{row.serviceName}</div>
{row.petName ? (<div className={"pet-name text-xs text-gray-400 mt-1"}>宠物: 
{row.petName}</div>) : null}</td>
<td className={"px-4 py-3 text-center text-sm text-gray-600 max-w-[130px] truncate"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-center text-sm"}><div className={"appointment-time font-medium text-gray-800"}>{row.appointmentTime}</div>
{row.timeSlot ? (<div className={"time-slot text-xs text-blue-500 mt-1"}>{row.timeSlot}</div>) : null}</td>
<td className={"px-4 py-3 text-center"}>{row.queueNumber && (row.status === 'checked_in' || row.status === 'in_service') ? (<div className={"queue-number"}><Badge className={"text-sm"} variant={"secondary"}>{row.queueNumber}
号 </Badge></div>) : (<span className={"text-gray-300"}>-</span>)}
null</td>
<td className={"px-4 py-3 text-center"}><Badge variant={statusTagVariant(row.status) === 'outline' ? 'outline' : 'secondary'} className={cn("", ['text-xs', statusTagVariant(row.status) === 'destructive' ? 'bg-red-500 text-white' : '', statusTagVariant(row.status) === 'default' ? 'bg-blue-500 text-white' : '', statusTagVariant(row.status) === 'secondary' ? 'bg-green-500 text-white' : '', statusTagVariant(row.status) === 'outline' ? '' : ''])}>{getStatusLabel(row.status)}</Badge>
{row.status === 'pending_payment' ? (<div className={"countdown flex items-center justify-center mt-1.5 text-yellow-600 text-xs"}><Timer className={"h-3 w-3 mr-1 animate-pulse"} />
<span className={"font-mono font-semibold"}>{paymentCountdowns.value[row.id]}</span></div>) : null}</td>
<td className={"px-4 py-3 text-center"}><div className={"action-buttons flex flex-wrap gap-1.5 justify-center"}>{canPay(row.status) ? (<Button className={"bg-green-500 hover:bg-green-600 rounded-full"} size={"sm"} onClick={(e) => { handlePay(row) }}> 支付 </Button>) : null}
{canCheckIn(row) ? (<Button className={"bg-blue-500 hover:bg-blue-600 rounded-full"} size={"sm"} onClick={(e) => { handleCheckIn(row) }}> 签到 </Button>) : null}
{canViewQueue(row.status) ? (<Button className={"rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleViewQueue(row) }}> 查看排队 </Button>) : null}
{canReview(row.status) ? (<Button className={"bg-yellow-500 hover:bg-yellow-600 rounded-full"} size={"sm"} onClick={(e) => { handleReview(row) }}> 评价 </Button>) : null}
<Button className={"rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleDetail(row) }}> 详情 </Button>
{canCancel(row.status) ? (<Button className={"text-red-500 border-red-300 hover:bg-red-50 rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleCancel(row) }}> 取消 </Button>) : null}</div></td></tr>))}</tbody>)))}
{filteredAppointments.value?.length === 0 ? (<tbody ><tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"7"}> 暂无预约记录 </td></tr></tbody>) : (<tbody >{(filteredAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-4 py-3 text-center text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm max-w-[150px]"}><div className={"service-name font-medium text-gray-800"}>{row.serviceName}</div>
{row.petName ? (<div className={"pet-name text-xs text-gray-400 mt-1"}>宠物: 
{row.petName}</div>) : null}</td>
<td className={"px-4 py-3 text-center text-sm text-gray-600 max-w-[130px] truncate"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-center text-sm"}><div className={"appointment-time font-medium text-gray-800"}>{row.appointmentTime}</div>
{row.timeSlot ? (<div className={"time-slot text-xs text-blue-500 mt-1"}>{row.timeSlot}</div>) : null}</td>
<td className={"px-4 py-3 text-center"}>{row.queueNumber && (row.status === 'checked_in' || row.status === 'in_service') ? (<div className={"queue-number"}><Badge className={"text-sm"} variant={"secondary"}>{row.queueNumber}
号 </Badge></div>) : (<span className={"text-gray-300"}>-</span>)}
null</td>
<td className={"px-4 py-3 text-center"}><Badge variant={statusTagVariant(row.status) === 'outline' ? 'outline' : 'secondary'} className={cn("", ['text-xs', statusTagVariant(row.status) === 'destructive' ? 'bg-red-500 text-white' : '', statusTagVariant(row.status) === 'default' ? 'bg-blue-500 text-white' : '', statusTagVariant(row.status) === 'secondary' ? 'bg-green-500 text-white' : '', statusTagVariant(row.status) === 'outline' ? '' : ''])}>{getStatusLabel(row.status)}</Badge>
{row.status === 'pending_payment' ? (<div className={"countdown flex items-center justify-center mt-1.5 text-yellow-600 text-xs"}><Timer className={"h-3 w-3 mr-1 animate-pulse"} />
<span className={"font-mono font-semibold"}>{paymentCountdowns.value[row.id]}</span></div>) : null}</td>
<td className={"px-4 py-3 text-center"}><div className={"action-buttons flex flex-wrap gap-1.5 justify-center"}>{canPay(row.status) ? (<Button className={"bg-green-500 hover:bg-green-600 rounded-full"} size={"sm"} onClick={(e) => { handlePay(row) }}> 支付 </Button>) : null}
{canCheckIn(row) ? (<Button className={"bg-blue-500 hover:bg-blue-600 rounded-full"} size={"sm"} onClick={(e) => { handleCheckIn(row) }}> 签到 </Button>) : null}
{canViewQueue(row.status) ? (<Button className={"rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleViewQueue(row) }}> 查看排队 </Button>) : null}
{canReview(row.status) ? (<Button className={"bg-yellow-500 hover:bg-yellow-600 rounded-full"} size={"sm"} onClick={(e) => { handleReview(row) }}> 评价 </Button>) : null}
<Button className={"rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleDetail(row) }}> 详情 </Button>
{canCancel(row.status) ? (<Button className={"text-red-500 border-red-300 hover:bg-red-50 rounded-full"} variant={"outline"} size={"sm"} onClick={(e) => { handleCancel(row) }}> 取消 </Button>) : null}</div></td></tr>))}</tbody>)}
null</table></div></CardContent></Card></div>
<Dialog open={cancelDialogVisible.value} onOpenChange={(v) => { cancelDialogVisible.value = v }}><DialogContent className={"max-w-[450px]"}><DialogHeader ><DialogTitle >确认取消预约</DialogTitle></DialogHeader>
<div className={"py-4"}><p className={"cancel-warning text-base text-gray-800 mb-4"}>确定要取消该预约吗？</p>
<Alert className={"mb-4"} variant={"warning"}><AlertTriangle className={"h-4 w-4"} />
<AlertDescription >{getRefundPolicy(appointments.value?.find(a => a.id === currentCancelId.value)!)}</AlertDescription></Alert>
<p className={"cancel-note text-sm text-gray-500"}>此操作不可恢复，请谨慎操作。</p></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { cancelDialogVisible.value = false }}>我再想想</Button>
<Button variant={"destructive"} onClick={confirmCancel}>确认取消</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
