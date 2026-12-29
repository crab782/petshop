// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-records/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Plus, Eye, Check } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecords, updateServiceRecord, type ServiceRecordDTO } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const serviceRecords = ref<ServiceRecordDTO[]>([])
const loading = ref(false)
const searchKeyword = ref('')
const searchStatus = ref('all')
const startDate = ref('')
const endDate = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const filteredRecords = computed(() => {
  let result = serviceRecords.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.recordNo?.toLowerCase().includes(keyword) ||
      item.userName?.toLowerCase().includes(keyword) ||
      item.petName?.toLowerCase().includes(keyword) ||
      item.serviceItemName?.toLowerCase().includes(keyword) ||
      item.technicianName?.toLowerCase().includes(keyword)
    )
  }

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (startDate.value && endDate.value) {
    const start = startDate.value
    const end = endDate.value
    result = result.filter(item => {
      const recordDate = dayjs(item.startTime)
      return recordDate.isAfter(dayjs(start).subtract(1, 'day')) && recordDate.isBefore(dayjs(end).add(1, 'day'))
    })
  }

  return result
})

const paginatedRecords = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const totalCount = computed(() => filteredRecords.value.length)

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    in_progress: 'default',
    completed: 'default',
    cancelled: 'secondary'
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

const fetchServiceRecords = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: page.value - 1,
      size: pageSize.value,
      sortBy: 'createdAt',
      sortDir: 'desc',
      status: searchStatus.value !== 'all' ? searchStatus.value : undefined,
      keyword: searchKeyword.value || undefined
    })
    
    if (res && res.list) {
      serviceRecords.value = res.list
      total.value = res.total || 0
    } else {
      serviceRecords.value = []
      total.value = 0
    }
  } catch (error) {
    toast.error('获取服务记录列表失败')
    serviceRecords.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: ServiceRecordDTO) => {
  router.push(`/merchant/pms/service-records/detail?id=${row.id}`)
}

const handleComplete = async (row: ServiceRecordDTO) => {
  try {
    await updateServiceRecord(row.id, {
      endTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      status: 'completed'
    })
    toast.success('服务已完成')
    fetchServiceRecords()
  } catch (error) {
    toast.error('完成服务失败')
  }
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
  fetchServiceRecords()
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
  fetchServiceRecords()
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  startDate.value = ''
  endDate.value = ''
  page.value = 1
  fetchServiceRecords()
}

const goToCreateRecord = () => {
  router.push('/merchant/pms/service-records/create')
}

const exportRecords = () => {
  const data = filteredRecords.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['记录编号', '预约编号', '用户名称', '宠物名称', '服务名称', '技师', '开始时间', '结束时间', '时长 (分钟)', '状态', '质量评分']
  const rows = data.map(item => [
    item.recordNo || '-',
    item.appointmentNo || '-',
    item.userName || '-',
    item.petName || '-',
    item.serviceItemName || '-',
    item.technicianName || '-',
    dayjs(item.startTime).format('YYYY-MM-DD HH:mm:ss'),
    item.endTime ? dayjs(item.endTime).format('YYYY-MM-DD HH:mm:ss') : '-',
    item.actualDuration || '-',
    getStatusText(item.status),
    item.qualityScore ? item.qualityScore.toFixed(1) : '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `服务记录_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  toast.success('导出成功')
}

const inProgressCount = computed(() => serviceRecords.value.filter(r => r.status === 'in_progress').length)
const completedCount = computed(() => serviceRecords.value.filter(r => r.status === 'completed').length)
const avgScore = computed(() => {
  const scored = serviceRecords.value.filter(r => r.qualityScore)
  return scored.length > 0 ? (scored.reduce((sum, r) => sum + (r.qualityScore || 0), 0) / scored.length).toFixed(1) : '0.0'
})

onMounted(() => {
  fetchServiceRecords()
})

    return { __jsx: () => (
<div className={"vs-a5mdzh p-6 space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}><Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold"}>{totalCount.value}</div>
<div className={"text-sm text-gray-500 mt-1"}>总记录数</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-blue-600"}>{inProgressCount.value}</div>
<div className={"text-sm text-gray-500 mt-1"}>进行中</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-green-600"}>{completedCount.value}</div>
<div className={"text-sm text-gray-500 mt-1"}>已完成</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-orange-600"}>{avgScore.value}</div>
<div className={"text-sm text-gray-500 mt-1"}>平均评分</div></div></CardContent></Card></div>
<Card ><CardHeader ><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"}><CardTitle >服务记录管理</CardTitle>
<div className={"flex items-center gap-2"}><Button onClick={goToCreateRecord}><Plus className={"w-4 h-4 mr-2"} />
 添加记录 </Button>
<Button variant={"outline"} onClick={fetchServiceRecords}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button>
<Button variant={"default"} onClick={exportRecords}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-3 mb-6"}><Input className={"w-48"} placeholder={"搜索记录编号/用户/宠物/服务/技师"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (fetchServiceRecords)(e) }} />
<Select onValueChange={(v) => { fetchServiceRecords }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"状态筛选"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<div className={"flex items-center gap-2"}><Input className={"w-32"} type={"date"} placeholder={"开始日期"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-32"} type={"date"} placeholder={"结束日期"} /></div>
<Button variant={"outline"} onClick={resetFilters}>重置</Button></div>
<div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>记录编号</TableHead>
<TableHead className={"w-28"}>预约编号</TableHead>
<TableHead className={"w-24"}>用户名称</TableHead>
<TableHead className={"w-24"}>宠物名称</TableHead>
<TableHead className={"w-36"}>服务名称</TableHead>
<TableHead className={"w-24"}>技师</TableHead>
<TableHead className={"w-36"}>开始时间</TableHead>
<TableHead className={"w-36"}>结束时间</TableHead>
<TableHead className={"w-24"}>时长 (分钟)</TableHead>
<TableHead className={"w-20"}>质量评分</TableHead>
<TableHead className={"w-20"}>状态</TableHead>
<TableHead className={"w-32"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRecords.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.recordNo}</TableCell>
<TableCell >{row.appointmentNo}</TableCell>
<TableCell >{row.userName}</TableCell>
<TableCell >{row.petName}</TableCell>
<TableCell >{row.serviceItemName}</TableCell>
<TableCell >{row.technicianName}</TableCell>
<TableCell >{dayjs(row.startTime).format('YYYY-MM-DD HH:mm')}</TableCell>
<TableCell >{row.endTime ? dayjs(row.endTime).format('YYYY-MM-DD HH:mm') : '-'}</TableCell>
<TableCell >{row.actualDuration || '-'}</TableCell>
<TableCell ><Badge variant={"default"}>{row.qualityScore.toFixed(1)}</Badge>
null</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button className={"text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleComplete(row) }}><Check className={"w-4 h-4 mr-1"} />
 完成 </Button></div></TableCell></TableRow>))}
<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"12"}>暂无服务记录数据</TableCell></TableRow></TableBody></Table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}>共 
{totalCount.value}
 条记录</div>
<div className={"flex items-center gap-2"}><Select onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10条/页</SelectItem>
<SelectItem value={20}>20条/页</SelectItem>
<SelectItem value={50}>50条/页</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { page.value--; handlePageChange(page.value) }}> 上一页 </Button>
<span className={"text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(totalCount.value / pageSize.value)} onClick={(e) => { page.value++; handlePageChange(page.value) }}> 下一页 </Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
