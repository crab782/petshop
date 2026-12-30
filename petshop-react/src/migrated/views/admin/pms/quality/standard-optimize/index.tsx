// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/quality/standard-optimize/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getStandardOptimizations,
  getStandardOptimizationDetail,
  getStandardOptimizationStatistics,
  type StandardOptimization
} from '@/api/pms/quality-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  FileEdit,
  CheckCircle,
  Clock,
  TrendingUp,
  AlertCircle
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
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const optimizationList = ref<StandardOptimization[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const priorityFilter = ref('')

const dialogVisible = ref(false)
const currentOptimization = ref<StandardOptimization | null>(null)

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  inProgressCount: 0,
  completedCount: 0,
  improvementRate: 0
})

const filteredList = computed(() => {
  let result = optimizationList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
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
  priorityFilter.value = ''
  loadOptimizations()
}

const handleViewDetail = async (optimization: StandardOptimization) => {
  try {
    const res = await getStandardOptimizationDetail(optimization.id)
    if (res.code === 200 && res.data) {
      currentOptimization.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取优化详情失败')
    console.error('Error getting optimization detail:', error)
  }
}

const loadOptimizations = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      priority: priorityFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getStandardOptimizations(params)
    if (res.code === 200 && res.data) {
      optimizationList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载标准优化记录失败')
    console.error('Error loading optimizations:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getStandardOptimizationStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    completed: 'default',
    in_progress: 'secondary',
    pending: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    in_progress: '进行中',
    pending: '待处理'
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

onMounted(() => {
  loadOptimizations()
})

    return { __jsx: () => (
<div className={"vs-i9h1dj standard-optimize p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务质量管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>标准优化</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><FileEdit size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>优化总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><Clock size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>待处理</div>
<div className={"text-2xl font-bold text-amber-500"}>{statistics.value?.pendingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><AlertCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>进行中</div>
<div className={"text-2xl font-bold"}>{statistics.value?.inProgressCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><CheckCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已完成</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.completedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>改进率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.improvementRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入优化标题或描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>优先级</Label>
<Select value={priorityFilter.value} onValueChange={(v) => { priorityFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"high"}>高优先级</SelectItem>
<SelectItem value={"medium"}>中优先级</SelectItem>
<SelectItem value={"low"}>低优先级</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"in_progress"}>进行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>优化 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>优化标题</th>
<th className={"px-4 py-3 text-left font-medium"}>涉及标准</th>
<th className={"px-4 py-3 text-left font-medium"}>优先级</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>负责人</th>
<th className={"px-4 py-3 text-left font-medium"}>创建时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}>{item.standardName}</td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.assigneeName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}>{item.standardName}</td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.assigneeName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.title}</td>
<td className={"px-4 py-3"}>{item.standardName}</td>
<td className={"px-4 py-3"}><Badge variant={getPriorityBadgeVariant(item.priority)}>{getPriorityText(item.priority)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.assigneeName || '-'}</td>
<td className={"px-4 py-3"}>{item.createdAt}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >优化详情</DialogTitle></DialogHeader>
{currentOptimization.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>优化 ID</Label>
<div >{currentOptimization.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>优化标题</Label>
<div >{currentOptimization.value?.title}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>涉及标准</Label>
<div >{currentOptimization.value?.standardName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>优先级</Label>
<div ><Badge variant={getPriorityBadgeVariant(currentOptimization.value?.priority)}>{getPriorityText(currentOptimization.value?.priority)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentOptimization.value?.status)}>{getStatusText(currentOptimization.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>负责人</Label>
<div >{currentOptimization.value?.assigneeName || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>创建时间</Label>
<div >{currentOptimization.value?.createdAt}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>完成时间</Label>
<div >{currentOptimization.value?.completedAt || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>问题描述</Label>
<div className={"whitespace-pre-wrap"}>{currentOptimization.value?.description}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>优化方案</Label>
<div className={"whitespace-pre-wrap"}>{currentOptimization.value?.solution}</div></div>
{currentOptimization.value?.result ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>优化结果</Label>
<div className={"whitespace-pre-wrap"}>{currentOptimization.value?.result}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
