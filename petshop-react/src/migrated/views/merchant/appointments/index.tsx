// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, onUnmounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  RefreshCw,
  Download,
  User,
  Timer,
  Check,
  X,
  Bell,
  Edit,
  Trash2,
  Calendar,
  List,
  Play
} from '@/migration/compat/icons'
import {
  getAppointmentList,
  updateAppointment,
  cancelAppointment,
  confirmAppointment,
  callNumber,
  completeService,
  getAppointmentStats
} from '@/api/merchant/pms/appointment'
import { usePagination } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Appointment {
  id: number
  userId: number
  userName: string
  userPhone: string
  petId: number
  petName: string
  serviceItemId: number
  serviceItemName: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime: string
  duration: number
  status: string
  source: string
  totalPrice: number
  deposit: number
  queueNumber?: number
  remark?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const filterStatus = ref('all')
const dialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)
const cancelReason = ref('')
const cancelDialogVisible = ref(false)

const searchKeyword = ref('')
const searchUserName = ref('')
const selectedDateRange = ref<[string, string] | null>(null)
const searchStatus = ref('')
const searchSource = ref('')

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

let statsTimer: number | null = null

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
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
    waiting: today.filter(item => ['confirmed', 'checked_in'].includes(item.status)).length,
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
    result = result.filter(item =>
      item.id.toString().includes(keyword) ||
      item.serviceItemName.toLowerCase().includes(keyword)
    )
  }

  if (searchUserName.value) {
    const userName = searchUserName.value.toLowerCase()
    result = result.filter(item => item.userName.toLowerCase().includes(userName))
  }

  if (selectedDateRange.value && selectedDateRange.value[0] && selectedDateRange.value[1]) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const appointmentTime = dayjs(item.appointmentTime)
      return appointmentTime.isAfter(startDate) && appointmentTime.isBefore(endDate)
    })
  }

  if (searchStatus.value) {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchSource.value) {
    result = result.filter(item => item.source === searchSource.value)
  }

  return result
})

const paginatedAppointments = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAppointments.value.slice(start, end)
})

const totalCount = computed(() => filteredAppointments.value.length)

const getStatusBadgeVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' => {
  const map: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary'> = {
    pending: 'warning',
    confirmed: 'default',
    checked_in: 'warning',
    in_service: 'default',
    completed: 'success',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    checked_in: '排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getSourceText = (source: string) => {
  const map: Record<string, string> = {
    online: '线上预约',
    offline: '到店预约',
    phone: '电话预约'
  }
  return map[source] || source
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
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (filterStatus.value !== 'all') {
      params.status = filterStatus.value
    }

    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }

    if (searchUserName.value) {
      params.keyword = searchUserName.value
    }

    if (selectedDateRange.value && selectedDateRange.value[0]) {
      params.startDate = selectedDateRange.value[0]
    }

    if (selectedDateRange.value && selectedDateRange.value[1]) {
      params.endDate = selectedDateRange.value[1]
    }

    const res = await getAppointmentList(params)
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

