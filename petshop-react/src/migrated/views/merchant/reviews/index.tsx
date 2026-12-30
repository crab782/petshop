// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/reviews/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Star, MessageSquare, Trash2, Send, FileText, Clock, CheckCircle, AlertCircle } from '@/migration/compat/icons'
import { 
  getMerchantReviews, 
  replyReview, 
  deleteReview,
  getReviewStatistics,
  type Review,
  type ReviewQuery,
  type ReviewListResponse,
  type ReviewStatistics
} from '@/api/merchant'
import { useAsync } from '@/migration/compat/composables'
import { usePagination } from '@/migration/compat/composables'
import { useSearch } from '@/migration/compat/composables'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Avatar } from '@/components/ui/avatar'
import { Tabs } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { data: reviewsData, loading, error, execute: fetchReviews } = useAsync<ReviewListResponse>()
const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)
const { keyword, filters, debouncedKeyword, setKeyword, setFilter, clearFilters } = useSearch(300)

const reviews = ref<Review[]>([])
const ratingDistribution = ref({
  five: 0,
  four: 0,
  three: 0,
  two: 0,
  one: 0
})

const reviewStats = ref({
  totalReviews: 0,
  repliedCount: 0,
  pendingCount: 0,
  replyRate: 0,
  avgResponseTime: 0
})

const replyDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')

const replyTemplates = ref([
  { id: 1, name: '感谢好评', content: '感谢您的好评！我们会继续努力提供更优质的服务。' },
  { id: 2, name: '处理投诉', content: '非常抱歉给您带来不好的体验，我们会尽快处理您的问题，如有需要请联系我们的客服。' },
  { id: 3, name: '邀请再次光临', content: '感谢您的支持！期待您的再次光临，我们会为您提供更优质的服务。' },
  { id: 4, name: '问题解释', content: '感谢您的反馈，关于您提到的问题，我们已经进行了改进，欢迎您再次体验。' }
])

const reviewTags = computed(() => {
  if (!currentReview.value) return []
  const tags: string[] = []
  if (currentReview.value.rating >= 4) {
    tags.push('好评')
  }
  if (currentReview.value.rating <= 2) {
    tags.push('差评')
  }
  if (currentReview.value.content.includes('满意')) {
    tags.push('满意')
  }
  if (currentReview.value.content.includes('不好') || currentReview.value.content.includes('差')) {
    tags.push('不满意')
  }
  if (currentReview.value.content.includes('推荐')) {
    tags.push('推荐')
  }
  if (currentReview.value.content.length > 50) {
    tags.push('长评')
  }
  return tags
})

const dateRange = ref<[string, string] | null>(null)

const averageRating = computed(() => {
  const total = ratingDistribution.value.five + ratingDistribution.value.four + 
                ratingDistribution.value.three + ratingDistribution.value.two + 
                ratingDistribution.value.one
  if (total === 0) return 0
  const sum = ratingDistribution.value.five * 5 + ratingDistribution.value.four * 4 +
              ratingDistribution.value.three * 3 + ratingDistribution.value.two * 2 +
              ratingDistribution.value.one * 1
  return (sum / total).toFixed(1)
})

const useTemplate = (template: any) => {
  replyContent.value = template.content
}

const getReviewTags = (review: Review) => {
  const tags: string[] = []
  if (review.rating >= 4) {
    tags.push('好评')
  }
  if (review.rating <= 2) {
    tags.push('差评')
  }
  if (review.content.includes('满意')) {
    tags.push('满意')
  }
  if (review.content.includes('不好') || review.content.includes('差')) {
    tags.push('不满意')
  }
  if (review.content.includes('推荐')) {
    tags.push('推荐')
  }
  if (review.content.length > 50) {
    tags.push('长评')
  }
  return tags
}

const getTagVariant = (tag: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  if (tag === '好评' || tag === '满意' || tag === '推荐') return 'success'
  if (tag === '差评' || tag === '不满意') return 'destructive'
  if (tag === '长评') return 'warning'
  return 'secondary'
}

