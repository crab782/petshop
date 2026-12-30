// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/data/compliance/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { FileCheck, Search, RefreshCw, Eye, Download } from '@/migration/compat/icons'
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
import { Progress } from '@/components/ui/progress'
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
interface ComplianceRecord {
  id: number
  recordNo: string
  complianceType: string
  checkItem: string
  checkResult: string
  score: number
  status: string
  checker: string
  checkTime: string
  detail: string
}

const queryForm = reactive({
  recordNo: '',
  complianceType: '',
  checkResult: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<ComplianceRecord[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentRecord = ref<ComplianceRecord | null>(null)

const complianceTypeOptions = [
  { label: '数据安全', value: 'data_security' },
  { label: '隐私保护', value: 'privacy' },
  { label: '访问控制', value: 'access_control' },
  { label: '审计合规', value: 'audit' },
  { label: '数据备份', value: 'backup' }
]

const checkResultOptions = [
  { label: '通过', value: 'pass' },
  { label: '不通过', value: 'fail' },
  { label: '部分通过', value: 'partial' }
]

const statusOptions = [
  { label: '待整改', value: 'pending' },
  { label: '整改中', value: 'rectifying' },
  { label: '已完成', value: 'completed' }
]

const getComplianceTypeText = (type: string) => {
  const option = complianceTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getCheckResultText = (result: string) => {
  const option = checkResultOptions.find(item => item.value === result)
  return option?.label || result
}

const getCheckResultTag = (result: string) => {
  const tagMap: Record<string, string> = {
    pass: 'secondary',
    fail: 'destructive',
    partial: 'outline'
  }
  return tagMap[result] || 'default'
}

const getStatusText = (status: string) => {
  const option = statusOptions.find(item => item.value === status)
  return option?.label || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    pending: 'destructive',
    rectifying: 'outline',
    completed: 'secondary'
  }
  return tagMap[status] || 'default'
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        recordNo: 'CMP202401010001',
        complianceType: 'data_security',
        checkItem: '敏感数据加密存储',
        checkResult: 'pass',
        score: 95,
        status: 'completed',
        checker: '系统自动检测',
        checkTime: '2024-01-01 10:00:00',
        detail: '所有敏感数据均已加密存储，符合安全规范'
      },
      {
        id: 2,
        recordNo: 'CMP202401010002',
        complianceType: 'privacy',
        checkItem: '用户隐私协议更新',
        checkResult: 'partial',
        score: 65,
        status: 'rectifying',
        checker: '合规专员',
        checkTime: '2024-01-01 11:00:00',
        detail: '隐私协议部分条款需要更新以符合最新法规要求'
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
  queryForm.complianceType = ''
  queryForm.checkResult = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: ComplianceRecord) => {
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
<div className={"vs-oask8t p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileCheck className={"w-5 h-5 text-teal-500"} />
 数据合规管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>记录编号</label>
<Input className={"w-48"} value={queryForm.recordNo ?? ''} onChange={(e) => { queryForm.recordNo = e.target?.value ?? e }} placeholder={"请输入记录编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>合规类型</label>
<Select value={queryForm.complianceType} onValueChange={(v) => { queryForm.complianceType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(complianceTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>检测结果</label>
<Select value={queryForm.checkResult} onValueChange={(v) => { queryForm.checkResult = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(checkResultOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报告 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>记录编号</th>
<th className={"p-3 text-left font-medium w-28"}>合规类型</th>
<th className={"p-3 text-left font-medium"}>检测项</th>
<th className={"p-3 text-left font-medium w-24"}>检测结果</th>
<th className={"p-3 text-center font-medium w-28"}>合规分数</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-28"}>检测人</th>
<th className={"p-3 text-left font-medium w-36"}>检测时间</th>
<th className={"p-3 text-left font-medium w-24"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50 transition-colors"} key={row.id}><td className={"p-3 font-mono text-sm"}>{row.recordNo}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getComplianceTypeText(row.complianceType)}</Badge></td>
<td className={"p-3"}>{row.checkItem}</td>
<td className={"p-3"}><Badge variant={getCheckResultTag(row.checkResult)}>{getCheckResultText(row.checkResult)}</Badge></td>
<td className={"p-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Progress className={"w-16 h-2"} value={row.score} />
<span className={cn("text-sm font-medium", getScoreColor(row.score))}>{row.score}</span></div></td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.checker}</td>
<td className={"p-3"}>{row.checkTime}</td>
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
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >合规检测详情</DialogTitle></DialogHeader>
{currentRecord.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>记录编号</label>
<div className={"font-mono"}>{currentRecord.value?.recordNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>合规类型</label>
<div ><Badge variant={"outline"}>{getComplianceTypeText(currentRecord.value?.complianceType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>检测项</label>
<div >{currentRecord.value?.checkItem}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>检测结果</label>
<div ><Badge variant={getCheckResultTag(currentRecord.value?.checkResult)}>{getCheckResultText(currentRecord.value?.checkResult)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>合规分数</label>
<div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} value={currentRecord.value?.score} />
<span className={cn("font-bold", getScoreColor(currentRecord.value?.score))}>{currentRecord.value?.score}</span></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentRecord.value?.status)}>{getStatusText(currentRecord.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>检测人</label>
<div >{currentRecord.value?.checker}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>检测时间</label>
<div >{currentRecord.value?.checkTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>检测详情</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentRecord.value?.detail}</div></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
