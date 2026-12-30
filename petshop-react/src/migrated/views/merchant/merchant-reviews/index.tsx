// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-reviews/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { Star, MessageSquare, User, FileText, Trash2, Search, RefreshCw, Reply } from '@/migration/compat/icons'
import {
  getMerchantReviews,
  replyReview,
  deleteReview,
  type Review,
  type ReviewQuery,
  type ReviewListResponse
} from '@/api/merchant'
import request from '@/api/request'
<<<<<<< HEAD
import { usePagination } from '@/migration/compat/hooks'
=======
import { usePagination } from '@/migration/compat/composables'
>>>>>>> 4a06154d0bf7a0ff067065b92a21d15075c74f74
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import dayjs from 'dayjs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const reviews = ref<Review[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')
const submitting = ref(false)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<ReviewQuery>({
  page: 1,
  pageSize: 10,
  rating: undefined,
  startDate: '',
  endDate: '',
  keyword: ''
})

const ratingDistribution = ref({
  five: 0,
  four: 0,
  three: 0,
  two: 0,
  one: 0
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return Number((sum / reviews.value.length).toFixed(1))
})

const totalReviews = computed(() => total.value)

const positiveRate = computed(() => {
  if (total.value === 0) return 0
  const positive = ratingDistribution.value.five + ratingDistribution.value.four
  return Number(((positive / total.value) * 100).toFixed(1))
})

