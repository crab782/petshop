// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/security/attack-detection/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Radar, Search, RefreshCw, Eye, Check, X, Download } from '@/migration/compat/icons'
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
interface AttackRecord {
  id: number
  recordNo: string
  attackType: string
  attackLevel: string
  sourceIp: string
  targetService: string
  attackTime: string
  status: string
  createTime: string
  handleTime: string
  handler: string
  handleResult: string
  detail: string
}

const queryForm = reactive({
  recordNo: '',
  attackType: '',
  attackLevel: '',
  status: ''
})

const dateRange = ref<[string, string]>()

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AttackRecord[]>([])
const loading = ref(false)

const detailDialogVisible = ref(false)
const currentRecord = ref<AttackRecord | null>(null)

const handleDialogVisible = ref(false)
const handleLoading = ref(false)
const handleForm = reactive({
  status: '',
  handleResult: ''
})

const attackTypeOptions = [
  { label: 'SQL注入', value: 'sql_injection' },
  { label: 'XSS攻击', value: 'xss' },
  { label: 'DDoS攻击', value: 'ddos' },
  { label: '暴力破解', value: 'brute_force' },
  { label: '端口扫描', value: 'port_scan' },
  { label: '恶意爬虫', value: 'malicious_crawler' }
]

const attackLevelOptions = [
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

const getAttackTypeText = (type: string) => {
  const option = attackTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getAttackLevelText = (level: string) => {
  const option = attackLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getAttackLevelTag = (level: string) => {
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
        recordNo: 'ATK202401010001',
        attackType: 'ddos',
        attackLevel: 'critical',
        sourceIp: '45.33.32.156',
        targetService: 'API网关',
        attackTime: '2024-01-01 10:30:00',
        status: 'pending',
        createTime: '2024-01-01 10:30:05',
        handleTime: '',
        handler: '',
        handleResult: '',
        detail: '检测到大量异常请求，疑似DDoS攻击'
      },
      {
        id: 2,
        recordNo: 'ATK202401010002',
        attackType: 'sql_injection',
        attackLevel: 'high',
        sourceIp: '192.168.1.100',
        targetService: '用户服务',
        attackTime: '2024-01-01 11:00:00',
        status: 'processing',
        createTime: '2024-01-01 11:00:05',
        handleTime: '',
        handler: '',
        handleResult: '',
        detail: '检测到SQL注入攻击尝试'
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
  queryForm.attackType = ''
  queryForm.attackLevel = ''
  queryForm.status = ''
  dateRange.value = undefined
  handleSearch()
}

const handleViewDetail = (row: AttackRecord) => {
  currentRecord.value = row
  detailDialogVisible.value = true
}

const handleProcess = (row: AttackRecord) => {
  currentRecord.value = row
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

const handleIgnore = async (row: AttackRecord) => {
  if (confirm('确定要忽略该攻击记录吗？')) {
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
<div className={"vs-mj0wj2 p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Radar className={"w-5 h-5 text-red-500"} />
 攻击检测管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>记录编号</label>
<Input className={"w-48"} value={queryForm.recordNo ?? ''} onChange={(e) => { queryForm.recordNo = e.target?.value ?? e }} placeholder={"请输入记录编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>攻击类型</label>
<Select value={queryForm.attackType} onValueChange={(v) => { queryForm.attackType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(attackTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>攻击级别</label>
<Select value={queryForm.attackLevel} onValueChange={(v) => { queryForm.attackLevel = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(attackLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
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
<th className={"p-3 text-left font-medium w-28"}>攻击类型</th>
<th className={"p-3 text-left font-medium w-24"}>攻击级别</th>
<th className={"p-3 text-left font-medium w-32"}>来源IP</th>
<th className={"p-3 text-left font-medium w-28"}>目标服务</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>攻击时间</th>
<th className={"p-3 text-left font-medium w-48"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr key={row.id} className={cn("border-b hover:bg-muted/50 transition-colors", { 'bg-red-50': row.status === 'pending' })}><td className={"p-3 font-mono text-sm"}>{row.recordNo}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getAttackTypeText(row.attackType)}</Badge></td>
<td className={"p-3"}><Badge variant={getAttackLevelTag(row.attackLevel)}>{getAttackLevelText(row.attackLevel)}</Badge></td>
<td className={"p-3 font-mono text-sm"}>{row.sourceIp}</td>
<td className={"p-3"}>{row.targetService}</td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}>{row.attackTime}</td>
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
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >攻击记录详情</DialogTitle></DialogHeader>
{currentRecord.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>记录编号</label>
<div className={"font-mono"}>{currentRecord.value?.recordNo}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>攻击类型</label>
<div ><Badge variant={"outline"}>{getAttackTypeText(currentRecord.value?.attackType)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>攻击级别</label>
<div ><Badge variant={getAttackLevelTag(currentRecord.value?.attackLevel)}>{getAttackLevelText(currentRecord.value?.attackLevel)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<div ><Badge variant={getStatusTag(currentRecord.value?.status)}>{getStatusText(currentRecord.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>来源IP</label>
<div className={"font-mono"}>{currentRecord.value?.sourceIp}</div></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>目标服务</label>
<div >{currentRecord.value?.targetService}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>攻击时间</label>
<div >{currentRecord.value?.attackTime}</div></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>攻击详情</label>
<div className={"p-2 border rounded-md bg-muted"}>{currentRecord.value?.detail}</div></div>
{currentRecord.value?.handler ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理人</label>
<div >{currentRecord.value?.handler}</div></div>) : null}
{currentRecord.value?.handleTime ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理时间</label>
<div >{currentRecord.value?.handleTime}</div></div>) : null}
{currentRecord.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>处理结果</label>
<div >{currentRecord.value?.handleResult}</div></div>) : null}</div></div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >处理攻击记录</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>记录编号</label>
<Input modelValue={currentRecord.value?.recordNo} disabled={true} /></div>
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
