// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-reviews/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Eye, Trash2, Star, AlertCircle } from '@/migration/compat/icons'
import {
  getUserAppointments,
  addReview,
  getUserReviewsList,
  deleteReview,
  type Appointment,
  type UserReview
} from '@/api/user'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const appointments = ref<Appointment[]>([])
const reviewList = ref<UserReview[]>([])
const reviewDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)
const currentReview = ref<UserReview | null>(null)
const reviewForm = ref({
  rating: 5,
  comment: ''
})
const reviewLoading = ref(false)

const ratingFilter = ref<string>('')
const startDate = ref('')
const endDate = ref('')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const ratingOptions = [
  { label: '全部评分', value: '' },
  { label: '5星', value: '5' },
  { label: '4星', value: '4' },
  { label: '3星', value: '3' },
  { label: '2星', value: '2' },
  { label: '1星', value: '1' }
]

const activeTab = ref<'pending' | 'reviewed'>('pending')

const completedAppointments = computed(() => {
  const reviewedIds = new Set(reviewList.value.map(r => r.appointmentId))
  return appointments.value.filter(item => item.status === 'completed' && !reviewedIds.has(item.id))
})

const filteredReviews = computed(() => {
  let list = [...reviewList.value]

  if (ratingFilter.value !== '') {
    list = list.filter(item => item.rating === Number(ratingFilter.value))
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword) ||
      item.comment?.toLowerCase().includes(keyword)
    )
  }

  if (startDate.value && endDate.value) {
    const startDateObj = new Date(startDate.value)
    const endDateObj = new Date(endDate.value)
    endDateObj.setHours(23, 59, 59, 999)
    list = list.filter(item => {
      const reviewDate = new Date(item.createdAt)
      return reviewDate >= startDateObj && reviewDate <= endDateObj
    })
  }

  return list
})

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'confirmed': 'primary',
    'completed': 'success',
    'cancelled': 'info'
  }
  return map[status] || 'info'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待确认',
    'confirmed': '已确认',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const statusColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'text-yellow-600 bg-yellow-50',
    'confirmed': 'text-blue-600 bg-blue-50',
    'completed': 'text-green-600 bg-green-50',
    'cancelled': 'text-gray-600 bg-gray-50'
  }
  return map[status] || 'text-gray-600 bg-gray-50'
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getUserAppointments()
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch (error) {
    console.error('获取预约列表失败:', error)
    toast.error('获取预约列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchReviews = async () => {
  try {
    const res = await getUserReviewsList()
    if (res && Array.isArray(res.data)) {
      reviewList.value = res.data
    } else if (Array.isArray(res)) {
      reviewList.value = res
    } else {
      reviewList.value = []
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
    toast.error('获取评价列表失败，请稍后重试')
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleReset = () => {
  ratingFilter.value = ''
  startDate.value = ''
  endDate.value = ''
  searchKeyword.value = ''
  currentPage.value = 1
}

const openReviewDialog = (row: Appointment) => {
  currentAppointment.value = row
  reviewForm.value = {
    rating: 5,
    comment: ''
  }
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  if (!currentAppointment.value) return

  if (!reviewForm.value.comment.trim()) {
    toast.warning('请输入评价内容')
    return
  }

  reviewLoading.value = true
  try {
    const data = {
      appointmentId: currentAppointment.value.id,
      merchantId: currentAppointment.value.merchantId,
      serviceId: currentAppointment.value.serviceId,
      rating: reviewForm.value.rating,
      comment: reviewForm.value.comment
    }
    await addReview(data)
    toast.success('评价提交成功')
    reviewDialogVisible.value = false

    await fetchReviews()
  } catch (error) {
    console.error('评价提交失败:', error)
    toast.error('评价提交失败，请稍后重试')
  } finally {
    reviewLoading.value = false
  }
}

const handleViewDetail = (review: UserReview) => {
  currentReview.value = review
  detailDialogVisible.value = true
}

const handleDeleteReview = async (review: UserReview) => {
  if (!confirm('确定要删除该评价吗？')) return
  
  try {
    await deleteReview(review.id)
    toast.success('评价已删除')
    reviewList.value = reviewList.value.filter(item => item.id !== review.id)
  } catch (error) {
    console.error('删除评价失败:', error)
    toast.error('删除评价失败，请稍后重试')
  }
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
  detailDialogVisible.value = false
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const renderStars = (rating: number) => {
  return Array(5).fill(0).map((_, i) => i < rating)
}

onMounted(() => {
  fetchAppointments()
  fetchReviews()
})

    return { __jsx: () => (
<div className={"vs-hjfa8g user-reviews p-5"}><Card ><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-bold"}>我的评价</CardTitle></div></CardHeader>
<CardContent className={"pt-6"}><div className={"flex border-b border-gray-200 mb-5"}><button onClick={(e) => { activeTab.value = 'pending' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative", activeTab.value === 'pending' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 待评价 </button>
<button onClick={(e) => { activeTab.value = 'reviewed' }} className={cn("px-6 py-3 text-sm font-medium transition-colors relative", activeTab.value === 'reviewed' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 已评价 </button></div>
<div ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b border-gray-200"}><th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]"}>订单编号</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]"}>服务名称</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]"}>商家名称</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]"}>预约时间</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]"}>状态</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]"}>操作</th></tr></thead>
{loading.value ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex items-center justify-center gap-2"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></td></tr></tbody>) : ((completedAppointments.value?.length === 0 ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex flex-col items-center gap-2"}><AlertCircle className={"h-12 w-12 text-gray-300"} />
<span >暂无待评价订单</span></div></td></tr></tbody>) : (<tbody >{(completedAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-3 py-3 text-center text-sm"}>{row.id}</td>
<td className={"px-3 py-3 text-sm"}>{row.serviceName}</td>
<td className={"px-3 py-3 text-sm"}>{row.merchantName}</td>
<td className={"px-3 py-3 text-center text-sm text-gray-600"}>{formatDate(row.appointmentTime)}</td>
<td className={"px-3 py-3 text-center"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', statusColor(row.status)])}>{statusText(row.status)}</span></td>
<td className={"px-3 py-3 text-center"}><Button size={"sm"} onClick={(e) => { openReviewDialog(row) }}><Star className={"h-4 w-4 mr-1"} />
 评价 </Button></td></tr>))}</tbody>)))}
{completedAppointments.value?.length === 0 ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex flex-col items-center gap-2"}><AlertCircle className={"h-12 w-12 text-gray-300"} />
<span >暂无待评价订单</span></div></td></tr></tbody>) : (<tbody >{(completedAppointments.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-3 py-3 text-center text-sm"}>{row.id}</td>
<td className={"px-3 py-3 text-sm"}>{row.serviceName}</td>
<td className={"px-3 py-3 text-sm"}>{row.merchantName}</td>
<td className={"px-3 py-3 text-center text-sm text-gray-600"}>{formatDate(row.appointmentTime)}</td>
<td className={"px-3 py-3 text-center"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', statusColor(row.status)])}>{statusText(row.status)}</span></td>
<td className={"px-3 py-3 text-center"}><Button size={"sm"} onClick={(e) => { openReviewDialog(row) }}><Star className={"h-4 w-4 mr-1"} />
 评价 </Button></td></tr>))}</tbody>)}
