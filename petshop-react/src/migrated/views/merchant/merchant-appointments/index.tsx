// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { RefreshCw, Download, User, Timer, Check, X, Bell, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import { getMerchantAppointments, updateAppointmentStatus, type Appointment } from '@/api/merchant'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import dayjs from 'dayjs'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const filterStatus = ref('all')
const dialogVisible = ref(false)
const rejectReason = ref('')
const currentAppointment = ref<Appointment | null>(null)
const rejectDialogVisible = ref(false)

const searchKeyword = ref('')
const searchUserName = ref('')
const selectedDate = ref<string | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = createPagination(1, 10)

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'paid', label: '待就诊' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'no_show', label: '爽约' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending_payment', label: '待支付' },
  { value: 'paid', label: '已支付/待就诊' },
  { value: 'checked_in', label: '已签到/排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'no_show', label: '爽约' }
]

const todayAppointments = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return appointments.value.filter(item => 
    dayjs(item.appointmentTime).format('YYYY-MM-DD') === today
  )
})

const todayStats = computed(() => {
  const today = todayAppointments.value
  return {
    total: today.length,
    waiting: today.filter(item => item.status === 'paid' || item.status === 'checked_in').length,
    completed: today.filter(item => item.status === 'completed').length,
    inService: today.filter(item => item.status === 'in_service').length
  }
})

const queueCount = computed(() => {
  return appointments.value.filter(item => item.status === 'checked_in').length
})

const filteredAppointments = computed(() => {
  let result = appointments.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => item.id.toString().includes(keyword))
  }

  if (searchUserName.value) {
    const userName = searchUserName.value.toLowerCase()
    result = result.filter(item => item.userName.toLowerCase().includes(userName))
  }

  if (selectedDate.value) {
    const selectedDateStr = dayjs(selectedDate.value).format('YYYY-MM-DD')
    result = result.filter(item => {
      const appointmentDate = dayjs(item.appointmentTime).format('YYYY-MM-DD')
      return appointmentDate === selectedDateStr
    })
  }

  return result
})

const paginatedAppointments = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAppointments.value.slice(start, end)
})

