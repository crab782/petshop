// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/data/access-monitor/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Monitor, Search, RefreshCw, Eye, Download } from '@/migration/compat/icons'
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
interface AccessRecord {
  id: number
  recordNo: string
  accessType: string
  operator: string
  operatorIp: string
  targetResource: string
  accessResult: string
  riskLevel: string
  accessTime: string
  detail: string
}

const queryForm = reactive({
  recordNo: '',
  accessType: '',
  accessResult: '',
  riskLevel: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AccessRecord[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentRecord = ref<AccessRecord | null>(null)

const accessTypeOptions = [
  { label: '数据查询', value: 'query' },
  { label: '数据导出', value: 'export' },
  { label: '数据修改', value: 'modify' },
  { label: '数据删除', value: 'delete' },
  { label: '系统访问', value: 'system' }
]

const accessResultOptions = [
  { label: '成功', value: 'success' },
  { label: '失败', value: 'fail' },
  { label: '拒绝', value: 'denied' }
]

const riskLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const getAccessTypeText = (type: string) => {
  const option = accessTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getAccessResultText = (result: string) => {
  const option = accessResultOptions.find(item => item.value === result)
  return option?.label || result
}

const getAccessResultTag = (result: string) => {
  const tagMap: Record<string, string> = {
    success: 'secondary',
    fail: 'outline',
    denied: 'destructive'
  }
  return tagMap[result] || 'default'
}

const getRiskLevelText = (level: string) => {
  const option = riskLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getRiskLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        recordNo: 'ACS202401010001',
        accessType: 'export',
        operator: 'admin001',
        operatorIp: '192.168.1.100',
        targetResource: '用户数据表',
        accessResult: 'success',
        riskLevel: 'medium',
        accessTime: '2024-01-01 10:30:00',
        detail: '导出用户数据1000条'
      },
      {
        id: 2,
        recordNo: 'ACS202401010002',
        accessType: 'delete',
        operator: 'admin002',
        operatorIp: '192.168.1.101',
        targetResource: '订单数据表',
        accessResult: 'denied',
        riskLevel: 'high',
        accessTime: '2024-01-01 11:00:00',
        detail: '尝试删除订单数据，权限不足被拒绝'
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
  queryForm.accessType = ''
  queryForm.accessResult = ''
  queryForm.riskLevel = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: AccessRecord) => {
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
<div className={"vs-ihqjs7 p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Monitor className={"w-5 h-5 text-pink-500"} />
 数据访问监控 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>记录编号</label>
<Input className={"w-48"} value={queryForm.recordNo ?? ''} onChange={(e) => { queryForm.recordNo = e.target?.value ?? e }} placeholder={"请输入记录编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>访问类型</label>
<Select value={queryForm.accessType} onValueChange={(v) => { queryForm.accessType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(accessTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>访问结果</label>
<Select value={queryForm.accessResult} onValueChange={(v) => { queryForm.accessResult = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(accessResultOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>风险级别</label>
<Select value={queryForm.riskLevel} onValueChange={(v) => { queryForm.riskLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(riskLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出日志 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>记录编号</th>
<th className={"p-3 text-left font-medium w-28"}>访问类型</th>
<th className={"p-3 text-left font-medium w-24"}>操作人</th>
<th className={"p-3 text-left font-medium w-32"}>操作IP</th>
<th className={"p-3 text-left font-medium"}>目标资源</th>
<th className={"p-3 text-left font-medium w-24"}>访问结果</th>
<th className={"p-3 text-left font-medium w-24"}>风险级别</th>
<th className={"p-3 text-left font-medium w-36"}>访问时间</th>
<th className={"p-3 text-left font-medium w-24"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-pink-50': row.accessResult === 'denied' })}><td className={"p-3 font-mono text-sm"}>{row.recordNo}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getAccessTypeText(row.accessType)}</Badge></td>
<td className={"p-3"}>{row.operator}</td>
<td className={"p-3 font-mono text-sm"}>{row.operatorIp}</td>
<td className={"p-3"}>{row.targetResource}</td>
<td className={"p-3"}><Badge variant={getAccessResultTag(row.accessResult)}>{getAccessResultText(row.accessResult)}</Badge></td>
<td className={"p-3"}><Badge variant={getRiskLevelTag(row.riskLevel)}>{getRiskLevelText(row.riskLevel)}</Badge></td>
<td className={"p-3"}>{row.accessTime}</td>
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
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >访问记录详情</DialogTitle></DialogHeader>
{currentRecord.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>记录编号</label>
<div className={"font-mono"}>{currentRecord.value?.recordNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>访问类型</label>
<div ><Badge variant={"outline"}>{getAccessTypeText(currentRecord.value?.accessType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>操作人</label>
<div >{currentRecord.value?.operator}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>操作IP</label>
<div className={"font-mono"}>{currentRecord.value?.operatorIp}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>目标资源</label>
<div >{currentRecord.value?.targetResource}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>访问结果</label>
<div ><Badge variant={getAccessResultTag(currentRecord.value?.accessResult)}>{getAccessResultText(currentRecord.value?.accessResult)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>风险级别</label>
<div ><Badge variant={getRiskLevelTag(currentRecord.value?.riskLevel)}>{getRiskLevelText(currentRecord.value?.riskLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>访问时间</label>
<div >{currentRecord.value?.accessTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>详细信息</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentRecord.value?.detail}</div></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
