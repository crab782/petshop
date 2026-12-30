// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/quality/review-summary/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getReviewSummaries,
  getReviewSummaryDetail,
  getReviewSummaryStatistics,
  type ReviewSummary
} from '@/api/pms/quality-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  MessageSquare,
  Star,
  TrendingUp,
  TrendingDown,
  ThumbsUp,
  ThumbsDown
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
import { Minus } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const summaryList = ref<ReviewSummary[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const sentimentFilter = ref('')
const ratingFilter = ref('')

const dialogVisible = ref(false)
const currentSummary = ref<ReviewSummary | null>(null)

const statistics = ref({
  totalCount: 0,
  avgRating: 0,
  positiveCount: 0,
  negativeCount: 0,
  responseRate: 0
})

const filteredList = computed(() => {
  let result = summaryList.value

  if (sentimentFilter.value) {
    result = result.filter(item => item.sentiment === sentimentFilter.value)
  }

  if (ratingFilter.value) {
    result = result.filter(item => item.rating === Number(ratingFilter.value))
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
  sentimentFilter.value = ''
  ratingFilter.value = ''
  loadSummaries()
}

const handleViewDetail = async (summary: ReviewSummary) => {
  try {
    const res = await getReviewSummaryDetail(summary.id)
    if (res.code === 200 && res.data) {
      currentSummary.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取评价汇总详情失败')
    console.error('Error getting summary detail:', error)
  }
}

const loadSummaries = async () => {
  loading.value = true
  try {
    const params: any = {
      sentiment: sentimentFilter.value || undefined,
      rating: ratingFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getReviewSummaries(params)
    if (res.code === 200 && res.data) {
      summaryList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载评价汇总失败')
    console.error('Error loading summaries:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getReviewSummaryStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getSentimentBadgeVariant = (sentiment: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    positive: 'default',
    neutral: 'secondary',
    negative: 'destructive'
  }
  return variants[sentiment] || 'outline'
}

const getSentimentText = (sentiment: string) => {
  const texts: Record<string, string> = {
    positive: '正面',
    neutral: '中性',
    negative: '负面'
  }
  return texts[sentiment] || sentiment
}

const getSentimentIcon = (sentiment: string) => {
  const icons: Record<string, any> = {
    positive: ThumbsUp,
    neutral: Minus,
    negative: ThumbsDown
  }
  return icons[sentiment] || Minus
}

const getRatingColor = (rating: number) => {
  if (rating >= 4) return 'text-green-500'
  if (rating >= 3) return 'text-amber-500'
  return 'text-red-500'
}


onMounted(() => {
  loadSummaries()
})

    return { __jsx: () => (
<div className={"vs-wy0071 review-summary p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务质量管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>评价汇总</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><MessageSquare size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>评价总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><Star size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>平均评分</div>
<div className={"text-2xl font-bold"}>{statistics.value?.avgRating}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><ThumbsUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>正面评价</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.positiveCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"}><ThumbsDown size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>负面评价</div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.negativeCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><TrendingUp size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>回复率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.responseRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入商家或服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>情感倾向</Label>
<Select value={sentimentFilter.value} onValueChange={(v) => { sentimentFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"positive"}>正面</SelectItem>
<SelectItem value={"neutral"}>中性</SelectItem>
<SelectItem value={"negative"}>负面</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>评分</Label>
<Select value={ratingFilter.value} onValueChange={(v) => { ratingFilter.value = v }}><SelectTrigger className={"w-24"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"5"}>5星</SelectItem>
<SelectItem value={"4"}>4星</SelectItem>
<SelectItem value={"3"}>3星</SelectItem>
<SelectItem value={"2"}>2星</SelectItem>
<SelectItem value={"1"}>1星</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>汇总 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>评分</th>
<th className={"px-4 py-3 text-left font-medium"}>情感倾向</th>
<th className={"px-4 py-3 text-left font-medium"}>评价数量</th>
<th className={"px-4 py-3 text-left font-medium"}>汇总时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Star className={"text-amber-400 fill-amber-400"} size={16} />
<span className={cn("font-bold", getRatingColor(item.rating))}>{item.rating}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getSentimentBadgeVariant(item.sentiment)}><DynamicComponent className={"mr-1"} is={getSentimentIcon(item.sentiment)} size={14} />
 
{getSentimentText(item.sentiment)}</Badge></td>
<td className={"px-4 py-3"}>{item.reviewCount}
条</td>
<td className={"px-4 py-3"}>{item.summaryTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Star className={"text-amber-400 fill-amber-400"} size={16} />
<span className={cn("font-bold", getRatingColor(item.rating))}>{item.rating}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getSentimentBadgeVariant(item.sentiment)}><DynamicComponent className={"mr-1"} is={getSentimentIcon(item.sentiment)} size={14} />
 
{getSentimentText(item.sentiment)}</Badge></td>
<td className={"px-4 py-3"}>{item.reviewCount}
条</td>
<td className={"px-4 py-3"}>{item.summaryTime}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Star className={"text-amber-400 fill-amber-400"} size={16} />
<span className={cn("font-bold", getRatingColor(item.rating))}>{item.rating}</span></div></td>
<td className={"px-4 py-3"}><Badge variant={getSentimentBadgeVariant(item.sentiment)}><DynamicComponent className={"mr-1"} is={getSentimentIcon(item.sentiment)} size={14} />
 
{getSentimentText(item.sentiment)}</Badge></td>
<td className={"px-4 py-3"}>{item.reviewCount}
条</td>
<td className={"px-4 py-3"}>{item.summaryTime}</td>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >评价汇总详情</DialogTitle></DialogHeader>
{currentSummary.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>汇总 ID</Label>
<div >{currentSummary.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentSummary.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>服务名称</Label>
<div >{currentSummary.value?.serviceName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>评分</Label>
<div className={"flex items-center gap-1"}><Star className={"text-amber-400 fill-amber-400"} size={16} />
<span className={cn("font-bold text-lg", getRatingColor(currentSummary.value?.rating))}>{currentSummary.value?.rating}</span></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>情感倾向</Label>
<div ><Badge variant={getSentimentBadgeVariant(currentSummary.value?.sentiment)}><DynamicComponent className={"mr-1"} is={getSentimentIcon(currentSummary.value?.sentiment)} size={14} />
 
{getSentimentText(currentSummary.value?.sentiment)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>评价数量</Label>
<div >{currentSummary.value?.reviewCount}
条</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>汇总时间</Label>
<div >{currentSummary.value?.summaryTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>回复状态</Label>
<div >{currentSummary.value?.responded ? '已回复' : '未回复'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>评价摘要</Label>
<div className={"whitespace-pre-wrap"}>{currentSummary.value?.summary}</div></div>
{currentSummary.value?.keywords ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>关键词</Label>
<div className={"flex flex-wrap gap-2"}>{(currentSummary.value?.keywords)?.map((keyword) => (<Badge key={keyword} variant={"outline"}>{keyword}</Badge>))}</div></div>) : null}
{currentSummary.value?.response ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>商家回复</Label>
<div className={"whitespace-pre-wrap"}>{currentSummary.value?.response}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
