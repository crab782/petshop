// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/reputation/reviews.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, MessageSquare, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getReviews,
  replyReview
} from '@/api/admin/crm'
import type { Review, ReviewListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Reviews = ReviewsPage
export default function ReviewsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const reviewList = ref<Review[]>([])

const searchForm = reactive({
  keyword: '',
  rating: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const replyDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')

const ratingOptions = [
  { label: '5星', value: '5' },
  { label: '4星', value: '4' },
  { label: '3星', value: '3' },
  { label: '2星', value: '2' },
  { label: '1星', value: '1' }
]

const statusOptions = [
  { label: '待回复', value: 'pending' },
  { label: '已回复', value: 'replied' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadReviews()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.rating = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadReviews()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadReviews()
}

const loadReviews = async () => {
  loading.value = true
  try {
    const params: ReviewListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      rating: searchForm.rating ? Number(searchForm.rating) : undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getReviews(params)
    reviewList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenReply = (review: Review) => {
  currentReview.value = review
  replyContent.value = review.reply || ''
  replyDialogVisible.value = true
}

const handleReply = async () => {
  if (!currentReview.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    await loadReviews()
  } catch (error) {
    toast.error('回复失败')
    console.error('Error replying review:', error)
  }
}

const getRatingStars = (rating: number) => {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating)
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待回复' },
    replied: { variant: 'default', label: '已回复' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadReviews()
})

    return { __jsx: () => (
<div className={"vs-fc7cvq review-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>评价管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/商家名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >评分</Label>
<Select value={searchForm.rating} onValueChange={(v) => { searchForm.rating = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(ratingOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>商家</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>内容</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((reviewList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null))}
{reviewList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}
{(reviewList.value)?.map((review) => (<tr className={"hover:bg-muted/50"} key={review.id}><td className={"px-4 py-3 text-sm"}>{review.id}</td>
<td className={"px-4 py-3 text-sm"}>{review.username}</td>
<td className={"px-4 py-3 text-sm"}>{review.merchantName}</td>
<td className={"px-4 py-3 text-sm text-yellow-500"}>{getRatingStars(review.rating)}</td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"}>{review.content}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(review.status).variant}>{getStatusBadge(review.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{review.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenReply(review) }}><MessageSquare className={"h-4 w-4 mr-1"} />
 回复 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={replyDialogVisible.value} onOpenChange={(v) => { replyDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >回复评价</DialogTitle></DialogHeader>
{currentReview.value ? (<div className={"space-y-4"}><div className={"p-3 bg-muted/50 rounded-md"}><div className={"flex items-center gap-2 mb-2"}><span className={"font-medium"}>{currentReview.value?.username}</span>
<span className={"text-yellow-500 text-sm"}>{getRatingStars(currentReview.value?.rating)}</span></div>
<p className={"text-sm"}>{currentReview.value?.content}</p></div>
<div className={"space-y-2"}><Label >回复内容</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md"} value={replyContent.value ?? ''} onChange={(e) => { replyContent.value = e.target.value }} placeholder={"请输入回复内容"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { replyDialogVisible.value = false }}>取消</Button>
<Button onClick={handleReply}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
