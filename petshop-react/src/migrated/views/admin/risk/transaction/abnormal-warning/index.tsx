// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/transaction/abnormal-warning/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertOctagon, Search, RefreshCw, Eye, Check, X, Download } from '@/migration/compat/icons'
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
import { DialogFooter } from '@/components/ui/dialog'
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
interface AbnormalWarning {
  id: number
  warningNo: string
  warningType: string
  warningLevel: string
  targetId: string
  targetType: string
  targetName: string
  riskScore: number
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  warningDetail: string
}

const queryForm = reactive({
  warningNo: '',
  warningType: '',
  warningLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AbnormalWarning[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentWarning = ref<AbnormalWarning | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const warningTypeOptions = [
  { label: '交易异常', value: 'transaction' },
  { label: '行为异常', value: 'behavior' },
  { label: '账户异常', value: 'account' },
  { label: '设备异常', value: 'device' },
  { label: '地域异常', value: 'region' }
]

const warningLevelOptions = [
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

const getWarningTypeText = (type: string) => {
  const option = warningTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getWarningLevelText = (level: string) => {
  const option = warningLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getWarningLevelTag = (level: string) => {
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
        warningNo: 'WRN202401010001',
        warningType: 'transaction',
        warningLevel: 'high',
        targetId: '1001',
        targetType: 'user',
        targetName: 'user001',
        riskScore: 75,
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        warningDetail: '短时间内频繁下单并取消，存在恶意行为风险'
      },
      {
        id: 2,
        warningNo: 'WRN202401010002',
        warningType: 'behavior',
        warningLevel: 'medium',
        targetId: '2001',
        targetType: 'merchant',
        targetName: '宠物乐园',
        riskScore: 55,
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        warningDetail: '商家登录IP频繁变化，存在账户安全风险'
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
  queryForm.warningNo = ''
  queryForm.warningType = ''
  queryForm.warningLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: AbnormalWarning) => {
  currentWarning.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: AbnormalWarning) => {
  currentWarning.value = row
  handleForm.status = 'handled'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!handleForm.handleResult.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  handleLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('处理成功')
    handleDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    handleLoading.value = false
  }
}

const handleIgnore = async (row: AbnormalWarning) => {
  if (confirm('确定要忽略该预警吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('已忽略')
      fetchData()
    } catch (error) {
      toast.error('操作失败')
    }
  }
}

const handleExport = async () => {
  toast.success('导出成功')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-iuntdn p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertOctagon className={"w-5 h-5 text-yellow-500"} />
 异常预警管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警编号</label>
<Input className={"w-48"} value={queryForm.warningNo ?? ''} onChange={(e) => { queryForm.warningNo = e.target?.value ?? e }} placeholder={"请输入预警编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警类型</label>
<Select value={queryForm.warningType} onValueChange={(v) => { queryForm.warningType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(warningTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警级别</label>
<Select value={queryForm.warningLevel} onValueChange={(v) => { queryForm.warningLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(warningLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>预警编号</th>
<th className={"p-3 text-left font-medium w-28"}>预警类型</th>
<th className={"p-3 text-left font-medium w-24"}>预警级别</th>
<th className={"p-3 text-left font-medium w-24"}>目标对象</th>
<th className={"p-3 text-center font-medium w-24"}>风险分</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>创建时间</th>
<th className={"p-3 text-left font-medium w-48"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-yellow-50': row.status === 'pending' })}><td className={"p-3 font-mono text-sm"}>{row.warningNo}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getWarningTypeText(row.warningType)}</Badge></td>
<td className={"p-3"}><Badge variant={getWarningLevelTag(row.warningLevel)}>{getWarningLevelText(row.warningLevel)}</Badge></td>
<td className={"p-3"}>{row.targetName}</td>
<td className={"p-3 text-center"}><span className={cn("", row.riskScore >= 70 ? 'text-yellow-600 font-bold' : '')}>{row.riskScore}</span></td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.createTime}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button className={"text-green-600"} variant={"link"} size={"sm"} disabled={row.status === 'handled' || row.status === 'ignored'} onClick={(e) => { handleProcess(row) }}><Check className={"w-4 h-4 mr-1"} />
 处理 </Button>
<Button className={"text-orange-600"} variant={"link"} size={"sm"} disabled={row.status === 'handled' || row.status === 'ignored'} onClick={(e) => { handleIgnore(row) }}><X className={"w-4 h-4 mr-1"} />
 忽略 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between p-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={tableData.value?.length < pagination.pageSize} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >预警详情</DialogTitle></DialogHeader>
{currentWarning.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警编号</label>
<div className={"font-mono"}>{currentWarning.value?.warningNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警类型</label>
<div ><Badge variant={"outline"}>{getWarningTypeText(currentWarning.value?.warningType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预警级别</label>
<div ><Badge variant={getWarningLevelTag(currentWarning.value?.warningLevel)}>{getWarningLevelText(currentWarning.value?.warningLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>风险分数</label>
<div className={cn("", currentWarning.value?.riskScore >= 70 ? 'text-yellow-600 font-bold' : '')}>{currentWarning.value?.riskScore}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>目标对象</label>
<div >{currentWarning.value?.targetName}
 (
{currentWarning.value?.targetType}
)</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentWarning.value?.status)}>{getStatusText(currentWarning.value?.status)}</Badge></div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>创建时间</label>
<div >{currentWarning.value?.createTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>预警详情</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentWarning.value?.warningDetail}</div></div>
{currentWarning.value?.handler ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div >{currentWarning.value?.handler}</div></div>) : null}
{currentWarning.value?.handleTime ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理时间</label>
<div >{currentWarning.value?.handleTime}</div></div>) : null}
{currentWarning.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div >{currentWarning.value?.handleResult}</div></div>) : null}</div></div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >处理异常预警</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警编号</label>
<Input modelValue={currentWarning.value?.warningNo} disabled={true} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>处理状态</label>
<Select value={handleForm.status} onValueChange={(v) => { handleForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择处理状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"handled"}>已处理</SelectItem>
<SelectItem value={"ignored"}>已忽略</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>处理结果 
<span className={"text-destructive"}>*</span></label>
<textarea className={"w-full h-28 p-2 border rounded-md resize-none"} value={handleForm.handleResult ?? ''} onChange={(e) => { handleForm.handleResult = e.target.value }} placeholder={"请输入处理结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button loading={handleLoading.value} onClick={handleSubmitHandle}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
