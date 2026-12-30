// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-feedback/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Search, RefreshCw,
  Star,
  MessageSquare,
  Check,
  X,
  Flag,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight
} from '@/migration/compat/icons'
import { getServiceRecords, addServiceFeedback } from '@/api/pms/serviceRecord'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface FeedbackItem {
  id: number
  recordId: number
  userId: number
  userName: string
  serviceName: string
  rating: number
  content: string
  type: 'positive' | 'neutral' | 'negative'
  isImportant: boolean
  responded: boolean
  responseContent?: string
  createdAt: string
}

const feedbacks = ref<FeedbackItem[]>([])
const loading = ref(false)
const replyDialogVisible = ref(false)
const currentFeedback = ref<FeedbackItem | null>(null)
const replyContent = ref('')

const searchKeyword = ref('')
const filterType = ref('all')

const page = ref(1)
const pageSize = ref(10)

const typeOptions = [
  { value: 'all', label: '全部' },
  { value: 'positive', label: '好评' },
  { value: 'neutral', label: '中评' },
  { value: 'negative', label: '差评' }
]

const filteredFeedbacks = computed(() => {
  let result = feedbacks.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(keyword) ||
      item.serviceName.toLowerCase().includes(keyword) ||
      item.content.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.type === filterType.value)
  }

  return result
})

const paginatedFeedbacks = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredFeedbacks.value.slice(start, end)
})

const totalCount = computed(() => filteredFeedbacks.value.length)

const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

const stats = computed(() => {
  const total = feedbacks.value.length
  const positive = feedbacks.value.filter(f => f.type === 'positive').length
  const neutral = feedbacks.value.filter(f => f.type === 'neutral').length
  const negative = feedbacks.value.filter(f => f.type === 'negative').length
  const avgRating = total > 0
    ? feedbacks.value.reduce((sum, f) => sum + f.rating, 0) / total
    : 0
  const responded = feedbacks.value.filter(f => f.responded).length

  return {
    total,
    positive,
    neutral,
    negative,
    avgRating: avgRating.toFixed(1),
    responded,
    responseRate: total > 0 ? ((responded / total) * 100).toFixed(1) : '0'
  }
})

const getTypeTag = (type: string) => {
  const map: Record<string, { class: string; text: string }> = {
    positive: { class: 'bg-green-100 text-green-800', text: '好评' },
    neutral: { class: 'bg-yellow-100 text-yellow-800', text: '中评' },
    negative: { class: 'bg-red-100 text-red-800', text: '差评' }
  }
  return map[type] || { class: 'bg-gray-100 text-gray-800', text: '未知' }
}

const getRatingType = (rating: number): 'positive' | 'neutral' | 'negative' => {
  if (rating >= 4) return 'positive'
  if (rating >= 3) return 'neutral'
  return 'negative'
}

const fetchFeedbacks = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      feedbacks.value = res.list
        .filter((r: any) => r.customerSatisfaction || r.serviceResult)
        .map((r: any) => ({
          id: r.id,
          recordId: r.id,
          userId: r.userId || 0,
          userName: r.userName || '匿名用户',
          serviceName: r.serviceItemName || '-',
          rating: r.customerSatisfaction || 5,
          content: r.serviceResult || '暂无评价内容',
          type: getRatingType(r.customerSatisfaction || 5),
          isImportant: (r.customerSatisfaction || 5) < 3,
          responded: false,
          createdAt: r.createdAt
        }))
    } else {
      feedbacks.value = []
    }
  } catch (error) {
    console.error('获取服务反馈失败:', error)
    toast.error('获取服务反馈失败，请稍后重试')
    feedbacks.value = []
  } finally {
    loading.value = false
  }
}

const handleReply = (row: FeedbackItem) => {
  currentFeedback.value = row
  replyContent.value = ''
  replyDialogVisible.value = true
}

