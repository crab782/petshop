// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/service/suggestion/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getImprovementSuggestions,
  getImprovementSuggestionDetail,
  handleImprovementSuggestion,
  getImprovementSuggestionStatistics,
  type ImprovementSuggestion,
  type SuggestionHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  Star,
  Check,
  X,
  Edit3,
  PieChart,
  TrendingUp,
  Clock
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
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
import { Alert, AlertDescription } from '@/components/ui/alert'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const suggestionList = ref<ImprovementSuggestion[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const priorityFilter = ref('')
const typeFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentSuggestion = ref<ImprovementSuggestion | null>(null)
const submitting = ref(false)

const handleForm = ref<SuggestionHandleRequest>({
  status: 'reviewing',
  handleResult: ''
})

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  reviewingCount: 0,
  adoptedCount: 0,
  rejectedCount: 0,
  adoptionRate: 0
})

const filteredList = computed(() => {
  let result = suggestionList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.suggestionType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query) ||
        item.sourceName?.toLowerCase().includes(query)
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
  priorityFilter.value = ''
  typeFilter.value = ''
  loadSuggestions()
}

const handleViewDetail = async (suggestion: ImprovementSuggestion) => {
  try {
    const res = await getImprovementSuggestionDetail(suggestion.id)
    if (res.code === 200 && res.data) {
      currentSuggestion.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取建议详情失败')
    console.error('Error getting suggestion detail:', error)
  }
}

const handleProcess = (suggestion: ImprovementSuggestion) => {
  currentSuggestion.value = suggestion
  handleForm.value = {
    status: 'reviewing',
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentSuggestion.value) return

  if (!handleForm.value.handleResult) {
    toast.warning('请输入处理反馈说明')
    return
  }

  submitting.value = true
  try {
    const res = await handleImprovementSuggestion(currentSuggestion.value.id, handleForm.value)
    
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadSuggestions()
    }
  } catch (error: any) {
    toast.error('处理失败')
    console.error('Error handling suggestion:', error)
  } finally {
    submitting.value = false
  }
}

const loadSuggestions = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      priority: priorityFilter.value || undefined,
      suggestionType: typeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getImprovementSuggestions(params)
    if (res.code === 200 && res.data) {
      suggestionList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载优化建议失败')
    console.error('Error loading suggestions:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getImprovementSuggestionStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    reviewing: 'secondary',
    adopted: 'default',
    rejected: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    adopted: '已采纳',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getPriorityBadgeVariant = (priority: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'outline',
    medium: 'secondary',
    high: 'destructive'
  }
  return variants[priority] || 'outline'
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    low: '低优先级',
    medium: '中优先级',
    high: '高优先级'
  }
  return texts[priority] || priority
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    service: '服务优化',
    process: '流程优化',
    product: '产品优化',
    other: '其他'
  }
  return texts[type] || type
}

const getSourceText = (source: string) => {
  const texts: Record<string, string> = {
    system: '系统自动',
    user: '用户提交',
    merchant: '商家提交',
    admin: '管理员提交'
  }
  return texts[source] || source
}