const loadReviews = async () => {
  const query: ReviewQuery = {
    page: page.value,
    pageSize: pageSize.value,
    keyword: debouncedKeyword.value || undefined,
    rating: filters.value.rating || undefined,
    startDate: dateRange.value?.[0] || undefined,
    endDate: dateRange.value?.[1] || undefined
  }
  
  const result = await fetchReviews(() => getMerchantReviews(query))
  
  if (result) {
    reviews.value = result.list
    setTotal(result.total)
    ratingDistribution.value = result.ratingDistribution
    await loadReviewStats()
  }
}

const loadReviewStats = async () => {
  try {
    const stats = await getReviewStatistics()
    reviewStats.value.totalReviews = stats.totalCount
    reviewStats.value.repliedCount = stats.repliedCount
    reviewStats.value.pendingCount = stats.pendingCount
    reviewStats.value.replyRate = stats.replyRate
    reviewStats.value.avgResponseTime = stats.avgResponseTime
  } catch (error) {
    console.error('加载评价统计数据失败:', error)
  }
}

watch([page, pageSize, debouncedKeyword, filters, dateRange], () => {
  loadReviews()
}, { deep: true })

const handleRatingFilter = (rating: number) => {
  if (rating === 0) {
    setFilter('rating', undefined)
  } else {
    setFilter('rating', rating)
  }
  page.value = 1
}

const openReplyDialog = (review: Review) => {
  currentReview.value = review
  replyContent.value = review.replyContent || ''
  replyDialogVisible.value = true
}

const submitReply = async () => {
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  if (!currentReview.value) return
  
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    loadReviews()
  } catch (err) {
    toast.error('回复失败，请重试')
  }
}

