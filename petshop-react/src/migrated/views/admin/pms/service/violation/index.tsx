// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/service/violation/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getViolationRecords,
  getViolationRecordDetail,
  handleViolationRecord,
  getViolationStatistics,
  type ViolationRecord,
  type ViolationHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  FileCheck,
  PieChart
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const violationList = ref<ViolationRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const violationTypeFilter = ref('')
const severityFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentViolation = ref<ViolationRecord | null>(null)
const submitting = ref(false)

const handleForm = ref<ViolationHandleRequest>({
  status: 'investigating',
  penaltyType: '',
  penaltyAmount: undefined,
  handleResult: ''
})

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  investigatingCount: 0,
  penalizedCount: 0,
  closedCount: 0,
  totalPenaltyAmount: 0
})

const filteredList = computed(() => {
  let result = violationList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (violationTypeFilter.value) {
    result = result.filter(item => item.violationType === violationTypeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  violationTypeFilter.value = ''
  severityFilter.value = ''
  loadViolations()
}

const handleViewDetail = async (violation: ViolationRecord) => {
  try {
    const res = await getViolationRecordDetail(violation.id)
    if (res.code === 200 && res.data) {
      currentViolation.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取违规详情失败')
    console.error('Error getting violation detail:', error)
  }
}

const handleProcess = (violation: ViolationRecord) => {
  currentViolation.value = violation
  handleForm.value = {
    status: 'investigating',
    penaltyType: '',
    penaltyAmount: undefined,
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentViolation.value) return

  if (!handleForm.value.handleResult) {
    toast.warning('请输入处理结果说明')
    return
  }

  submitting.value = true
  try {
    const res = await handleViolationRecord(currentViolation.value.id, handleForm.value)
    
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadViolations()
    }
  } catch (error: any) {
    toast.error('处理失败')
    console.error('Error handling violation:', error)
  } finally {
    submitting.value = false
  }
}

const loadViolations = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      violationType: violationTypeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getViolationRecords(params)
    if (res.code === 200 && res.data) {
      violationList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载违规记录失败')
    console.error('Error loading violations:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getViolationStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    investigating: 'default',
    penalized: 'destructive',
    closed: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    investigating: '调查中',
    penalized: '已处罚',
    closed: '已关闭'
  }
  return texts[status] || status
}

const getSeverityBadgeVariant = (severity: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'outline',
    medium: 'secondary',
    high: 'destructive'
  }
  return variants[severity] || 'outline'
}

const getSeverityText = (severity: string) => {
  const texts: Record<string, string> = {
    low: '轻微',
    medium: '中等',
    high: '严重'
  }
  return texts[severity] || severity
}

const getViolationTypeText = (type: string) => {
  const texts: Record<string, string> = {
    'price_fraud': '价格欺诈',
    'service_quality': '服务质量问题',
    'false_propaganda': '虚假宣传',
    'contract_breach': '违约行为',
    'other': '其他'
  }
  return texts[type] || type
}

onMounted(() => {
  loadViolations()
})

    return { __jsx: () => (
<div className={"vs-r3f6sl violation-management p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务项目管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>违规处理管理</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><AlertTriangle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>违规总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0"}><XCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>待处理</div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.pendingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Search size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>调查中</div>
<div className={"text-2xl font-bold"}>{statistics.value?.investigatingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shrink-0"}><FileCheck size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已处罚</div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.penalizedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><PieChart size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>罚款总额</div>
<div className={"text-2xl font-bold"}>¥
{statistics.value?.totalPenaltyAmount}</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-72 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入商家名称、服务名称或违规描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>违规类型</Label>
<Select value={violationTypeFilter.value} onValueChange={(v) => { violationTypeFilter.value = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"price_fraud"}>价格欺诈</SelectItem>
<SelectItem value={"service_quality"}>服务质量问题</SelectItem>
<SelectItem value={"false_propaganda"}>虚假宣传</SelectItem>
<SelectItem value={"contract_breach"}>违约行为</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>处理状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"investigating"}>调查中</SelectItem>
<SelectItem value={"penalized"}>已处罚</SelectItem>
<SelectItem value={"closed"}>已关闭</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>违规 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>违规类型</th>
<th className={"px-4 py-3 text-left font-medium"}>违规描述</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>罚款金额</th>
<th className={"px-4 py-3 text-left font-medium"}>发现时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getViolationTypeText(item.violationType)}</Badge></td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.description}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.penaltyAmount ? (<span className={"text-red-500 font-bold"}> ¥
{item.penaltyAmount}</span>) : (<span className={"text-muted-foreground"}>-</span>)}
null</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'closed' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getViolationTypeText(item.violationType)}</Badge></td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.description}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.penaltyAmount ? (<span className={"text-red-500 font-bold"}> ¥
{item.penaltyAmount}</span>) : (<span className={"text-muted-foreground"}>-</span>)}
null</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'closed' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getViolationTypeText(item.violationType)}</Badge></td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.description}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.penaltyAmount ? (<span className={"text-red-500 font-bold"}> ¥
{item.penaltyAmount}</span>) : (<span className={"text-muted-foreground"}>-</span>)}
null</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'closed' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between px-4 py-3 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select modelValue={String(pageSize.value)} onValueChange={(v) => { (v: string) => setPageSize.value(Number(v)) }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-muted-foreground"}>条/页</span>
<div className={"flex gap-1"}><Button size={"sm"} variant={"outline"} disabled={page.value <= 1} onClick={(e) => { setPage.value(page.value - 1) }}> 上一页 </Button>
<Button size={"sm"} variant={"outline"} disabled={page.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { setPage.value(page.value + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >违规详情</DialogTitle></DialogHeader>
{currentViolation.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>违规 ID</Label>
<div >{currentViolation.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentViolation.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>服务名称</Label>
<div >{currentViolation.value?.serviceName || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>违规类型</Label>
<div ><Badge variant={"outline"}>{getViolationTypeText(currentViolation.value?.violationType)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentViolation.value?.status)}>{getStatusText(currentViolation.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>举报人</Label>
<div >{currentViolation.value?.reporterName || '匿名'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>发现时间</Label>
<div >{currentViolation.value?.createdAt}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理人</Label>
<div >{currentViolation.value?.handlerName || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>违规描述</Label>
<div >{currentViolation.value?.description}</div></div>
{currentViolation.value?.penaltyType ? (<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处罚类型</Label>
<div >{currentViolation.value?.penaltyType}</div></div>) : null}
{currentViolation.value?.penaltyAmount ? (<div className={"space-y-1"}><Label className={"text-muted-foreground"}>罚款金额</Label>
<div className={"text-red-500 font-bold"}>¥
{currentViolation.value?.penaltyAmount}</div></div>) : null}</div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >处理违规</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"flex items-center gap-2"}><Label >当前状态</Label>
<Badge variant={getStatusBadgeVariant(currentViolation.value?.status || 'pending')}>{getStatusText(currentViolation.value?.status || 'pending')}</Badge></div>
<div className={"space-y-2"}><Label >处理阶段 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"investigating"} />
<span >调查中</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"penalized"} />
<span >已处罚</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"closed"} />
<span >已关闭</span></label></div></div>
{handleForm.value?.status === 'penalized' ? (<div className={"space-y-2"}><Label >处罚类型</Label>
<Select value={handleForm.value?.penaltyType} onValueChange={(v) => { handleForm.value.penaltyType = v }}><SelectTrigger ><SelectValue placeholder={"请选择处罚类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"warning"}>警告</SelectItem>
<SelectItem value={"fine"}>罚款</SelectItem>
<SelectItem value={"suspension"}>停业整顿</SelectItem>
<SelectItem value={"ban"}>永久封禁</SelectItem></SelectContent></Select></div>) : null}
{handleForm.value?.penaltyType === 'fine' ? (<div className={"space-y-2"}><Label >罚款金额</Label>
<div className={"flex items-center gap-2"}><Input className={"w-40"} value={handleForm.value?.penaltyAmount ?? ''} onChange={(e) => { handleForm.value.penaltyAmount = e.target?.value ?? e }} type={"number"} min={0} step={"100"} />
<span className={"text-muted-foreground"}>元</span></div></div>) : null}
<div className={"space-y-2"}><Label >处理结果说明 
<span className={"text-red-500"}>*</span></Label>
<Textarea value={handleForm.value?.handleResult ?? ''} onChange={(e) => { handleForm.value.handleResult = e.target?.value ?? e }} rows={4} placeholder={"请输入处理结果说明"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitHandle}> 提交处理 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