onMounted(() => {
  loadSuggestions()
})

    return { __jsx: () => (
<div className={"vs-yvy0t6 suggestion-management p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务项目管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>优化建议管理</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><Edit3 size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>建议总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0"}><Clock size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>待审核</div>
<div className={"text-2xl font-bold text-amber-500"}>{statistics.value?.pendingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Search size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>审核中</div>
<div className={"text-2xl font-bold"}>{statistics.value?.reviewingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><Check size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已采纳</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.adoptedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shrink-0"}><PieChart size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>采纳率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.adoptionRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-72 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入建议标题、内容或来源"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>建议类型</Label>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"service"}>服务优化</SelectItem>
<SelectItem value={"process"}>流程优化</SelectItem>
<SelectItem value={"product"}>产品优化</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>处理状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"reviewing"}>审核中</SelectItem>
<SelectItem value={"adopted"}>已采纳</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>优先级</Label>
<Select value={priorityFilter.value} onValueChange={(v) => { priorityFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"low"}>低优先级</SelectItem>
<SelectItem value={"medium"}>中优先级</SelectItem>
<SelectItem value={"high"}>高优先级</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>建议 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>建议标题</th>
<th className={"px-4 py-3 text-left font-medium"}>类型</th>
<th className={"px-4 py-3 text-left font-medium"}>优先级</th>
<th className={"px-4 py-3 text-left font-medium"}>来源</th>
<th className={"px-4 py-3 text-left font-medium"}>来源人</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>处理人</th>
<th className={"px-4 py-3 text-left font-medium"}>提交时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.suggestionType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={"secondary"}>{getSourceText(item.source)}</Badge></td>
<td className={"px-4 py-3"}>{item.sourceName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.handlerName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'adopted' && item.status !== 'rejected' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.suggestionType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={"secondary"}>{getSourceText(item.source)}</Badge></td>
<td className={"px-4 py-3"}>{item.sourceName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.handlerName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'adopted' && item.status !== 'rejected' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 max-w-xs truncate"}>{item.title}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getTypeText(item.suggestionType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={"secondary"}>{getSourceText(item.source)}</Badge></td>
<td className={"px-4 py-3"}>{item.sourceName}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.handlerName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{item.status !== 'adopted' && item.status !== 'rejected' ? (<Button size={"sm"} onClick={(e) => { handleProcess(item) }}> 处理 </Button>) : null}</div></td></tr>))}</tbody></table></div>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><h2 className={"text-lg font-semibold"}>建议详情</h2></DialogHeader>
{currentSuggestion.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>建议 ID</Label>
<div >{currentSuggestion.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>建议标题</Label>
<div >{currentSuggestion.value?.title}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>建议类型</Label>
<div ><Badge variant={"outline"}>{getTypeText(currentSuggestion.value?.suggestionType)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>优先级</Label>
<div ><Badge variant={getPriorityBadgeVariant(currentSuggestion.value?.priority)}>{getPriorityText(currentSuggestion.value?.priority)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>来源</Label>
<div >{getSourceText(currentSuggestion.value?.source)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>来源人</Label>
<div >{currentSuggestion.value?.sourceName || '匿名'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentSuggestion.value?.status)}>{getStatusText(currentSuggestion.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理人</Label>
<div >{currentSuggestion.value?.handlerName || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>提交时间</Label>
<div >{currentSuggestion.value?.createdAt}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>建议内容</Label>
<div className={"whitespace-pre-wrap"}>{currentSuggestion.value?.content}</div></div>
{currentSuggestion.value?.handleResult ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>处理结果</Label>
<div className={"whitespace-pre-wrap text-muted-foreground"}>{currentSuggestion.value?.handleResult}</div></div>) : null}</div>) : null}</DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><h2 className={"text-lg font-semibold"}>处理建议</h2></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"flex items-center gap-2"}><Label >当前状态</Label>
<Badge variant={getStatusBadgeVariant(currentSuggestion.value?.status || 'pending')}>{getStatusText(currentSuggestion.value?.status || 'pending')}</Badge></div>
<div className={"space-y-2"}><Label >处理结果 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"reviewing"} />
<span >审核中</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"adopted"} />
<span >已采纳</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} value={"rejected"} />
<span >已拒绝</span></label></div></div>
{handleForm.value?.status === 'adopted' ? (<div className={"space-y-2"}><Alert className={"bg-green-50 border-green-200"}><Check className={"h-4 w-4 text-green-600"} />
<AlertDescription className={"text-green-700"}> 恭喜！该建议已被采纳 </AlertDescription></Alert></div>) : null}
{handleForm.value?.status === 'rejected' ? (<div className={"space-y-2"}><Alert variant={"destructive"}><X className={"h-4 w-4"} />
<AlertDescription > 该建议未被采纳 </AlertDescription></Alert></div>) : null}
<div className={"space-y-2"}><Label >处理反馈 
<span className={"text-red-500"}>*</span></Label>
<Textarea value={handleForm.value?.handleResult ?? ''} onChange={(e) => { handleForm.value.handleResult = e.target?.value ?? e }} rows={4} placeholder={"请输入处理反馈说明"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitHandle}> 提交处理 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
