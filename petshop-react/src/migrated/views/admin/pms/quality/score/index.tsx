// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/quality/score/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getScoreRecords,
  getScoreRecordDetail,
  getScoreStatistics,
  type ScoreRecord
} from '@/api/pms/quality-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  Star,
  TrendingUp,
  TrendingDown,
  Minus,
  Award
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
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const scoreList = ref<ScoreRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const levelFilter = ref('')
const trendFilter = ref('')

const dialogVisible = ref(false)
const currentScore = ref<ScoreRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  avgScore: 0,
  excellentCount: 0,
  passRate: 0,
  improvedCount: 0
})

const filteredList = computed(() => {
  let result = scoreList.value

  if (levelFilter.value) {
    result = result.filter(item => item.level === levelFilter.value)
  }

  if (trendFilter.value) {
    result = result.filter(item => item.trend === trendFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query)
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
  levelFilter.value = ''
  trendFilter.value = ''
  loadScoreRecords()
}

const handleViewDetail = async (score: ScoreRecord) => {
  try {
    const res = await getScoreRecordDetail(score.id)
    if (res.code === 200 && res.data) {
      currentScore.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取评分详情失败')
    console.error('Error getting score detail:', error)
  }
}

const loadScoreRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      level: levelFilter.value || undefined,
      trend: trendFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getScoreRecords(params)
    if (res.code === 200 && res.data) {
      scoreList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载评分记录失败')
    console.error('Error loading score records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getScoreStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getLevelBadgeVariant = (level: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    excellent: 'default',
    good: 'secondary',
    qualified: 'outline',
    unqualified: 'destructive'
  }
  return variants[level] || 'outline'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    excellent: '优秀',
    good: '良好',
    qualified: '合格',
    unqualified: '不合格'
  }
  return texts[level] || level
}

const getTrendIcon = (trend: string) => {
  const icons: Record<string, any> = {
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus
  }
  return icons[trend] || Minus
}

const getTrendColor = (trend: string) => {
  const colors: Record<string, string> = {
    up: 'text-green-500',
    down: 'text-red-500',
    stable: 'text-gray-500'
  }
  return colors[trend] || 'text-gray-500'
}

const getScoreColor = (score: number) => {
  if (score >= 90) return 'text-green-500'
  if (score >= 70) return 'text-amber-500'
  return 'text-red-500'
}

onMounted(() => {
  loadScoreRecords()
})

    return { __jsx: () => (
<div className={"vs-orackc score-management p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务质量管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>评分管理</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><Star size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>评分总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Award size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>平均分</div>
<div className={"text-2xl font-bold"}>{statistics.value?.avgScore}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><Star size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>优秀数</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.excellentCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>合格率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.passRate}
%</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>提升数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.improvedCount}</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入商家或服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>评级</Label>
<Select value={levelFilter.value} onValueChange={(v) => { levelFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"excellent"}>优秀</SelectItem>
<SelectItem value={"good"}>良好</SelectItem>
<SelectItem value={"qualified"}>合格</SelectItem>
<SelectItem value={"unqualified"}>不合格</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>趋势</Label>
<Select value={trendFilter.value} onValueChange={(v) => { trendFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"up"}>上升</SelectItem>
<SelectItem value={"down"}>下降</SelectItem>
<SelectItem value={"stable"}>持平</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>评分 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>综合评分</th>
<th className={"px-4 py-3 text-left font-medium"}>评级</th>
<th className={"px-4 py-3 text-left font-medium"}>趋势</th>
<th className={"px-4 py-3 text-left font-medium"}>评分时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-20 h-2"} modelValue={item.score} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getLevelBadgeVariant(item.level)}>{getLevelText(item.level)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><DynamicComponent is={getTrendIcon(item.trend)} size={16} className={cn("", getTrendColor(item.trend))} /></div></td>
<td className={"px-4 py-3"}>{item.scoreTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-20 h-2"} modelValue={item.score} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getLevelBadgeVariant(item.level)}>{getLevelText(item.level)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><DynamicComponent is={getTrendIcon(item.trend)} size={16} className={cn("", getTrendColor(item.trend))} /></div></td>
<td className={"px-4 py-3"}>{item.scoreTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Progress className={"w-20 h-2"} modelValue={item.score} />
<span className={cn("font-bold", getScoreColor(item.score))}>{item.score}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getLevelBadgeVariant(item.level)}>{getLevelText(item.level)}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><DynamicComponent is={getTrendIcon(item.trend)} size={16} className={cn("", getTrendColor(item.trend))} /></div></td>
<td className={"px-4 py-3"}>{item.scoreTime}</td>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >评分详情</DialogTitle></DialogHeader>
{currentScore.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>评分 ID</Label>
<div >{currentScore.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentScore.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>服务名称</Label>
<div >{currentScore.value?.serviceName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>综合评分</Label>
<div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={currentScore.value?.score} />
<span className={cn("font-bold text-lg", getScoreColor(currentScore.value?.score))}>{currentScore.value?.score}</span></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>评级</Label>
<div ><Badge variant={getLevelBadgeVariant(currentScore.value?.level)}>{getLevelText(currentScore.value?.level)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>趋势</Label>
<div className={"flex items-center gap-1"}><DynamicComponent is={getTrendIcon(currentScore.value?.trend)} size={16} className={cn("", getTrendColor(currentScore.value?.trend))} /></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>评分时间</Label>
<div >{currentScore.value?.scoreTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>评分人</Label>
<div >{currentScore.value?.scorerName || '-'}</div></div>
{currentScore.value?.dimensions ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>维度评分</Label>
<div className={"grid grid-cols-2 gap-2"}>{(currentScore.value?.dimensions)?.map((value, key) => (<div className={"flex justify-between"} key={key}><span >{key}
:</span>
<span className={cn("", getScoreColor(value))}>{value}</span></div>))}</div></div>) : null}
{currentScore.value?.comment ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>评语</Label>
<div className={"whitespace-pre-wrap"}>{currentScore.value?.comment}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
