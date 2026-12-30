// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/data/anomaly-detection/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Activity, Search, RefreshCw, Eye, Download } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AnomalyRecord {
  id: number
  recordNo: string
  anomalyType: string
  dataSource: string
  anomalyLevel: string
  description: string
  detectedAt: string
  status: string
  handler: string
  handleResult: string
  detail: string
}

const queryForm = reactive({
  recordNo: '',
  anomalyType: '',
  anomalyLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AnomalyRecord[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentRecord = ref<AnomalyRecord | null>(null)

const anomalyTypeOptions = [
  { label: '数据异常', value: 'data' },
  { label: '流量异常', value: 'traffic' },
  { label: '访问异常', value: 'access' },
  { label: '性能异常', value: 'performance' },
  { label: '业务异常', value: 'business' }
]

const anomalyLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已处理', value: 'handled' },
  { label: '已忽略', value: 'ignored' }
]

const getAnomalyTypeText = (type: string) => {
  const option = anomalyTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getAnomalyLevelText = (level: string) => {
  const option = anomalyLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getAnomalyLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'outline',
    processing: 'default',
    handled: 'secondary',
    ignored: 'outline'
  }
  return tagMap[status] || 'default'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        recordNo: 'ANM202401010001',
        anomalyType: 'traffic',
        dataSource: 'API网关',
        anomalyLevel: 'high',
        description: 'API请求量异常增长，超出正常阈值200%',
        detectedAt: '2024-01-01 10:30:00',
        status: 'pending',
        handler: '',
        handleResult: '',
        detail: '过去1小时内API请求量达到50000次，较日常平均值增长200%'
      },
      {
        id: 2,
        recordNo: 'ANM202401010002',
        anomalyType: 'data',
        dataSource: '订单数据库',
        anomalyLevel: 'medium',
        description: '订单数据写入延迟异常',
        detectedAt: '2024-01-01 11:00:00',
        status: 'processing',
        handler: '运维工程师',
        handleResult: '',
        detail: '数据库写入延迟从平均50ms上升至300ms'
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.recordNo = ''
  queryForm.anomalyType = ''
  queryForm.anomalyLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: AnomalyRecord) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

const handleExport = async () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-5resbt p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Activity className={"w-5 h-5 text-cyan-500"} />
 数据异常检测 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>记录编号</label>
<Input className={"w-48"} value={queryForm.recordNo ?? ''} onChange={(e) => { queryForm.recordNo = e.target?.value ?? e }} placeholder={"请输入记录编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>异常类型</label>
<Select value={queryForm.anomalyType} onValueChange={(v) => { queryForm.anomalyType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(anomalyTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>异常级别</label>
<Select value={queryForm.anomalyLevel} onValueChange={(v) => { queryForm.anomalyLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(anomalyLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>记录编号</th>
<th className={"p-3 text-left font-medium w-28"}>异常类型</th>
<th className={"p-3 text-left font-medium w-28"}>数据源</th>
<th className={"p-3 text-left font-medium w-24"}>异常级别</th>
<th className={"p-3 text-left font-medium"}>描述</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>检测时间</th>
<th className={"p-3 text-left font-medium w-24"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-cyan-50': row.status === 'pending' })}><td className={"p-3 font-mono text-sm"}>{row.recordNo}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getAnomalyTypeText(row.anomalyType)}</Badge></td>
<td className={"p-3"}>{row.dataSource}</td>
<td className={"p-3"}><Badge variant={getAnomalyLevelTag(row.anomalyLevel)}>{getAnomalyLevelText(row.anomalyLevel)}</Badge></td>
<td className={"p-3 text-sm"}>{row.description}</td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.detectedAt}</td>
<td className={"p-3"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between p-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={tableData.value?.length < pagination.pageSize} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >异常检测详情</DialogTitle></DialogHeader>
{currentRecord.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>记录编号</label>
<div className={"font-mono"}>{currentRecord.value?.recordNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>异常类型</label>
<div ><Badge variant={"outline"}>{getAnomalyTypeText(currentRecord.value?.anomalyType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>数据源</label>
<div >{currentRecord.value?.dataSource}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>异常级别</label>
<div ><Badge variant={getAnomalyLevelTag(currentRecord.value?.anomalyLevel)}>{getAnomalyLevelText(currentRecord.value?.anomalyLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentRecord.value?.status)}>{getStatusText(currentRecord.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>检测时间</label>
<div >{currentRecord.value?.detectedAt}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>异常描述</label>
<div >{currentRecord.value?.description}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>详细信息</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentRecord.value?.detail}</div></div>
{currentRecord.value?.handler ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div >{currentRecord.value?.handler}</div></div>) : null}
{currentRecord.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div >{currentRecord.value?.handleResult}</div></div>) : null}</div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
