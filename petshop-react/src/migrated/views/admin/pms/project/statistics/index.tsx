// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/project/statistics/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getProjectStatistics,
  getProjectStatisticsDetail,
  getProjectStatisticsSummary,
  type ProjectStatistics
} from '@/api/pms/project-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Calendar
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
const statisticsList = ref<ProjectStatistics[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const periodFilter = ref('')

const dialogVisible = ref(false)
const currentStatistics = ref<ProjectStatistics | null>(null)

const summary = ref({
  totalProjects: 0,
  totalRevenue: 0,
  totalOrders: 0,
  avgCompletionRate: 0,
  growthRate: 0
})

const filteredList = computed(() => {
  let result = statisticsList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (periodFilter.value) {
    result = result.filter(item => item.period === periodFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.projectName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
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
  periodFilter.value = ''
  loadStatistics()
}

const handleViewDetail = async (statistics: ProjectStatistics) => {
  try {
    const res = await getProjectStatisticsDetail(statistics.id)
    if (res.code === 200 && res.data) {
      currentStatistics.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取统计详情失败')
    console.error('Error getting statistics detail:', error)
  }
}

const loadStatistics = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      period: periodFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getProjectStatistics(params)
    if (res.code === 200 && res.data) {
      statisticsList.value = res.data
      setTotal(res.data.length)
    }

    loadSummary()
  } catch (error) {
    toast.error('加载项目统计失败')
    console.error('Error loading statistics:', error)
  } finally {
    loading.value = false
  }
}

const loadSummary = async () => {
  try {
    const res = await getProjectStatisticsSummary({})
    if (res.code === 200 && res.data) {
      summary.value = res.data
    }
  } catch (error) {
    console.error('Error loading summary:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    completed: 'secondary',
    cancelled: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const getProgressColor = (rate: number) => {
  if (rate >= 80) return 'bg-green-500'
  if (rate >= 50) return 'bg-amber-500'
  return 'bg-red-500'
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(value)
}

onMounted(() => {
  loadStatistics()
})

    return { __jsx: () => (
<div className={"vs-4jge1h project-statistics p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >项目管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>项目统计</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><BarChart3 size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>项目总数</div>
<div className={"text-2xl font-bold"}>{summary.value?.totalProjects}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><DollarSign size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>总收入</div>
<div className={"text-xl font-bold text-green-500"}>{formatCurrency(summary.value?.totalRevenue)}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Users size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>总订单</div>
<div className={"text-2xl font-bold"}>{summary.value?.totalOrders}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><Calendar size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>平均完成率</div>
<div className={"text-2xl font-bold"}>{summary.value?.avgCompletionRate}
%</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>增长率</div>
<div className={"text-2xl font-bold"}>{summary.value?.growthRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入项目或商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>统计周期</Label>
<Select value={periodFilter.value} onValueChange={(v) => { periodFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"daily"}>日</SelectItem>
<SelectItem value={"weekly"}>周</SelectItem>
<SelectItem value={"monthly"}>月</SelectItem>
<SelectItem value={"yearly"}>年</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>统计 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>项目名称</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>收入</th>
<th className={"px-4 py-3 text-left font-medium"}>订单数</th>
<th className={"px-4 py-3 text-left font-medium"}>完成率</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>统计时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3 text-green-500 font-bold"}>{formatCurrency(item.revenue)}</td>
<td className={"px-4 py-3"}>{item.orderCount}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.completionRate} />
<span className={"text-sm"}>{item.completionRate}
%</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.statisticsTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3 text-green-500 font-bold"}>{formatCurrency(item.revenue)}</td>
<td className={"px-4 py-3"}>{item.orderCount}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.completionRate} />
<span className={"text-sm"}>{item.completionRate}
%</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.statisticsTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3 font-medium"}>{item.projectName}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3 text-green-500 font-bold"}>{formatCurrency(item.revenue)}</td>
<td className={"px-4 py-3"}>{item.orderCount}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-16 h-2"} modelValue={item.completionRate} />
<span className={"text-sm"}>{item.completionRate}
%</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.statisticsTime}</td>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >统计详情</DialogTitle></DialogHeader>
{currentStatistics.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>统计 ID</Label>
<div >{currentStatistics.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>项目名称</Label>
<div >{currentStatistics.value?.projectName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentStatistics.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>收入</Label>
<div className={"text-green-500 font-bold text-lg"}>{formatCurrency(currentStatistics.value?.revenue)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>订单数</Label>
<div >{currentStatistics.value?.orderCount}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>完成率</Label>
<div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={currentStatistics.value?.completionRate} />
<span >{currentStatistics.value?.completionRate}
%</span></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentStatistics.value?.status)}>{getStatusText(currentStatistics.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>统计时间</Label>
<div >{currentStatistics.value?.statisticsTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>统计周期</Label>
<div >{currentStatistics.value?.period}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>同比变化</Label>
<div className={"flex items-center gap-1"}>{currentStatistics.value?.yearOverYear > 0 ? (<TrendingUp className={"text-green-500"} size={16} />) : ((currentStatistics.value?.yearOverYear < 0 ? (<TrendingDown className={"text-red-500"} size={16} />) : null))}
{currentStatistics.value?.yearOverYear < 0 ? (<TrendingDown className={"text-red-500"} size={16} />) : null}
<span className={cn("", currentStatistics.value?.yearOverYear >= 0 ? 'text-green-500' : 'text-red-500')}>{currentStatistics.value?.yearOverYear}
% </span></div></div>
{currentStatistics.value?.details ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>详细数据</Label>
<div className={"whitespace-pre-wrap"}>{currentStatistics.value?.details}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
