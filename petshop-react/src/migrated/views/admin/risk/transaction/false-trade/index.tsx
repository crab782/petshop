// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/transaction/false-trade/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertCircle, Search, RefreshCw, Eye, Check, X, Download } from '@/migration/compat/icons'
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
interface FalseTrade {
  id: number
  tradeNo: string
  userId: number
  userName: string
  merchantId: number
  merchantName: string
  tradeAmount: number
  tradeType: string
  riskLevel: string
  riskScore: number
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  riskFeatures: string
}

const queryForm = reactive({
  tradeNo: '',
  userName: '',
  tradeType: '',
  riskLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<FalseTrade[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentTrade = ref<FalseTrade | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const tradeTypeOptions = [
  { label: '虚假购买', value: 'fake_purchase' },
  { label: '虚假评价', value: 'fake_review' },
  { label: '刷单', value: 'brush_order' },
  { label: '套利', value: 'arbitrage' }
]

const riskLevelOptions = [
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

const getTradeTypeText = (type: string) => {
  const option = tradeTypeOptions.find(item => item.value === type)
  return option?.label || type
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

const formatRiskFeatures = (features: string) => {
  try {
    return JSON.stringify(JSON.parse(features), null, 2)
  } catch {
    return features
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        tradeNo: 'TRD202401010001',
        userId: 1001,
        userName: 'user001',
        merchantId: 2001,
        merchantName: '宠物乐园',
        tradeAmount: 2999.00,
        tradeType: 'fake_purchase',
        riskLevel: 'high',
        riskScore: 78,
        status: 'pending',
        createTime: '2024-01-01 10:30:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"ip_same": true, "device_same": true, "time_abnormal": true}'
      },
      {
        id: 2,
        tradeNo: 'TRD202401010002',
        userId: 1002,
        userName: 'user002',
        merchantId: 2002,
        merchantName: '萌宠之家',
        tradeAmount: 1599.00,
        tradeType: 'fake_review',
        riskLevel: 'medium',
        riskScore: 55,
        status: 'processing',
        createTime: '2024-01-01 11:00:00',
        handleTime: '',
        handler: '',
        handleResult: '',
        riskFeatures: '{"review_pattern": true}'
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
  queryForm.tradeNo = ''
  queryForm.userName = ''
  queryForm.tradeType = ''
  queryForm.riskLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: FalseTrade) => {
  currentTrade.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: FalseTrade) => {
  currentTrade.value = row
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

const handleIgnore = async (row: FalseTrade) => {
  if (confirm('确定要忽略该交易吗？')) {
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
<div className={"vs-j7edp0 p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5 text-orange-500"} />
 虚假交易管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>交易号</label>
<Input className={"w-48"} value={queryForm.tradeNo ?? ''} onChange={(e) => { queryForm.tradeNo = e.target?.value ?? e }} placeholder={"请输入交易号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>用户名</label>
<Input className={"w-36"} value={queryForm.userName ?? ''} onChange={(e) => { queryForm.userName = e.target?.value ?? e }} placeholder={"请输入用户名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>交易类型</label>
<Select value={queryForm.tradeType} onValueChange={(v) => { queryForm.tradeType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(tradeTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>风险级别</label>
<Select value={queryForm.riskLevel} onValueChange={(v) => { queryForm.riskLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(riskLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出数据 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>交易号</th>
<th className={"p-3 text-left font-medium w-24"}>用户</th>
<th className={"p-3 text-left font-medium w-32"}>商家</th>
<th className={"p-3 text-right font-medium w-28"}>交易金额</th>
<th className={"p-3 text-left font-medium w-28"}>交易类型</th>
<th className={"p-3 text-left font-medium w-24"}>风险级别</th>
<th className={"p-3 text-center font-medium w-24"}>风险分</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>创建时间</th>
<th className={"p-3 text-left font-medium w-48"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-orange-50': row.status === 'pending' })}><td className={"p-3 font-mono text-sm"}>{row.tradeNo}</td>
<td className={"p-3"}>{row.userName}</td>
<td className={"p-3"}>{row.merchantName}</td>
<td className={"p-3 text-right"}>¥
{row.tradeAmount.toFixed(2)}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getTradeTypeText(row.tradeType)}</Badge></td>
<td className={"p-3"}><Badge variant={getRiskLevelTag(row.riskLevel)}>{getRiskLevelText(row.riskLevel)}</Badge></td>
<td className={"p-3 text-center"}><span className={cn("", row.riskScore >= 70 ? 'text-orange-500 font-bold' : '')}>{row.riskScore}</span></td>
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
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >交易详情</DialogTitle></DialogHeader>
{currentTrade.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>交易号</label>
<div className={"font-mono"}>{currentTrade.value?.tradeNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>用户</label>
<div >{currentTrade.value?.userName}
 (ID: 
{currentTrade.value?.userId}
)</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>商家</label>
<div >{currentTrade.value?.merchantName}
 (ID: 
{currentTrade.value?.merchantId}
)</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>交易金额</label>
<div className={"font-bold"}>¥
{currentTrade.value?.tradeAmount.toFixed(2)}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>交易类型</label>
<div ><Badge variant={"outline"}>{getTradeTypeText(currentTrade.value?.tradeType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>风险级别</label>
<div ><Badge variant={getRiskLevelTag(currentTrade.value?.riskLevel)}>{getRiskLevelText(currentTrade.value?.riskLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>风险分数</label>
<div className={cn("", currentTrade.value?.riskScore >= 70 ? 'text-orange-500 font-bold' : '')}>{currentTrade.value?.riskScore}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentTrade.value?.status)}>{getStatusText(currentTrade.value?.status)}</Badge></div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>创建时间</label>
<div >{currentTrade.value?.createTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>风险特征</label>
<textarea className={"w-full h-28 p-2 border rounded-md bg-muted text-sm font-mono"} value={formatRiskFeatures(currentTrade.value?.riskFeatures)} readOnly={true} /></div>
{currentTrade.value?.handler ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div >{currentTrade.value?.handler}</div></div>) : null}
{currentTrade.value?.handleTime ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理时间</label>
<div >{currentTrade.value?.handleTime}</div></div>) : null}
{currentTrade.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div >{currentTrade.value?.handleResult}</div></div>) : null}</div></div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >处理虚假交易</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>交易号</label>
<Input modelValue={currentTrade.value?.tradeNo} disabled={true} /></div>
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
