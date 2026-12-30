// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-reviews/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { getAllReviews, deleteReview, type Review } from '@/api/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Loader2,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  MessageSquare
} from '@/migration/compat/icons'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const reviewList = ref<Review[]>([])
const searchQuery = ref('')

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const filteredList = computed(() => {
  if (!searchQuery.value) return reviewList.value
  const query = searchQuery.value.toLowerCase()
  return reviewList.value.filter(item =>
    item.serviceName.toLowerCase().includes(query) ||
    item.merchantName.toLowerCase().includes(query) ||
    item.userName.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredList.value.length / pageSize.value)
})

const stats = computed(() => {
  const totalReviews = reviewList.value.length
  const avgRating = totalReviews > 0
    ? (reviewList.value.reduce((sum, item) => sum + item.rating, 0) / totalReviews).toFixed(1)
    : '0.0'
  const goodRatingCount = reviewList.value.filter(item => item.rating >= 4).length
  const goodRatingRate = totalReviews > 0
    ? ((goodRatingCount / totalReviews) * 100).toFixed(1)
    : '0.0'
  return {
    totalReviews,
    avgRating,
    goodRatingRate
  }
})

const loadReviews = async () => {
  loading.value = true
  try {
    const data = await getAllReviews()
    reviewList.value = data.map((review: any) => ({
      id: review.id,
      serviceName: review.service?.name || '',
      merchantName: review.merchant?.name || '',
      userName: review.user?.username || '',
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt ? new Date(review.createdAt).toLocaleString('zh-CN') : '',
      orderNo: review.appointment?.id || ''
    }))
    total.value = filteredList.value.length
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  total.value = filteredList.value.length
}

const handleReset = () => {
  searchQuery.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleView = (row: Review) => {
  currentReview.value = row
  detailDialogVisible.value = true
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = (row: Review) => {
  showConfirm(
    '删除确认',
    `确定要删除该评价吗？删除后将无法恢复。`,
    async () => {
      try {
        await deleteReview(row.id)
        toast.success('删除成功')
        loadReviews()
      } catch (error) {
        toast.error('删除失败，请重试')
        console.error('Error deleting review:', error)
      }
    }
  )
}

const getRatingVariant = (rating: number) => {
  if (rating >= 4) return 'success'
  if (rating >= 3) return 'warning'
  return 'destructive'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return dateStr
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

onMounted(() => {
  loadReviews()
})

    return { __jsx: () => (
<div className={"vs-ge3k34 reviews-container space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<span >/</span>
<span className={"flex items-center text-foreground font-medium"}><MessageSquare className={"h-4 w-4 mr-1"} />
 评价管理 </span></nav>
<Card ><CardContent className={"pt-6"}><div className={"grid grid-cols-3 gap-6"}><div className={"text-center"}><div className={"text-3xl font-bold text-primary mb-2"}>{stats.value?.totalReviews}</div>
<div className={"text-sm text-muted-foreground"}>总评价数</div></div>
<div className={"text-center"}><div className={"text-3xl font-bold text-primary mb-2"}>{stats.value?.avgRating}</div>
<div className={"text-sm text-muted-foreground"}>平均评分</div></div>
<div className={"text-center"}><div className={"text-3xl font-bold text-primary mb-2"}>{stats.value?.goodRatingRate}
%</div>
<div className={"text-sm text-muted-foreground"}>好评率</div></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-4"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"flex-1 min-w-[280px]"}><label className={"text-sm font-medium mb-2 block"}>关键词搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"服务名称/商家名称/用户名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>评价ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>服务名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>商家名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[120px]"}>用户名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[150px]"}>评分</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[200px]"}>评价内容</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>评价时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[150px]"}>操作</th></tr></thead>
<tbody >{(paginatedList.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4 font-medium"}>{row.serviceName}</td>
<td className={"p-4"}>{row.merchantName}</td>
<td className={"p-4"}>{row.userName}</td>
<td className={"p-4"}><div className={"flex items-center gap-1"}>{(renderStars(row.rating))?.map((filled, index) => (<Star key={index} className={cn("h-4 w-4", filled ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />))}</div></td>
<td className={"p-4 text-muted-foreground truncate max-w-[200px]"} title={row.comment}>{row.comment || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4 mr-1"} />
 查看 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedList.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{filteredList.value?.length}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = e.target.value }} onChange={(e) => { handleSizeChange(pageSize.value) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{currentPage.value}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value >= totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >评价详情</DialogTitle></DialogHeader>
{currentReview.value ? (<div className={"py-4"}><dl className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>评价ID</dt>
<dd className={"font-medium"}>{currentReview.value?.id}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>评分</dt>
<dd ><div className={"flex items-center gap-1"}>{(renderStars(currentReview.value?.rating))?.map((filled, index) => (<Star key={index} className={cn("h-4 w-4", filled ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300')} />))}</div></dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>服务名称</dt>
<dd className={"font-medium"}>{currentReview.value?.serviceName}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>商家名称</dt>
<dd className={"font-medium"}>{currentReview.value?.merchantName}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>用户名称</dt>
<dd className={"font-medium"}>{currentReview.value?.userName}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>评价时间</dt>
<dd className={"font-medium"}>{formatDate(currentReview.value?.createdAt)}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>订单编号</dt>
<dd className={"font-medium"}>{currentReview.value?.orderNo || '-'}</dd></div>
<div className={"col-span-2 space-y-1"}><dt className={"text-sm text-muted-foreground"}>评价内容</dt>
<dd className={"bg-muted/50 p-3 rounded-lg whitespace-pre-wrap break-words"}>{currentReview.value?.comment || '暂无评价内容'}</dd></div></dl></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={"destructive"} onClick={handleConfirm}> 确定删除 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