const fetchReviews = async () => {
  loading.value = true
  try {
    const res = await getMerchantReviews(queryParams.value)
    const data = res
    reviews.value = (data.content || []).map(item => ({
      id: item.id,
      userId: item.userId,
      userName: `用户${item.userId}`,
      userAvatar: '',
      serviceId: item.serviceId,
      serviceName: `服务${item.serviceId}`,
      orderId: item.appointmentId,
      rating: item.rating,
      content: item.comment,
      reviewTime: item.createdAt,
      replyStatus: item.status,
      replyContent: item.replyContent,
      replyTime: item.replyTime
    }))
    setTotal(data.totalElements || 0)

    const statsRes = await request.get('/api/merchant/reviews/statistics')
    const statsData = statsRes
    ratingDistribution.value = {
      five: statsData.fiveStarCount || 0,
      four: statsData.fourStarCount || 0,
      three: statsData.threeStarCount || 0,
      two: statsData.twoStarCount || 0,
      one: statsData.oneStarCount || 0
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
    toast.error('获取评价列表失败，请稍后重试')
    reviews.value = []
    ratingDistribution.value = {
      five: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchReviews()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    rating: undefined,
    startDate: '',
    endDate: '',
    keyword: ''
  }
  setPage(1)
  fetchReviews()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchReviews()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchReviews()
}

const openReplyDialog = (review: Review) => {
  currentReview.value = review
  replyContent.value = ''
  dialogVisible.value = true
}

const handleReply = async () => {
  if (!currentReview.value || !replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  submitting.value = true
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    dialogVisible.value = false
    fetchReviews()
  } catch (error) {
    console.error('回复失败:', error)
    toast.error('回复失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id: number) => {
  if (!confirm('确定要删除这条评价吗？')) return
  try {
    await deleteReview(id)
    toast.success('删除成功')
    fetchReviews()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const getRatingLabel = (rating: number) => {
  return `${rating}星`
}

const getRatingVariant = (rating: number) => {
  if (rating >= 4) return 'success' as const
  if (rating >= 3) return 'warning' as const
  return 'destructive' as const
}

onMounted(() => {
  fetchReviews()
})

    return { __jsx: () => (
<div className={"vs-1zf4z4 space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}><Card className={"hover:shadow-lg transition-all"}><CardContent className={"p-6"}><div className={"flex items-center gap-3"}><div className={"p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30"}><Star className={"w-6 h-6 text-amber-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>平均评分</p>
<p className={"text-2xl font-bold"}>{averageRating.value}</p></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-all"}><CardContent className={"p-6"}><div className={"flex items-center gap-3"}><div className={"p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30"}><MessageSquare className={"w-6 h-6 text-blue-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>总评价数</p>
<p className={"text-2xl font-bold"}>{totalReviews.value}</p></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-all"}><CardContent className={"p-6"}><div className={"flex items-center gap-3"}><div className={"p-2 rounded-lg bg-green-100 dark:bg-green-900/30"}><Star className={"w-6 h-6 text-green-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>好评率</p>
<p className={"text-2xl font-bold"}>{positiveRate.value}
%</p></div></div></CardContent></Card>
<Card className={"hover:shadow-lg transition-all"}><CardHeader className={"p-4 pb-2"}><h3 className={"text-sm font-medium text-muted-foreground"}>评分分布</h3></CardHeader>
<CardContent className={"p-4 pt-0 space-y-2"}>{([5, 4, 3, 2, 1])?.map((star) => (<div className={"flex items-center gap-2"} key={star}><span className={"text-xs text-amber-600 flex items-center gap-1"}><Star className={"w-3 h-3"} />
 
{star}
星 </span>
<div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-amber-500 rounded-full transition-all"} style={[{ width: `${total > 0 ? (ratingDistribution[`${['five', 'four', 'three', 'two', 'one'][5 - star]}` as keyof typeof ratingDistribution] / total) * 100 : 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-muted-foreground w-8 text-right"}>{ratingDistribution.value[`${['five', 'four', 'three', 'two', 'one'][5 - star]}` as keyof typeof ratingDistribution.value]}</span></div>))}</CardContent></Card></div>
<Card ><CardHeader className={"p-6"}><div className={"flex items-center justify-between"}><h2 className={"text-lg font-semibold"}>评价列表</h2>
<Button variant={"outline"} onClick={fetchReviews}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></CardHeader>
<CardContent className={"p-6 pt-0 space-y-4"}><div className={"flex flex-wrap gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg"}><Input className={"flex-1 min-w-[200px]"} value={queryParams.value?.keyword ?? ''} onChange={(e) => { queryParams.value.keyword = e.target?.value ?? e }} placeholder={"搜索评价内容"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotPrefix={() => (<><Search className={"w-4 h-4"} /></>)} />
<Select value={queryParams.value?.rating} onValueChange={(v) => { queryParams.value.rating = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择评分"} /></SelectTrigger>
<SelectContent >{([5, 4, 3, 2, 1])?.map((star) => (<SelectItem key={star} value={star}>{getRatingLabel(star)}</SelectItem>))}</SelectContent></Select>
<Input className={"w-[150px]"} type={"date"} value={queryParams.value?.startDate ?? ''} onChange={(e) => { queryParams.value.startDate = e.target?.value ?? e }} placeholder={"开始日期"} />
<Input className={"w-[150px]"} type={"date"} value={queryParams.value?.endDate ?? ''} onChange={(e) => { queryParams.value.endDate = e.target?.value ?? e }} placeholder={"结束日期"} />
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}> 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b bg-gray-50 dark:bg-gray-800/50"}><th className={"text-left p-3 text-sm font-medium"}>评价ID</th>
<th className={"text-left p-3 text-sm font-medium"}>用户信息</th>
<th className={"text-left p-3 text-sm font-medium"}>服务名称</th>
<th className={"text-left p-3 text-sm font-medium"}>订单编号</th>
<th className={"text-left p-3 text-sm font-medium"}>评分</th>
<th className={"text-left p-3 text-sm font-medium"}>评价内容</th>
<th className={"text-left p-3 text-sm font-medium"}>评价时间</th>
<th className={"text-left p-3 text-sm font-medium"}>回复状态</th>
<th className={"text-left p-3 text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(reviews.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50 dark:hover:bg-gray-800/50"} key={row.id}><td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3"}><div className={"flex items-center gap-2"}><Avatar className={"w-8 h-8"}><AvatarFallback ><User className={"w-4 h-4"} /></AvatarFallback></Avatar>
<span className={"text-sm"}>{row.userName}</span></div></td>
<td className={"p-3 text-sm"}>{row.serviceName}</td>
<td className={"p-3 text-sm"}><div className={"flex items-center gap-1"}><FileText className={"w-3 h-3"} />
<span >#
{row.orderId}</span></div></td>
<td className={"p-3"}><Badge variant={getRatingVariant(row.rating)}>{row.rating}
星 </Badge></td>
<td className={"p-3 text-sm max-w-[200px] truncate"}>{row.content}</td>
<td className={"p-3 text-sm text-muted-foreground"}>{formatDate(row.reviewTime)}</td>
<td className={"p-3"}><Badge variant={row.replyStatus === 'replied' ? 'success' : 'secondary'}>{row.replyStatus === 'replied' ? '已回复' : '待回复'}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { openReplyDialog(row) }}><Reply className={"w-4 h-4 mr-1"} />
 
{row.replyStatus === 'replied' ? '查看' : '回复'}</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row.id) }}><Trash2 className={"w-4 h-4 mr-1 text-destructive"} /></Button></div></td></tr>))}
{reviews.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}><MessageSquare className={"w-8 h-8 mx-auto mb-2"} />
 暂无评价数据 </td></tr>) : null}</tbody></table></div>
{total.value > 0 ? (<div className={"flex items-center justify-between"}><p className={"text-sm text-muted-foreground"}>共 
{total.value}
 条</p>
<div className={"flex items-center gap-2"}><Select modelValue={pageSize.value?.toString()} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10/页</SelectItem>
<SelectItem value={"20"}>20/页</SelectItem>
<SelectItem value={"50"}>50/页</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{page.value}
 / 
{Math.ceil(total.value / pageSize.value)}</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >回复评价</DialogTitle></DialogHeader>
{currentReview.value ? (<div className={"space-y-4"}><div className={"p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg space-y-3"}><h4 className={"text-sm font-medium"}>原始评价</h4>
<div className={"flex items-center justify-between"}><div className={"flex items-center gap-2"}><Avatar className={"w-10 h-10"}><AvatarFallback ><User className={"w-5 h-5"} /></AvatarFallback></Avatar>
<span className={"font-medium"}>{currentReview.value?.userName}</span></div>
<Badge variant={getRatingVariant(currentReview.value?.rating)}>{currentReview.value?.rating}
星 </Badge></div>
<p className={"text-sm text-muted-foreground"}>{formatDate(currentReview.value?.reviewTime)}</p>
<p className={"text-sm"}>{currentReview.value?.content}</p>
<div className={"flex gap-4 text-xs text-muted-foreground"}><span >服务：
{currentReview.value?.serviceName}</span>
<span >订单号：#
{currentReview.value?.orderId}</span></div></div>
{currentReview.value?.replyStatus === 'replied' && currentReview.value?.replyContent ? (<div className={"p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500 space-y-2"}><h4 className={"text-sm font-medium"}>商家回复</h4>
<p className={"text-sm"}>{currentReview.value?.replyContent}</p>
{currentReview.value?.replyTime ? (<p className={"text-xs text-muted-foreground"}>{formatDate(currentReview.value?.replyTime)}</p>) : null}</div>) : (<div className={"space-y-2"}><h4 className={"text-sm font-medium"}>回复内容</h4>
<textarea className={"w-full min-h-[120px] p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={replyContent.value ?? ''} onChange={(e) => { replyContent.value = e.target.value }} placeholder={"请输入回复内容..."} maxLength={"200"} />
<p className={"text-xs text-muted-foreground text-right"}>{replyContent.value?.length}
/200</p></div>)}
null</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
{currentReview.value?.replyStatus === 'pending' ? (<Button onClick={handleReply} disabled={submitting.value}> 提交回复 </Button>) : null}</DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
