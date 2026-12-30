// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/my-reviews/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Edit, Trash2 } from '@/migration/compat/icons'
import { getUserReviews, updateReview, deleteReview } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Review {
  id: number
  appointmentId: number
  merchantId: number
  merchantName: string
  serviceId: number
  serviceName: string
  productId?: number
  productName?: string
  type: 'service' | 'product'
  rating: number
  comment: string
  createTime: string
  replyStatus: '已回复' | '待回复'
  reply?: string
}

const loading = ref(false)
const reviews = ref<Review[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const filterType = ref('')
const dateRange = ref<[string, string] | null>(null)

const editDialogVisible = ref(false)
const editForm = ref({
  id: 0,
  rating: 5,
  comment: ''
})

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return reviews.value.slice(start, end)
})

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const replyTagType = (status: string): 'success' | 'warning' => {
  return status === '已回复' ? 'success' : 'warning'
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆').join('')
}

const fetchReviews = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterType.value) {
      params.type = filterType.value
    }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const res = await getUserReviews(params)
    reviews.value = (res || []).map((item: Review) => ({
      ...item,
      type: item.type || 'service',
      replyStatus: item.reply ? '已回复' : '待回复'
    }))
    total.value = reviews.value.length
  } catch {
    toast.error('获取评价列表失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  currentPage.value = 1
  fetchReviews()
}

const handleReset = () => {
  filterType.value = ''
  dateRange.value = null
  currentPage.value = 1
  fetchReviews()
}

const handleEdit = (row: Review) => {
  editForm.value = {
    id: row.id,
    rating: row.rating,
    comment: row.comment
  }
  editDialogVisible.value = true
}

const handleEditSubmit = async () => {
  try {
    await updateReview(editForm.value.id, {
      rating: editForm.value.rating,
      comment: editForm.value.comment
    })
    toast.success('修改成功')
    editDialogVisible.value = false
    fetchReviews()
  } catch {
    toast.error('修改失败')
  }
}

const handleDelete = async (row: Review) => {
  try {
    if (confirm('确定要删除这条评价吗？删除后无法恢复。')) {
      await deleteReview(row.id)
      toast.success('删除成功')
      fetchReviews()
    }
  } catch {
  }
}

onMounted(() => {
  fetchReviews()
})

    return { __jsx: () => (
<div className={"vs-o44pgv min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-7xl mx-auto"}><Card ><CardHeader ><CardTitle >我的评价</CardTitle></CardHeader>
<CardContent className={"space-y-6"}><div className={"flex flex-col sm:flex-row gap-4"}><div className={"flex-1"}><Select value={filterType.value} onValueChange={(v) => { filterType.value = v }}><SelectTrigger ><SelectValue placeholder={"评价类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部类型</SelectItem>
<SelectItem value={"service"}>服务评价</SelectItem>
<SelectItem value={"product"}>商品评价</SelectItem></SelectContent></Select></div>
<div className={"flex-1"}><div className={"flex gap-2"}><Input type={"date"} value={dateRange.value![0] ?? ''} onChange={(e) => { dateRange.value![0] = e.target?.value ?? e }} placeholder={"开始日期"} />
<span className={"flex items-center text-gray-500"}>至</span>
<Input type={"date"} value={dateRange.value![1] ?? ''} onChange={(e) => { dateRange.value![1] = e.target?.value ?? e }} placeholder={"结束日期"} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleFilter}>筛选</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-24 text-center"}>评价编号</TableHead>
<TableHead className={"w-24 text-center"}>评价类型</TableHead>
<TableHead >服务/商品名称</TableHead>
<TableHead >商家名称</TableHead>
<TableHead className={"w-32 text-center"}>评分</TableHead>
<TableHead >评价内容</TableHead>
<TableHead className={"w-40 text-center"}>评价时间</TableHead>
<TableHead className={"w-24 text-center"}>回复状态</TableHead>
<TableHead className={"w-32 text-center"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedReviews.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"text-center"}>{row.id}</TableCell>
<TableCell className={"text-center"}><Badge variant={row.type === 'service' ? 'default' : 'success'}>{row.type === 'service' ? '服务' : '商品'}</Badge></TableCell>
<TableCell >{row.type === 'service' ? row.serviceName : row.productName}</TableCell>
<TableCell >{row.merchantName}</TableCell>
<TableCell className={"text-center"}><span className={"text-yellow-500"}>{renderStars(row.rating)}</span></TableCell>
<TableCell className={"max-w-xs"}><span className={"line-clamp-2 text-gray-600"} title={row.comment}>{row.comment || '暂无评价内容'}</span></TableCell>
<TableCell className={"text-center text-sm text-gray-500"}>{row.createTime}</TableCell>
<TableCell className={"text-center"}><Badge variant={replyTagType(row.replyStatus)}>{row.replyStatus}</Badge></TableCell>
<TableCell className={"text-center"}><div className={"flex justify-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
删除 </Button></div></TableCell></TableRow>))}</TableBody></Table>)}
null
{reviews.value?.length === 0 && !loading.value ? (<div className={"flex flex-col items-center justify-center py-20"}><p className={"text-gray-500"}>暂无评价记录</p></div>) : null}
{total.value > 0 ? (<div className={"flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t"}><div className={"text-sm text-gray-500"}> 共 
{total.value}
 条记录，每页 
<Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-20 inline-flex"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"5"}>5</SelectItem>
<SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
 条 </div>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { currentPage.value-- }}>上一页</Button>
<span className={"text-sm text-gray-600 flex items-center px-3"}>第 
{currentPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { currentPage.value++ }}>下一页</Button></div></div>) : null}</CardContent></Card>
<Dialog open={editDialogVisible.value} onOpenChange={(v) => { editDialogVisible.value = v }}><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >编辑评价</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >评分</Label>
<div className={"flex gap-2"}>{(5)?.map((star) => (<button key={star} onClick={(e) => { editForm.value.rating = star }} className={cn("text-3xl focus:outline-none", star <= editForm.value?.rating ? 'text-yellow-500' : 'text-gray-300')}>{star <= editForm.value?.rating ? '★' : '☆'}</button>))}</div>
<div className={"text-sm text-gray-500"}>{['极差', '失望', '一般', '满意', '惊喜'][editForm.value?.rating - 1]}</div></div>
<div className={"space-y-2"}><Label htmlFor={"edit-comment"}>评价内容</Label>
<Input className={"min-h-24"} id={"edit-comment"} value={editForm.value?.comment ?? ''} onChange={(e) => { editForm.value.comment = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入评价内容"} maxLength={"500"} />
<div className={"text-sm text-gray-500 text-right"}>{editForm.value?.comment.length}
/500</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { editDialogVisible.value = false }}>取消</Button>
<Button onClick={handleEditSubmit}>保存</Button></DialogFooter></DialogContent></Dialog></div></div>
    ) }
  })
  return __vm.__jsx()
}