const handleDelete = async (review: Review) => {
  try {
    if (!confirm('确定要删除这条评价吗？删除后将无法恢复。')) return
    
    await deleteReview(review.id)
    toast.success('删除成功')
    loadReviews()
  } catch (err) {
    toast.error('删除失败，请重试')
  }
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleSizeChange = (size: number) => {
  setPageSize(size)
}

const handleCurrentChange = (newPage: number) => {
  setPage(newPage)
}

const handleDateRangeChange = (value: [string, string] | null) => {
  dateRange.value = value
  page.value = 1
}

const closeReplyDialog = () => {
  replyDialogVisible.value = false
  replyContent.value = ''
  currentReview.value = null
}

onMounted(() => {
  loadReviews()
})

    return { __jsx: () => (
<div className={"vs-hmivcn merchant-reviews p-6 space-y-6"}><div ><h2 className={"text-2xl font-semibold"}>服务评价列表</h2></div>
<div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>平均评分</CardTitle>
<div className={"flex items-center gap-2"}><span className={"text-3xl font-bold text-orange-500"}>{averageRating.value}</span>
<div className={"flex"}>{(5)?.map((i) => (<Star key={i} className={cn("h-4 w-4", i <= Number(averageRating.value) ? 'fill-orange-500 text-orange-500' : 'text-gray-300')} />))}</div></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>总评价数</CardTitle>
<div className={"text-3xl font-bold"}>{total.value}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>已回复</CardTitle>
<div className={"text-3xl font-bold text-green-600"}>{reviewStats.value?.repliedCount}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>待回复</CardTitle>
<div className={"text-3xl font-bold text-red-600"}>{reviewStats.value?.pendingCount}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>回复率</CardTitle>
<div className={"text-3xl font-bold text-blue-600"}>{reviewStats.value?.replyRate}
%</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>平均回复时间</CardTitle>
<div className={"text-3xl font-bold text-yellow-600"}>{reviewStats.value?.avgResponseTime}
分钟</div></CardHeader></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Star className={"h-5 w-5"} />
 评分分布 </CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}>{([5, 4, 3, 2, 1])?.map((star) => (<div className={"flex items-center gap-3 cursor-pointer hover:bg-muted/50 p-2 rounded transition-colors"} key={star} onClick={(e) => { handleRatingFilter(star) }}><span className={"text-sm text-muted-foreground w-12"}>{star}
星</span>
<div className={"flex-1 h-3 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-300"} style={[{ 
                  width: `${total > 0 ? (ratingDistribution[['one','two','three','four','five'][star-1] as keyof typeof ratingDistribution] / total * 100) : 0}%` 
                }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm text-muted-foreground w-10 text-right"}>{ratingDistribution.value[['one','two','three','four','five'][star-1] as keyof typeof ratingDistribution.value]}</span></div>))}</div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-center"}><div className={"flex items-center gap-2"}><span className={"text-sm font-medium"}>评分筛选：</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleRatingFilter(0) }} className={cn("", !filters.value.rating ? 'bg-primary text-primary-foreground hover:bg-primary/90' : '')}> 全部 </Button>
{([5, 4, 3, 2, 1])?.map((rating) => (<Button key={rating} variant={"outline"} size={"sm"} onClick={(e) => { handleRatingFilter(rating) }} className={cn("", filters.value?.rating === rating ? 'bg-primary text-primary-foreground hover:bg-primary/90' : '')}>{rating}
星 </Button>))}</div></div>
<div className={"flex items-center gap-2"}><span className={"text-sm font-medium"}>日期范围：</span>
<input className={"flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"} type={"date"} value={dateRange.value ?? ''} onChange={(e) => { dateRange.value = e.target.value }} onChange={handleDateRangeChange} /></div>
<div className={"flex items-center gap-2"}><span className={"text-sm font-medium"}>关键字搜索：</span>
<Input className={"w-[250px]"} value={keyword.value ?? ''} onChange={(e) => { keyword.value = e.target?.value ?? e }} placeholder={"搜索评价内容、用户名"} /></div></div></CardContent></Card>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((error.value ? (<div className={"flex flex-col items-center justify-center py-12 border rounded-lg"}><AlertCircle className={"h-10 w-10 text-destructive mb-3"} />
<p className={"text-muted-foreground mb-4"}>{error.value?.message}</p>
<Button onClick={loadReviews}>重试</Button></div>) : (<Card ><CardContent className={"p-6"}>{reviews.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12"}><FileText className={"h-12 w-12 text-muted-foreground mb-3"} />
<p className={"text-muted-foreground"}>暂无评价数据</p></div>) : (<div className={"space-y-4"}>{(reviews.value)?.map((review) => (<div className={"border rounded-lg p-4 hover:shadow-md transition-shadow"} key={review.id}><div className={"flex justify-between items-start mb-3"}><div className={"flex gap-3"}><Avatar className={"h-12 w-12"}>{review.userName.charAt(0)}</Avatar>
<div ><div className={"font-semibold"}>{review.userName}</div>
<div className={"flex items-center gap-2 mt-1"}><div className={"flex"}>{(5)?.map((i) => (<Star key={i} className={cn("h-4 w-4", i <= review.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300')} />))}</div>
<span className={"text-sm text-muted-foreground"}>{review.serviceName}</span>
<span className={"text-xs text-muted-foreground"}>{formatDate(review.reviewTime)}</span></div></div></div>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { openReplyDialog(review) }}><MessageSquare className={"h-3 w-3 mr-1"} />
 回复 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(review) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></div>
<div className={"text-sm text-gray-700 mb-3"}>{review.content}</div>
{getReviewTags(review).length > 0 ? (<div className={"flex flex-wrap gap-2 mb-3"}>{(getReviewTags(review))?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={getTagVariant(tag)}>{tag}</Badge>))}</div>) : null}
{review.replyContent ? (<div className={"bg-muted/50 p-3 rounded-lg border-l-4 border-primary"}><div className={"flex items-center gap-2 mb-2"}><MessageSquare className={"h-4 w-4 text-primary"} />
<span className={"text-sm font-semibold text-primary"}>商家回复</span>
<span className={"text-xs text-muted-foreground ml-auto"}>{formatDate(review.replyTime!)}</span></div>
<div className={"text-sm text-gray-700"}>{review.replyContent}</div></div>) : null}</div>))}</div>)}
null</CardContent></Card>)))}
{error.value ? (<div className={"flex flex-col items-center justify-center py-12 border rounded-lg"}><AlertCircle className={"h-10 w-10 text-destructive mb-3"} />
<p className={"text-muted-foreground mb-4"}>{error.value?.message}</p>
<Button onClick={loadReviews}>重试</Button></div>) : (<Card ><CardContent className={"p-6"}>{reviews.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12"}><FileText className={"h-12 w-12 text-muted-foreground mb-3"} />
<p className={"text-muted-foreground"}>暂无评价数据</p></div>) : (<div className={"space-y-4"}>{(reviews.value)?.map((review) => (<div className={"border rounded-lg p-4 hover:shadow-md transition-shadow"} key={review.id}><div className={"flex justify-between items-start mb-3"}><div className={"flex gap-3"}><Avatar className={"h-12 w-12"}>{review.userName.charAt(0)}</Avatar>
<div ><div className={"font-semibold"}>{review.userName}</div>
<div className={"flex items-center gap-2 mt-1"}><div className={"flex"}>{(5)?.map((i) => (<Star key={i} className={cn("h-4 w-4", i <= review.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300')} />))}</div>
<span className={"text-sm text-muted-foreground"}>{review.serviceName}</span>
<span className={"text-xs text-muted-foreground"}>{formatDate(review.reviewTime)}</span></div></div></div>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { openReplyDialog(review) }}><MessageSquare className={"h-3 w-3 mr-1"} />
 回复 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(review) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></div>
<div className={"text-sm text-gray-700 mb-3"}>{review.content}</div>
{getReviewTags(review).length > 0 ? (<div className={"flex flex-wrap gap-2 mb-3"}>{(getReviewTags(review))?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={getTagVariant(tag)}>{tag}</Badge>))}</div>) : null}
{review.replyContent ? (<div className={"bg-muted/50 p-3 rounded-lg border-l-4 border-primary"}><div className={"flex items-center gap-2 mb-2"}><MessageSquare className={"h-4 w-4 text-primary"} />
<span className={"text-sm font-semibold text-primary"}>商家回复</span>
<span className={"text-xs text-muted-foreground ml-auto"}>{formatDate(review.replyTime!)}</span></div>
<div className={"text-sm text-gray-700"}>{review.replyContent}</div></div>) : null}</div>))}</div>)}
null</CardContent></Card>)}
null
{total.value > 0 ? (<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条，每页 
<select className={"border rounded px-2 py-1 text-sm mx-1"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = Number(e.target.value) }} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option></select>
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handleCurrentChange(page.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handleCurrentChange(page.value + 1) }}> 下一页 </Button></div></div>) : null}
<Dialog open={replyDialogVisible.value} onOpenChange={(v) => { replyDialogVisible.value = v }} onOpenChange={closeReplyDialog}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >回复评价</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}>{currentReview.value ? (<div className={"bg-muted/50 p-4 rounded-lg"}><div className={"font-semibold mb-2"}>{currentReview.value?.userName}</div>
<div className={"flex mb-2"}>{(5)?.map((i) => (<Star key={i} className={cn("h-4 w-4", i <= currentReview.value?.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300')} />))}</div>
<div className={"text-sm text-gray-700"}>{currentReview.value?.content}</div>
{getReviewTags(currentReview.value).length > 0 ? (<div className={"flex flex-wrap gap-2 mt-3"}>{(getReviewTags(currentReview.value))?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={getTagVariant(tag)}>{tag}</Badge>))}</div>) : null}</div>) : null}
<div ><div className={"flex items-center gap-2 mb-3 font-semibold"}><FileText className={"h-4 w-4"} />
 快捷回复模板 </div>
<div className={"flex flex-wrap gap-2"}>{(replyTemplates.value)?.map((template) => (<Button key={template.id} variant={"outline"} size={"sm"} onClick={(e) => { useTemplate(template) }}>{template.name}</Button>))}</div></div>
<div ><textarea className={"flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={replyContent.value ?? ''} onChange={(e) => { replyContent.value = e.target.value }} rows={"5"} placeholder={"请输入回复内容，也可选择上方快捷模板..."} maxLength={"500"} />
<div className={"text-xs text-muted-foreground text-right mt-1"}>{replyContent.value?.length}
/500</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={closeReplyDialog}>取消</Button>
<Button onClick={submitReply}><Send className={"h-4 w-4 mr-1"} />
 提交回复 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