const fetchStats = async () => {
  try {
    const startDate = dayjs().format('YYYY-MM-DD')
    const endDate = startDate
    const stats = await getAppointmentStats({ startDate, endDate })
    console.log('今日统计:', stats)
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleViewDetail = (row: Appointment) => {
  currentAppointment.value = row
  dialogVisible.value = true
}

const handleEdit = (row: Appointment) => {
  router.push(`/merchant/appointments/edit/${row.id}`)
}

const handleCallNumber = async (row: Appointment) => {
  try {
    await callNumber(row.id)
    toast.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    toast.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await completeService(row.id)
    toast.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('完成服务失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleCancel = () => {
  if (!currentAppointment.value) return
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentAppointment.value) return
  if (!cancelReason.value.trim()) {
    toast.warning('请填写取消原因')
    return
  }
  try {
    await cancelAppointment(currentAppointment.value.id, cancelReason.value)
    toast.success('已取消')
    dialogVisible.value = false
    cancelDialogVisible.value = false
    cancelReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('取消失败:', error)
    toast.error('取消失败，请稍后重试')
  }
}

const handleConfirm = async (row: Appointment) => {
  try {
    await confirmAppointment(row.id)
    toast.success('已确认')
    fetchAppointments()
  } catch (error) {
    console.error('确认失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  cancelReason.value = ''
  currentAppointment.value = null
}

const closeCancelDialog = () => {
  cancelDialogVisible.value = false
  cancelReason.value = ''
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
  selectedDateRange.value = null
  searchStatus.value = ''
  searchSource.value = ''
  filterStatus.value = 'all'
  setPage(1)
}

const goToQueueManagement = () => {
  router.push('/merchant/appointments/queue')
}

const goToCalendar = () => {
  router.push('/merchant/appointments/calendar')
}

const goToAllocation = () => {
  router.push('/merchant/appointments/allocation')
}

const handleTabChange = (value: string) => {
  filterStatus.value = value
  setPage(1)
  fetchAppointments()
}

const exportAppointments = () => {
  const data = filteredAppointments.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['预约编号', '用户名称', '用户电话', '宠物名称', '服务名称', '技师', '预约时间', '时段', '排队号', '总价', '状态', '来源', '备注']
  const rows = data.map(item => [
    item.id,
    item.userName,
    item.userPhone || '-',
    item.petName,
    item.serviceItemName,
    item.technicianName || item.veterinarianName || '-',
    dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
    getTimeSlot(item.appointmentTime),
    item.queueNumber || '-',
    `¥${item.totalPrice.toFixed(2)}`,
    getStatusText(item.status),
    getSourceText(item.source),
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

const startAutoRefresh = () => {
  statsTimer = window.setInterval(() => {
    fetchStats()
  }, 30000)
}

const stopAutoRefresh = () => {
  if (statsTimer) {
    clearInterval(statsTimer)
    statsTimer = null
  }
}

onMounted(() => {
  fetchAppointments()
  fetchStats()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})

    return { __jsx: () => (
<div className={"vs-skl5qq pms-appointments p-6 space-y-4"}><Card ><CardContent className={"p-4"}><div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}><div className={"flex items-center gap-3 p-3 rounded-lg bg-muted/50"}><div className={"p-2 rounded-full bg-blue-100 text-blue-600"}><User className={"h-5 w-5"} /></div>
<div ><div className={"text-sm text-muted-foreground"}>今日预约</div>
<div className={"text-2xl font-bold"}>{todayStats.value?.total}</div></div></div>
<div className={"flex items-center gap-3 p-3 rounded-lg bg-muted/50"}><div className={"p-2 rounded-full bg-orange-100 text-orange-600"}><Timer className={"h-5 w-5"} /></div>
<div ><div className={"text-sm text-muted-foreground"}>等待中</div>
<div className={"text-2xl font-bold"}>{todayStats.value?.waiting}</div></div></div>
<div className={"flex items-center gap-3 p-3 rounded-lg bg-muted/50"}><div className={"p-2 rounded-full bg-purple-100 text-purple-600"}><Bell className={"h-5 w-5"} /></div>
<div ><div className={"text-sm text-muted-foreground"}>服务中</div>
<div className={"text-2xl font-bold"}>{todayStats.value?.inService}</div></div></div>
<div className={"flex items-center gap-3 p-3 rounded-lg bg-muted/50"}><div className={"p-2 rounded-full bg-green-100 text-green-600"}><Check className={"h-5 w-5"} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已完成</div>
<div className={"text-2xl font-bold"}>{todayStats.value?.completed}</div></div></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"}><CardTitle >PMS 预约管理</CardTitle>
<div className={"flex flex-wrap gap-2"}><Button className={"text-xs"} variant={"secondary"} onClick={goToQueueManagement}><Bell className={"mr-1 h-3 w-3"} />
 排队管理 
{queueCount.value > 0 ? (<Badge className={"ml-1 text-xs px-1"} variant={"destructive"}>{queueCount.value}
人 </Badge>) : null}</Button>
<Button className={"text-xs"} variant={"outline"} onClick={goToCalendar}><Calendar className={"mr-1 h-3 w-3"} />
 日历视图 </Button>
<Button className={"text-xs"} variant={"default"} onClick={goToAllocation}><List className={"mr-1 h-3 w-3"} />
 预约分配 </Button>
<Button variant={"outline"} size={"sm"} onClick={fetchAppointments}><RefreshCw className={"mr-1 h-3 w-3"} />
 刷新 </Button>
<Button variant={"secondary"} size={"sm"} onClick={exportAppointments}><Download className={"mr-1 h-3 w-3"} />
 导出 </Button></div></div></CardHeader>
<CardContent ><div className={"flex gap-2 mb-4 flex-wrap"}>{(statusTabs)?.map((tab) => (<button key={tab.value} onClick={(e) => { handleTabChange(tab.value) }} className={cn("", [
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              filterStatus.value === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            ])}>{tab.label}</button>))}</div>
<div className={"flex flex-wrap gap-3 mb-4"}><Input className={"w-[180px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索预约编号/服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; setPage.value(1) }} />
<Input className={"w-[160px]"} value={searchUserName.value ?? ''} onChange={(e) => { searchUserName.value = e.target?.value ?? e }} placeholder={"搜索用户名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; setPage.value(1) }} />
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"} value={selectedDateRange.value ?? ''} onChange={(e) => { selectedDateRange.value = e.target.value }} type={"date"} onChange={(e) => { setPage.value(1) }} />
<select className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"} value={searchStatus.value ?? ''} onChange={(e) => { searchStatus.value = e.target.value }}><option value={true}>预约状态</option>
<option value={"pending"}>待确认</option>
<option value={"confirmed"}>已确认</option>
<option value={"checked_in"}>排队中</option>
<option value={"in_service"}>服务中</option>
<option value={"completed"}>已完成</option>
<option value={"cancelled"}>已取消</option></select>
<select className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"} value={searchSource.value ?? ''} onChange={(e) => { searchSource.value = e.target.value }}><option value={true}>预约来源</option>
<option value={"online"}>线上预约</option>
<option value={"offline"}>到店预约</option>
<option value={"phone"}>电话预约</option></select>
<Button variant={"outline"} size={"sm"} onClick={resetFilters}>重置</Button></div>
<div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-3 py-3 text-left font-medium"}>预约编号</th>
<th className={"px-3 py-3 text-left font-medium"}>用户名称</th>
<th className={"px-3 py-3 text-left font-medium"}>宠物名称</th>
<th className={"px-3 py-3 text-left font-medium"}>服务项目</th>
<th className={"px-3 py-3 text-left font-medium"}>技师/兽医</th>
<th className={"px-3 py-3 text-left font-medium"}>预约时间</th>
<th className={"px-3 py-3 text-center font-medium"}>排队号</th>
<th className={"px-3 py-3 text-right font-medium"}>总价</th>
<th className={"px-3 py-3 text-center font-medium"}>来源</th>
<th className={"px-3 py-3 text-center font-medium"}>状态</th>
<th className={"px-3 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-3 py-8 text-center text-muted-foreground"} colSpan={"11"}><div className={"flex items-center justify-center gap-2"}><svg className={"h-5 w-5 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((paginatedAppointments.value?.length === 0 ? (<tr ><td className={"px-3 py-8 text-center text-muted-foreground"} colSpan={"11"}>暂无预约数据</td></tr>) : ((paginatedAppointments.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-3 py-3"}>{row.id}</td>
<td className={"px-3 py-3"}>{row.userName}</td>
<td className={"px-3 py-3"}>{row.petName}</td>
<td className={"px-3 py-3"}>{row.serviceItemName}</td>
<td className={"px-3 py-3"}>{row.technicianName || row.veterinarianName || '-'}</td>
<td className={"px-3 py-3"}><div >{dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
<Badge className={"mt-1 text-xs"} variant={"secondary"}>{getTimeSlot(row.appointmentTime)}</Badge></td>
<td className={"px-3 py-3 text-center"}>{row.queueNumber ? (<Badge className={"text-sm px-2 py-0.5"} variant={"warning"}>{row.queueNumber}</Badge>) : (<span >-</span>)}
null</td>
<td className={"px-3 py-3 text-right font-mono"}>¥
{row.totalPrice.toFixed(2)}</td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={"secondary"}>{getSourceText(row.source)}</Badge></td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={getStatusBadgeVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-3 py-3 text-right"}><div className={"flex justify-end gap-1"}><Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}> 详情 </Button>
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}> 编辑 </Button>) : null}
{row.status === 'checked_in' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCallNumber(row) }}> 叫号 </Button>) : null}
{row.status === 'in_service' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleComplete(row) }}> 完成 </Button>) : null}
{row.status === 'pending' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleConfirm(row) }}> 确认 </Button>) : null}
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCancel() }}> 取消 </Button>) : null}</div></td></tr>)))))}
{paginatedAppointments.value?.length === 0 ? (<tr ><td className={"px-3 py-8 text-center text-muted-foreground"} colSpan={"11"}>暂无预约数据</td></tr>) : ((paginatedAppointments.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-3 py-3"}>{row.id}</td>
<td className={"px-3 py-3"}>{row.userName}</td>
<td className={"px-3 py-3"}>{row.petName}</td>
<td className={"px-3 py-3"}>{row.serviceItemName}</td>
<td className={"px-3 py-3"}>{row.technicianName || row.veterinarianName || '-'}</td>
<td className={"px-3 py-3"}><div >{dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
<Badge className={"mt-1 text-xs"} variant={"secondary"}>{getTimeSlot(row.appointmentTime)}</Badge></td>
<td className={"px-3 py-3 text-center"}>{row.queueNumber ? (<Badge className={"text-sm px-2 py-0.5"} variant={"warning"}>{row.queueNumber}</Badge>) : (<span >-</span>)}
null</td>
<td className={"px-3 py-3 text-right font-mono"}>¥
{row.totalPrice.toFixed(2)}</td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={"secondary"}>{getSourceText(row.source)}</Badge></td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={getStatusBadgeVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-3 py-3 text-right"}><div className={"flex justify-end gap-1"}><Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}> 详情 </Button>
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}> 编辑 </Button>) : null}
{row.status === 'checked_in' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCallNumber(row) }}> 叫号 </Button>) : null}
{row.status === 'in_service' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleComplete(row) }}> 完成 </Button>) : null}
{row.status === 'pending' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleConfirm(row) }}> 确认 </Button>) : null}
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCancel() }}> 取消 </Button>) : null}</div></td></tr>)))}
{(paginatedAppointments.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-3 py-3"}>{row.id}</td>
<td className={"px-3 py-3"}>{row.userName}</td>
<td className={"px-3 py-3"}>{row.petName}</td>
<td className={"px-3 py-3"}>{row.serviceItemName}</td>
<td className={"px-3 py-3"}>{row.technicianName || row.veterinarianName || '-'}</td>
<td className={"px-3 py-3"}><div >{dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
<Badge className={"mt-1 text-xs"} variant={"secondary"}>{getTimeSlot(row.appointmentTime)}</Badge></td>
<td className={"px-3 py-3 text-center"}>{row.queueNumber ? (<Badge className={"text-sm px-2 py-0.5"} variant={"warning"}>{row.queueNumber}</Badge>) : (<span >-</span>)}
null</td>
<td className={"px-3 py-3 text-right font-mono"}>¥
{row.totalPrice.toFixed(2)}</td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={"secondary"}>{getSourceText(row.source)}</Badge></td>
<td className={"px-3 py-3 text-center"}><Badge className={"text-xs"} variant={getStatusBadgeVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-3 py-3 text-right"}><div className={"flex justify-end gap-1"}><Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}> 详情 </Button>
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}> 编辑 </Button>) : null}
{row.status === 'checked_in' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCallNumber(row) }}> 叫号 </Button>) : null}
{row.status === 'in_service' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleComplete(row) }}> 完成 </Button>) : null}
{row.status === 'pending' ? (<Button className={"h-7 px-2 text-xs text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleConfirm(row) }}> 确认 </Button>) : null}
{['pending', 'confirmed'].includes(row.status) ? (<Button className={"h-7 px-2 text-xs text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCancel() }}> 取消 </Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{totalCount.value}
 条，每页 
<select className={"border rounded px-2 py-1 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = Number(e.target.value) }} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option></select>
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(totalCount.value / pageSize.value)} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={closeDialog}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >预约详情</DialogTitle></DialogHeader>
{currentAppointment.value ? (<div className={"space-y-3 py-4"}><div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>预约编号</span>
<span className={"text-sm font-medium"}>{currentAppointment.value?.id}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>用户名称</span>
<span className={"text-sm"}>{currentAppointment.value?.userName}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>用户电话</span>
<span className={"text-sm"}>{currentAppointment.value?.userPhone || '-'}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>宠物名称</span>
<span className={"text-sm"}>{currentAppointment.value?.petName}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>服务项目</span>
<span className={"text-sm"}>{currentAppointment.value?.serviceItemName}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>技师/兽医</span>
<span className={"text-sm"}>{currentAppointment.value?.technicianName || currentAppointment.value?.veterinarianName || '未分配'}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>预约时间</span>
<div className={"flex items-center gap-2"}><span className={"text-sm"}>{dayjs(currentAppointment.value?.appointmentTime).format('YYYY-MM-DD HH:mm')}</span>
<Badge className={"text-xs"} variant={"secondary"}>{getTimeSlot(currentAppointment.value?.appointmentTime)}</Badge></div></div>
{currentAppointment.value?.queueNumber ? (<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>排队号</span>
<Badge className={"text-sm"} variant={"warning"}>{currentAppointment.value?.queueNumber}</Badge></div>) : null}
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>预约来源</span>
<Badge className={"text-xs"} variant={"secondary"}>{getSourceText(currentAppointment.value?.source)}</Badge></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>总价</span>
<span className={"text-sm font-medium"}>¥
{currentAppointment.value?.totalPrice.toFixed(2)}</span></div>
<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>状态</span>
<Badge className={"text-xs"} variant={getStatusBadgeVariant(currentAppointment.value?.status)}>{getStatusText(currentAppointment.value?.status)}</Badge></div>
{currentAppointment.value?.remark ? (<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>备注</span>
<span className={"text-sm"}>{currentAppointment.value?.remark}</span></div>) : null}
{currentAppointment.value?.cancelReason ? (<div className={"flex justify-between"}><span className={"text-sm text-muted-foreground"}>取消原因</span>
<span className={"text-sm"}>{currentAppointment.value?.cancelReason}</span></div>) : null}</div>) : null}
<DialogFooter >{currentAppointment.value && currentAppointment.value?.status === 'pending' ? (<div className={"flex gap-2"}><Button variant={"secondary"} onClick={(e) => { handleConfirm(currentAppointment.value) }}><Check className={"mr-1 h-4 w-4"} />
 确认 </Button>
<Button variant={"destructive"} onClick={handleCancel}><X className={"mr-1 h-4 w-4"} />
 取消 </Button></div>) : (<div ><Button variant={"outline"} onClick={closeDialog}>关闭</Button></div>)}
null</DialogFooter></DialogContent></Dialog>
<Dialog open={cancelDialogVisible.value} onOpenChange={(v) => { cancelDialogVisible.value = v }} onOpenChange={closeCancelDialog}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >取消预约</DialogTitle></DialogHeader>
<div className={"py-4"}><label className={"text-sm font-medium"}>取消原因</label>
<textarea className={"flex mt-2 min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={cancelReason.value ?? ''} onChange={(e) => { cancelReason.value = e.target.value }} rows={"4"} placeholder={"请输入取消原因"} /></div>
<DialogFooter ><Button variant={"outline"} onClick={closeCancelDialog}>取消</Button>
<Button variant={"destructive"} onClick={confirmCancel}>确认取消</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
