// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-book/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Calendar, Clock, Eye, X, Loader2 } from '@/migration/compat/icons'
import { getUserAppointments, cancelAppointment, type Appointment } from '@/api/user'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const appointments = ref<Appointment[]>([])
const statusFilter = ref<string>('全部')
const searchKeyword = ref('')
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const cancelDialogVisible = ref(false)
const currentCancelId = ref<number | null>(null)
const detailDialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)

const statusOptions = [
  { label: '全部', value: '全部' },
  { label: '待处理', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const statusMap: Record<string, string> = {
  'pending': '待处理',
  'confirmed': '已确认',
  'completed': '已完成',
  'cancelled': '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'confirmed': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800',
    'cancelled': 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const filteredAppointments = computed(() => {
  let filtered = [...appointments.value]

  if (statusFilter.value !== '全部') {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.id.toString().includes(keyword) ||
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    filtered = filtered.filter(item => {
      const appointmentDate = new Date(item.appointmentTime)
      return appointmentDate >= startDate && appointmentDate <= endDate
    })
  }

  return filtered.sort((a, b) => {
    return new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
  })
})

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getUserAppointments()
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch {
    toast.error('获取预约列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
}

const handleDetail = (row: Appointment) => {
  currentAppointment.value = row
  detailDialogVisible.value = true
}

const handleCancel = (row: Appointment) => {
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

const canCancel = (status: string) => {
  return status === 'pending' || status === 'confirmed'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchAppointments()
})

    return { __jsx: () => (
<div className={"vs-g88mpi user-book min-h-screen p-5 bg-gray-50"}><div className={"page-header mb-6 text-center"}><h1 className={"page-title text-3xl font-bold text-gray-800 m-0 mb-2"}>我的预约记录</h1>
<p className={"page-desc text-sm text-gray-500 m-0"}>查看和管理您的服务预约</p></div>
<div className={"book-content max-w-[1200px] mx-auto"}><Card className={"filter-card mb-6 rounded-lg"}><CardContent className={"p-4"}><div className={"filter-section flex items-center flex-wrap gap-4 py-2"}><div className={"search-box flex-1 min-w-[200px]"}><div className={"relative"}><Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索预约编号、服务名称或商家"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} /></div></div>
<div className={"date-filter flex items-center gap-2"}><Input className={"w-[150px]"} value={dateRange.value?.start ?? ''} onChange={(e) => { dateRange.value.start = e.target?.value ?? e }} type={"date"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[150px]"} value={dateRange.value?.end ?? ''} onChange={(e) => { dateRange.value.end = e.target?.value ?? e }} type={"date"} /></div>
<div className={"status-filter flex items-center gap-3"}><span className={"filter-label text-sm text-gray-600 font-medium"}>状态：</span>
<div className={"filter-buttons flex flex-wrap gap-2"}>{(statusOptions)?.map((option) => (<Button key={option.value} variant={statusFilter.value === option.value ? 'default' : 'outline'} size={"sm"} onClick={(e) => { statusFilter.value = option.value }}>{option.label}</Button>))}</div></div></div></CardContent></Card>
<Card className={"appointments-card rounded-lg mb-6"}><CardContent className={"p-0"}>{loading.value ? (<div className={"flex justify-center py-16"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>) : ((filteredAppointments.value?.length === 0 ? (<div className={"text-center py-16 text-gray-500"}> 暂无预约记录 </div>) : (<div className={"overflow-x-auto"}><table className={"appointments-table w-full"}><thead ><tr className={"border-b border-gray-200 bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>预约编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>商家名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>预约时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(filteredAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3"}><span className={"appointment-id font-medium text-blue-500"}>#
{row.id}</span></td>
<td className={"px-4 py-3"}><div className={"service-name font-medium text-gray-800"}>{row.serviceName}</div></td>
<td className={"px-4 py-3"}><div className={"merchant-name text-gray-600 text-sm"}>{row.merchantName}</div></td>
<td className={"px-4 py-3 text-center"}><div className={"appointment-time flex items-center justify-center gap-1 text-sm text-gray-600"}><Clock className={"w-4 h-4"} />
 
{formatDate(row.appointmentTime)}</div></td>
<td className={"px-4 py-3 text-center"}><Badge className={cn("text-xs rounded-full px-3 py-1", statusTagType(row.status))}>{statusMap[row.status] || row.status}</Badge></td>
<td className={"px-4 py-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Button className={"flex items-center gap-1"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDetail(row) }}><Eye className={"w-4 h-4"} />
 详情 </Button>
{canCancel(row.status) ? (<Button className={"flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCancel(row) }}><X className={"w-4 h-4"} />
 取消 </Button>) : null}</div></td></tr>))}</tbody></table></div>)))}
{filteredAppointments.value?.length === 0 ? (<div className={"text-center py-16 text-gray-500"}> 暂无预约记录 </div>) : (<div className={"overflow-x-auto"}><table className={"appointments-table w-full"}><thead ><tr className={"border-b border-gray-200 bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>预约编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>商家名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>预约时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(filteredAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3"}><span className={"appointment-id font-medium text-blue-500"}>#
{row.id}</span></td>
<td className={"px-4 py-3"}><div className={"service-name font-medium text-gray-800"}>{row.serviceName}</div></td>
<td className={"px-4 py-3"}><div className={"merchant-name text-gray-600 text-sm"}>{row.merchantName}</div></td>
<td className={"px-4 py-3 text-center"}><div className={"appointment-time flex items-center justify-center gap-1 text-sm text-gray-600"}><Clock className={"w-4 h-4"} />
 
{formatDate(row.appointmentTime)}</div></td>
<td className={"px-4 py-3 text-center"}><Badge className={cn("text-xs rounded-full px-3 py-1", statusTagType(row.status))}>{statusMap[row.status] || row.status}</Badge></td>
<td className={"px-4 py-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Button className={"flex items-center gap-1"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDetail(row) }}><Eye className={"w-4 h-4"} />
 详情 </Button>
{canCancel(row.status) ? (<Button className={"flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCancel(row) }}><X className={"w-4 h-4"} />
 取消 </Button>) : null}</div></td></tr>))}</tbody></table></div>)}
null</CardContent></Card>
<div className={"stats-section mt-6"}><div className={"grid grid-cols-2 sm:grid-cols-4 gap-4"}><Card className={"stat-card text-center p-5 rounded-lg"}><div className={"stat-value text-3xl font-bold text-gray-800"}>{Array.isArray(appointments.value) ? appointments.value?.length : 0}</div>
<div className={"stat-label text-sm text-gray-500 mt-2"}>总预约数</div></Card>
<Card className={"stat-card text-center p-5 rounded-lg"}><div className={"stat-value text-3xl font-bold text-yellow-500"}>{Array.isArray(appointments.value) ? appointments.value?.filter((a: any) => a.status === 'pending').length : 0}</div>
<div className={"stat-label text-sm text-gray-500 mt-2"}>待处理</div></Card>
<Card className={"stat-card text-center p-5 rounded-lg"}><div className={"stat-value text-3xl font-bold text-blue-500"}>{Array.isArray(appointments.value) ? appointments.value?.filter((a: any) => a.status === 'confirmed').length : 0}</div>
<div className={"stat-label text-sm text-gray-500 mt-2"}>已确认</div></Card>
<Card className={"stat-card text-center p-5 rounded-lg"}><div className={"stat-value text-3xl font-bold text-green-500"}>{Array.isArray(appointments.value) ? appointments.value?.filter((a: any) => a.status === 'completed').length : 0}</div>
<div className={"stat-label text-sm text-gray-500 mt-2"}>已完成</div></Card></div></div></div>
<Dialog open={cancelDialogVisible.value} onOpenChange={(v) => { cancelDialogVisible.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >确认取消预约</DialogTitle></DialogHeader>
<div className={"cancel-dialog-content text-center py-5"}><X className={"warning-icon w-12 h-12 text-yellow-500 mx-auto mb-4"} />
<p className={"text-base text-gray-800 my-2"}>确定要取消该预约吗？</p>
<p className={"warning-text text-sm text-gray-500"}>此操作不可恢复</p></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { cancelDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmCancel}>确认取消</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >预约详情</DialogTitle></DialogHeader>
{currentAppointment.value ? (<div className={"detail-content py-2"}><div className={"space-y-3"}><div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>预约编号</span>
<span className={"flex-1 text-sm text-gray-800"}>#
{currentAppointment.value?.id}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>服务名称</span>
<span className={"flex-1 text-sm text-gray-800"}>{currentAppointment.value?.serviceName}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>商家名称</span>
<span className={"flex-1 text-sm text-gray-800"}>{currentAppointment.value?.merchantName}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>预约时间</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatDate(currentAppointment.value?.appointmentTime)}</span></div>
<div className={"flex border-b border-gray-100 py-2"}><span className={"w-24 text-sm text-gray-500"}>预约状态</span>
<span className={"flex-1"}><Badge className={cn("text-xs rounded-full px-3 py-1", statusTagType(currentAppointment.value?.status))}>{statusMap[currentAppointment.value?.status] || currentAppointment.value?.status}</Badge></span></div>
{currentAppointment.value?.notes ? (<div className={"flex py-2"}><span className={"w-24 text-sm text-gray-500"}>备注</span>
<span className={"flex-1 text-sm text-gray-800"}>{currentAppointment.value?.notes}</span></div>) : null}</div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{currentAppointment.value && canCancel(currentAppointment.value?.status) ? (<Button variant={"destructive"} onClick={(e) => { detailDialogVisible.value = false; handleCancel(currentAppointment.value) }}> 取消预约 </Button>) : null}</DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