const totalCount = computed(() => filteredAppointments.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'warning',
    paid: 'default',
    checked_in: 'warning',
    in_service: 'default',
    completed: 'success',
    cancelled: 'secondary',
    no_show: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: '待支付',
    paid: '已支付/待就诊',
    checked_in: '已签到/排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消',
    no_show: '爽约'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    checked_in: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
    in_service: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
    no_show: 'bg-red-100 text-red-800 hover:bg-red-100'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getTimeSlot = (appointmentTime: string) => {
  const hour = dayjs(appointmentTime).hour()
  if (hour >= 8 && hour < 12) return '上午'
  if (hour >= 12 && hour < 14) return '中午'
  if (hour >= 14 && hour < 18) return '下午'
  if (hour >= 18 && hour < 22) return '晚间'
  return '其他时段'
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getMerchantAppointments()
    appointments.value = res || []
    setTotal(appointments.value.length)
  } catch (error) {
    console.error('获取预约列表失败:', error)
    toast.error('获取预约列表失败，请稍后重试')
    appointments.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Appointment) => {
  currentAppointment.value = row
  dialogVisible.value = true
}

const handleCallNumber = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'in_service')
    toast.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    toast.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'completed')
    toast.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleNoShow = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'no_show')
    toast.success('已标记为爽约')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleCancel = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'cancelled')
    toast.success('已取消')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleReject = () => {
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!currentAppointment.value) return
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒单原因')
    return
  }
  try {
    await updateAppointmentStatus(currentAppointment.value.id, 'cancelled', rejectReason.value)
    toast.success('拒单成功')
    dialogVisible.value = false
    rejectDialogVisible.value = false
    rejectReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('拒单失败:', error)
    toast.error('拒单失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  rejectReason.value = ''
  currentAppointment.value = null
}

const closeRejectDialog = () => {
  rejectDialogVisible.value = false
  rejectReason.value = ''
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchUserName.value = ''
  selectedDate.value = null
  filterStatus.value = 'all'
  setPage(1)
}

const goToQueueManagement = () => {
  router.push('/merchant/queue')
}

const handleTabChange = () => {
  setPage(1)
}

const exportAppointments = () => {
  const data = filteredAppointments.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['预约编号', '用户名称', '宠物名称', '服务名称', '预约时间', '时段', '排队号', '总价', '状态', '备注']
  const rows = data.map(item => [
    item.id,
    item.userName,
    item.petName,
    item.serviceName,
    dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
    getTimeSlot(item.appointmentTime),
    item.queueNumber || '-',
    `¥${item.totalPrice.toFixed(2)}`,
    getStatusText(item.status),
    item.remark || '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `预约订单_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  toast.success('导出成功')
}

onMounted(() => {
  fetchAppointments()
})

    return { __jsx: () => (
<div className={"vs-p08x3f merchant-appointments"}><Card className={"stats-card"}><CardContent className={"pt-6"}><div className={"grid grid-cols-4 gap-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center"}><User className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{todayStats.value?.total}</div>
<div className={"text-sm text-gray-500"}>今日预约</div></div></div>
<div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-orange-500 flex items-center justify-center"}><Timer className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{todayStats.value?.waiting}</div>
<div className={"text-sm text-gray-500"}>等待中</div></div></div>
<div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-cyan-500 flex items-center justify-center"}><Bell className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{todayStats.value?.inService}</div>
<div className={"text-sm text-gray-500"}>服务中</div></div></div>
<div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center"}><Check className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{todayStats.value?.completed}</div>
<div className={"text-sm text-gray-500"}>已完成</div></div></div></div></CardContent></Card>
<Card className={"appointments-card mt-4"}><CardHeader className={"pb-4"}><div className={"flex flex-wrap justify-between items-center gap-4"}><CardTitle className={"text-lg font-semibold"}>服务预约订单</CardTitle>
<div className={"flex flex-wrap items-center gap-3"}><Button className={"bg-orange-500 hover:bg-orange-600"} variant={"warning"} onClick={goToQueueManagement}><Bell className={"h-4 w-4 mr-1"} />
 前往排队管理 
<Badge className={"ml-2"} variant={"destructive"}>{queueCount.value}
人排队 </Badge></Button>
<Button variant={"default"} onClick={fetchAppointments}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={exportAppointments}><Download className={"h-4 w-4 mr-1"} />
 导出 </Button></div></div></CardHeader>
<CardContent ><div className={"flex gap-2 mb-4 border-b border-gray-200"}>{(statusTabs)?.map((tab) => (<button key={tab.value} onClick={(e) => { filterStatus.value = tab.value; handleTabChange() }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", filterStatus.value === tab.value ? 'text-primary' : 'text-gray-500 hover:text-gray-700')}>{tab.label}
 
<span className={"absolute bottom-0 left-0 right-0 h-0.5 bg-primary"} /></button>))}</div>
<div className={"flex flex-wrap gap-3 mb-4"}><Input className={"w-[160px]"} placeholder={"搜索预约编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; setPage.value(1) }} />
<Input className={"w-[160px]"} placeholder={"搜索用户名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; setPage.value(1) }} />
<Input className={"w-[180px]"} type={"date"} placeholder={"选择预约日期"} onChange={(e) => { setPage.value(1) }} />
<Button variant={"outline"} onClick={resetFilters}>重置</Button></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{totalCount.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-[500px]"} onClose={closeDialog}><DialogHeader ><DialogTitle >预约详情</DialogTitle></DialogHeader>
<div className={"space-y-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>预约编号</Label>
<span className={"text-sm"}>{currentAppointment.value?.id}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>用户名称</Label>
<span className={"text-sm"}>{currentAppointment.value?.userName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>服务名称</Label>
<span className={"text-sm"}>{currentAppointment.value?.serviceName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>宠物名称</Label>
<span className={"text-sm"}>{currentAppointment.value?.petName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>预约时间</Label>
<div className={"flex items-center gap-2"}><span className={"text-sm"}>{dayjs(currentAppointment.value?.appointmentTime).format('YYYY-MM-DD HH:mm')}</span>
<Badge className={"text-xs"} variant={"secondary"}>{getTimeSlot(currentAppointment.value?.appointmentTime)}</Badge></div></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>排队号</Label>
<Badge className={"text-lg px-3 py-1"} variant={"warning"}>{currentAppointment.value?.queueNumber}</Badge></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>总价</Label>
<span className={"text-sm"}>¥
{currentAppointment.value?.totalPrice.toFixed(2)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>状态</Label>
<Badge variant={getStatusType(currentAppointment.value?.status) as any} className={cn("", getStatusClass(currentAppointment.value?.status))}>{getStatusText(currentAppointment.value?.status)}</Badge></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>备注</Label>
<span className={"text-sm"}>{currentAppointment.value?.remark}</span></div></div>
<DialogFooter ><div ><Button variant={"destructive"} onClick={handleReject}><X className={"h-4 w-4 mr-1"} />
 拒单 </Button></div>
null</DialogFooter></DialogContent></Dialog>
<Dialog onClose={closeRejectDialog}><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >拒单原因</DialogTitle></DialogHeader>
<div className={"space-y-4"}><Label className={"text-gray-500"}>请填写拒单原因</Label>
<textarea className={"flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} rows={4} placeholder={"请输入拒单原因"} /></div>
<DialogFooter ><Button variant={"outline"} onClick={closeRejectDialog}>取消</Button>
<Button variant={"destructive"} onClick={confirmReject}>确认拒单</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