const submitReply = async () => {
  if (!currentFeedback.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请填写回复内容')
    return
  }

  try {
    await addServiceFeedback(currentFeedback.value.recordId, {
      content: replyContent.value,
      feedbackType: 'response'
    })

    const feedback = feedbacks.value.find(f => f.id === currentFeedback.value?.id)
    if (feedback) {
      feedback.responded = true
      feedback.responseContent = replyContent.value
    }

    toast.success('回复成功')
    replyDialogVisible.value = false
    currentFeedback.value = null
    replyContent.value = ''
  } catch (error) {
    console.error('回复失败:', error)
    toast.error('回复失败，请稍后重试')
  }
}

const toggleImportant = (row: FeedbackItem) => {
  row.isImportant = !row.isImportant
  toast.success(row.isImportant ? '已标记为重要' : '已取消重要标记')
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = 'all'
  page.value = 1
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

onMounted(() => {
  fetchFeedbacks()
})

    return { __jsx: () => (
<div className={"vs-8mwv74 service-feedback p-6"}><Card className={"mb-5"}><CardContent className={"pt-6"}><div className={"grid grid-cols-6 gap-4"}><div className={"text-center p-3 bg-gray-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-gray-500 mb-1"}><MessageSquare className={"h-4 w-4"} />
<span className={"text-sm"}>反馈总数</span></div>
<div className={"text-2xl font-semibold text-gray-900"}>{stats.value?.total}</div></div>
<div className={"text-center p-3 bg-green-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-green-600 mb-1"}><Star className={"h-4 w-4"} />
<span className={"text-sm"}>好评数</span></div>
<div className={"text-2xl font-semibold text-green-600"}>{stats.value?.positive}</div></div>
<div className={"text-center p-3 bg-yellow-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-yellow-600 mb-1"}><Star className={"h-4 w-4"} />
<span className={"text-sm"}>中评数</span></div>
<div className={"text-2xl font-semibold text-yellow-600"}>{stats.value?.neutral}</div></div>
<div className={"text-center p-3 bg-red-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-red-600 mb-1"}><Star className={"h-4 w-4"} />
<span className={"text-sm"}>差评数</span></div>
<div className={"text-2xl font-semibold text-red-600"}>{stats.value?.negative}</div></div>
<div className={"text-center p-3 bg-blue-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-blue-600 mb-1"}><Check className={"h-4 w-4"} />
<span className={"text-sm"}>好评率</span></div>
<div className={"text-2xl font-semibold text-blue-600"}>{stats.value?.positive > 0 ? ((stats.value?.positive / stats.value?.total) * 100).toFixed(1) : 0}
%</div></div>
<div className={"text-center p-3 bg-purple-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-purple-600 mb-1"}><Star className={"h-4 w-4"} />
<span className={"text-sm"}>平均分</span></div>
<div className={"text-2xl font-semibold text-purple-600"}>{stats.value?.avgRating}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>服务反馈管理</h2>
<Button variant={"outline"} onClick={fetchFeedbacks}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div>
<div className={"flex gap-2 mb-4 border-b"}>{(typeOptions)?.map((tab) => (<button key={tab.value} onClick={(e) => { filterType.value = tab.value }} className={cn("", ['px-3 py-2 text-sm font-medium border-b-2 transition', filterType.value === tab.value ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'])}>{tab.label}</button>))}</div>
<div className={"flex gap-3 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-9 w-[250px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索用户/服务/反馈内容"} onKeyUp={(e) => { if (e.key !== "Enter") return; page.value = 1 }} /></div></div>
<Button variant={"outline"} onClick={resetFilters}>重置</Button></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((feedbacks.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><MessageSquare className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无服务反馈数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[60px]"}>重要</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>用户名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[120px]"}>评分</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[80px]"}>类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>反馈内容</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>回复状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]"}>反馈时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>操作</th></tr></thead>
<tbody >{(paginatedFeedbacks.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-center"}><button onClick={(e) => { toggleImportant(row) }}><Star className={cn("", ['h-4 w-4', row.isImportant ? 'text-red-500 fill-red-500' : 'text-gray-300'])} /></button></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.userName}</td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[150px] truncate"}>{row.serviceName}</td>
<td className={"py-3 px-4"}><div className={"flex justify-center gap-0.5"}>{(renderStars(row.rating))?.map((filled, i) => (<span key={i}><Star className={cn("", ['h-4 w-4', filled ? 'text-amber-400 fill-amber-400' : 'text-gray-200'])} /></span>))}</div></td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getTypeTag(row.type).class)}>{getTypeTag(row.type).text}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[300px] truncate"}>{row.content}</td>
<td className={"py-3 px-4 text-center"}>{row.responded ? (<Badge className={"bg-green-100 text-green-800"}>已回复</Badge>) : (<Badge className={"bg-gray-100 text-gray-800"}>待回复</Badge>)}
null</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(row.createdAt)}</td>
<td className={"py-3 px-4"}><Button className={"h-auto p-0 text-primary"} variant={"link"} size={"sm"} onClick={(e) => { handleReply(row) }}>{row.responded ? '追加回复' : '回复'}</Button></td></tr>))}</tbody></table></div>)))}
{feedbacks.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><MessageSquare className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无服务反馈数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[60px]"}>重要</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>用户名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[120px]"}>评分</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[80px]"}>类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>反馈内容</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>回复状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]"}>反馈时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>操作</th></tr></thead>
<tbody >{(paginatedFeedbacks.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-center"}><button onClick={(e) => { toggleImportant(row) }}><Star className={cn("", ['h-4 w-4', row.isImportant ? 'text-red-500 fill-red-500' : 'text-gray-300'])} /></button></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.userName}</td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[150px] truncate"}>{row.serviceName}</td>
<td className={"py-3 px-4"}><div className={"flex justify-center gap-0.5"}>{(renderStars(row.rating))?.map((filled, i) => (<span key={i}><Star className={cn("", ['h-4 w-4', filled ? 'text-amber-400 fill-amber-400' : 'text-gray-200'])} /></span>))}</div></td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getTypeTag(row.type).class)}>{getTypeTag(row.type).text}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[300px] truncate"}>{row.content}</td>
<td className={"py-3 px-4 text-center"}>{row.responded ? (<Badge className={"bg-green-100 text-green-800"}>已回复</Badge>) : (<Badge className={"bg-gray-100 text-gray-800"}>待回复</Badge>)}
null</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(row.createdAt)}</td>
<td className={"py-3 px-4"}><Button className={"h-auto p-0 text-primary"} variant={"link"} size={"sm"} onClick={(e) => { handleReply(row) }}>{row.responded ? '追加回复' : '回复'}</Button></td></tr>))}</tbody></table></div>)}
null
{totalCount.value > 0 ? (<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{totalCount.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div>) : null}</CardContent></Card>
<Dialog open={replyDialogVisible.value} onOpenChange={(v) => { replyDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >{currentFeedback.value?.responded ? '追加回复' : '回复反馈'}</DialogTitle></DialogHeader>
{currentFeedback.value ? (<div className={"space-y-4 py-4"}><div className={"bg-gray-50 p-4 rounded-lg space-y-2 text-sm text-gray-600"}><p ><strong >用户:</strong>
 
{currentFeedback.value?.userName}</p>
<p ><strong >服务:</strong>
 
{currentFeedback.value?.serviceName}</p>
<p ><strong >评分:</strong></p>
<div className={"flex gap-0.5"}>{(renderStars(currentFeedback.value?.rating))?.map((filled, i) => (<span key={i}><Star className={cn("", ['h-4 w-4', filled ? 'text-amber-400 fill-amber-400' : 'text-gray-200'])} /></span>))}</div>
<p ><strong >反馈内容:</strong></p>
<p className={"bg-white p-3 rounded border-l-4 border-blue-500"}>{currentFeedback.value?.content}</p>
{currentFeedback.value?.responseContent ? (<div className={"mt-4 pt-4 border-t"}><p ><strong >已回复:</strong></p>
<p className={"bg-white p-3 rounded border-l-4 border-green-500"}>{currentFeedback.value?.responseContent}</p></div>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>回复内容 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={replyContent.value ?? ''} onChange={(e) => { replyContent.value = e.target.value }} rows={"4"} placeholder={"请输入回复内容"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { replyDialogVisible.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={submitReply}>提交回复</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
