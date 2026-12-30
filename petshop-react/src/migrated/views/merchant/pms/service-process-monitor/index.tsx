// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-process-monitor/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Search,
  RefreshCw,
  FileText,
  Plus,
  ChevronLeft,
  ChevronRight
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecords, type ServiceRecordDTO } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const processMonitorList = ref<ServiceRecordDTO[]>([])
const loading = ref(false)
const searchStatus = ref('all')
const searchTechnician = ref('')
const page = ref(1)
const pageSize = ref(10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const technicianOptions = [
  { value: '', label: '全部' },
  { value: '张师傅', label: '张师傅' },
  { value: '李师傅', label: '李师傅' },
  { value: '王师傅', label: '王师傅' }
]

const getStatusType = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive'> = {
    in_progress: 'default',
    completed: 'secondary',
    cancelled: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const filteredRecords = computed(() => {
  let result = processMonitorList.value

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchTechnician.value) {
    result = result.filter(item => item.technicianName?.includes(searchTechnician.value))
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const totalCount = computed(() => filteredRecords.value.length)

const fetchProcessMonitorData = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      processMonitorList.value = res.list
    } else {
      processMonitorList.value = []
    }
  } catch (error) {
    console.error('获取服务流程监控数据失败:', error)
    toast.error('获取服务流程监控数据失败，请稍后重试')
    processMonitorList.value = []
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  searchStatus.value = 'all'
  searchTechnician.value = ''
  page.value = 1
}

onMounted(() => {
  fetchProcessMonitorData()
})

    return { __jsx: () => (
<div className={"vs-9xqr95 p-6 space-y-6"}><Card ><CardHeader ><CardTitle >服务流程监控</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"}><div ><div className={"text-sm text-gray-500 mb-1"}>总服务数</div>
<div className={"text-3xl font-bold"}>{totalCount.value}</div></div>
<div ><div className={"text-sm text-gray-500 mb-1"}>进行中</div>
<div className={"text-3xl font-bold text-blue-600"}>{processMonitorList.value?.filter(r => r.status === 'in_progress').length}</div></div>
<div ><div className={"text-sm text-gray-500 mb-1"}>已完成</div>
<div className={"text-3xl font-bold text-green-600"}>{processMonitorList.value?.filter(r => r.status === 'completed').length}</div></div></div>
<div className={"flex flex-wrap gap-3 mb-6"}><Input className={"w-40"} value={searchTechnician.value ?? ''} onChange={(e) => { searchTechnician.value = e.target?.value ?? e }} placeholder={"搜索技师"} />
<Select value={searchStatus.value} onValueChange={(v) => { searchStatus.value = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<Button variant={"outline"} onClick={resetFilters}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div>
<div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>服务记录编号</TableHead>
<TableHead className={"w-36"}>预约时间</TableHead>
<TableHead className={"w-20"}>用户</TableHead>
<TableHead className={"w-24"}>服务类型</TableHead>
<TableHead className={"w-20"}>技师</TableHead>
<TableHead className={"w-24"}>开始时间</TableHead>
<TableHead className={"w-24"}>结束时间</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead className={"w-32"}>进度</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"font-mono text-sm"}>{row.recordNo || row.appointmentNo || '-'}</TableCell>
<TableCell >{dayjs(row.appointmentDate).format('YYYY-MM-DD HH:mm')}</TableCell>
<TableCell >{row.userName || '-'}</TableCell>
<TableCell >{row.serviceItemName || '-'}</TableCell>
<TableCell >{row.technicianName || '-'}</TableCell>
<TableCell >{row.startTime ? dayjs(row.startTime).format('YYYY-MM-DD HH:mm') : '-'}</TableCell>
<TableCell >{row.endTime ? dayjs(row.endTime).format('YYYY-MM-DD HH:mm') : '-'}</TableCell>
<TableCell ><Badge variant={getStatusType(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full transition-all"} style={[{ width: row.status === 'completed' ? '100%' : row.status === 'in_progress' ? '60%' : '0%' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-gray-500"}>{row.status === 'completed' ? '100%' : row.status === 'in_progress' ? '60%' : '0%'}</span></div></TableCell></TableRow>))}
{paginatedRecords.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"9"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}>共 
{totalCount.value}
 条记录</div>
<div className={"flex items-center gap-2"}><Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }}><SelectTrigger className={"w-24"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10/页</SelectItem>
<SelectItem value={"20"}>20/页</SelectItem>
<SelectItem value={"50"}>50/页</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { page.value-- }}><ChevronLeft className={"w-4 h-4"} /></Button>
<span className={"text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(totalCount.value / pageSize.value)} onClick={(e) => { page.value++ }}><ChevronRight className={"w-4 h-4"} /></Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