null</table></div></div>
<div ><div className={"filter-section mb-5 pb-4 border-b border-gray-200"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键词</label>
<div className={"relative"}><Input className={"w-[200px] pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索服务/商家/评价"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} /></div></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>评分</label>
<Select value={ratingFilter.value} onValueChange={(v) => { ratingFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部评分"} /></SelectTrigger>
<SelectContent >{(ratingOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>开始日期</label>
<Input className={"w-[150px]"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>结束日期</label>
<Input className={"w-[150px]"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b border-gray-200"}><th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]"}>服务名称</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]"}>商家名称</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[150px]"}>评分</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[200px]"}>评价内容</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]"}>评价时间</th>
<th className={"px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]"}>操作</th></tr></thead>
{loading.value ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex items-center justify-center gap-2"}><div className={"animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></td></tr></tbody>) : ((filteredReviews.value?.length === 0 ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex flex-col items-center gap-2"}><AlertCircle className={"h-12 w-12 text-gray-300"} />
<span >暂无已评价记录</span></div></td></tr></tbody>) : (<tbody >{(filteredReviews.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-3 py-3 text-sm"}>{row.serviceName}</td>
<td className={"px-3 py-3 text-sm"}>{row.merchantName}</td>
<td className={"px-3 py-3 text-center"}><div className={"flex justify-center gap-0.5"}>{(renderStars(row.rating))?.map((filled, i) => (<Star key={i} className={cn("", ['h-4 w-4', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'])} />))}</div></td>
<td className={"px-3 py-3 text-sm"}><div className={"line-clamp-2"}>{row.comment || '暂无评价内容'}</div></td>
<td className={"px-3 py-3 text-center text-sm text-gray-600"}>{formatDate(row.createdAt)}</td>
<td className={"px-3 py-3 text-center"}><div className={"flex items-center justify-center gap-1"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeleteReview(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody>)))}
{filteredReviews.value?.length === 0 ? (<tbody ><tr ><td className={"px-3 py-12 text-center text-gray-500"} colSpan={"6"}><div className={"flex flex-col items-center gap-2"}><AlertCircle className={"h-12 w-12 text-gray-300"} />
<span >暂无已评价记录</span></div></td></tr></tbody>) : (<tbody >{(filteredReviews.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition-colors"} key={row.id}><td className={"px-3 py-3 text-sm"}>{row.serviceName}</td>
<td className={"px-3 py-3 text-sm"}>{row.merchantName}</td>
<td className={"px-3 py-3 text-center"}><div className={"flex justify-center gap-0.5"}>{(renderStars(row.rating))?.map((filled, i) => (<Star key={i} className={cn("", ['h-4 w-4', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'])} />))}</div></td>
<td className={"px-3 py-3 text-sm"}><div className={"line-clamp-2"}>{row.comment || '暂无评价内容'}</div></td>
<td className={"px-3 py-3 text-center text-sm text-gray-600"}>{formatDate(row.createdAt)}</td>
<td className={"px-3 py-3 text-center"}><div className={"flex items-center justify-center gap-1"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeleteReview(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody>)}
null</table></div></div></CardContent></Card>
<Dialog open={reviewDialogVisible.value} onOpenChange={(v) => { reviewDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >评价服务</DialogTitle></DialogHeader>
{currentAppointment.value ? (<div className={"flex flex-col gap-3 py-4"}><div className={"flex items-start"}><span className={"text-sm text-gray-500 w-20 flex-shrink-0"}>服务名称：</span>
<span className={"text-sm text-gray-800"}>{currentAppointment.value?.serviceName}</span></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-500 w-20 flex-shrink-0"}>商家名称：</span>
<span className={"text-sm text-gray-800"}>{currentAppointment.value?.merchantName}</span></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-500 w-20 flex-shrink-0"}>预约时间：</span>
<span className={"text-sm text-gray-800"}>{formatDate(currentAppointment.value?.appointmentTime)}</span></div>
<hr className={"border-gray-200"} />
<div className={"flex items-center gap-3"}><label className={"text-sm font-medium text-gray-700"}>评分 
<span className={"text-red-500"}>*</span></label>
<div className={"flex gap-1"}>{(5)?.map((i) => (<button className={"p-0.5"} key={i} type={"button"} onClick={(e) => { reviewForm.value.rating = i }}><Star className={cn("", ['h-6 w-6 transition-colors', i <= reviewForm.value?.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'])} /></button>))}</div>
<span className={"text-sm text-gray-500"}>{['极差', '失望', '一般', '满意', '非常满意'][reviewForm.value?.rating - 1]}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>评价内容 
<span className={"text-red-500"}>*</span></label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={reviewForm.value?.comment ?? ''} onChange={(e) => { reviewForm.value.comment = e.target.value }} placeholder={"请输入您的评价..."} maxLength={"500"} rows={"4"} />
<span className={"text-xs text-gray-400 text-right"}>{reviewForm.value?.comment.length}
/500</span></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { reviewDialogVisible.value = false }}>取消</Button>
<Button disabled={reviewLoading.value} onClick={submitReview}> 提交评价 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >评价详情</DialogTitle></DialogHeader>
{currentReview.value ? (<div className={"flex flex-col gap-4 py-4"}><div className={"flex items-start"}><span className={"text-sm text-gray-400 w-20 flex-shrink-0"}>服务名称：</span>
<span className={"text-sm text-gray-800"}>{currentReview.value?.serviceName}</span></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-400 w-20 flex-shrink-0"}>商家名称：</span>
<span className={"text-sm text-blue-500 cursor-pointer hover:underline"} onClick={(e) => { handleViewMerchant(currentReview.value?.merchantId) }}>{currentReview.value?.merchantName}</span></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-400 w-20 flex-shrink-0"}>评分：</span>
<div className={"flex gap-0.5"}>{(renderStars(currentReview.value?.rating))?.map((filled, i) => (<Star key={i} className={cn("", ['h-4 w-4', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'])} />))}</div></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-400 w-20 flex-shrink-0"}>评价内容：</span>
<div className={"flex-1 text-sm text-gray-800 bg-gray-50 p-3 rounded"}>{currentReview.value?.comment || '暂无评价内容'}</div></div>
<div className={"flex items-start"}><span className={"text-sm text-gray-400 w-20 flex-shrink-0"}>评价时间：</span>
<span className={"text-sm text-gray-800"}>{formatDate(currentReview.value?.createdAt)}</span></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
