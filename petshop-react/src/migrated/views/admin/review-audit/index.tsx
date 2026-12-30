// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/review-audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { Search, Check, X, Trash2, AlertTriangle } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Review } from '@/api/admin'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ReviewAudit'
})

const loading = ref(false)
const reviewList = ref<Review[]>([])
const searchQuery = ref('')
const statusFilter = ref<string>('all')

const violationDialogVisible = ref(false)
const selectedReview = ref<Review | null>(null)
const violationReason = ref('')
const violationRemark = ref('')
const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Review | null>(null)

const violationReasons = [
  '含有敏感词汇',
  '存在广告内容',
  '恶意评价',
  '内容不实',
  '涉及隐私信息',
  '其他违规原因'
]

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'destructive' | 'warning' | 'secondary' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '通过', variant: 'success' },
  violation: { label: '违规', variant: 'destructive' }
}

const filteredList = computed(() => {
  let list = reviewList.value

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    list = list.filter(item =>
      item.serviceName.toLowerCase().includes(query) ||
      item.merchantName.toLowerCase().includes(query) ||
      item.userName.toLowerCase().includes(query) ||
      item.comment.toLowerCase().includes(query)
    )
  }

  return list
})

const loadReviews = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/reviews/pending')
    if (!response.ok) throw new Error('加载评价列表失败')
    const data = await response.json()
    reviewList.value = data.map((review: any) => ({
      id: review.id,
      userName: review.user?.username || '',
      serviceName: review.service?.name || '',
      merchantName: review.merchant?.name || '',
      rating: review.rating,
      comment: review.comment,
      status: review.status || 'pending'
    }))
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews for audit:', error)
  } finally {
    loading.value = false
  }
}

const handleApprove = async (row: Review) => {
  try {
    const response = await fetch(`/api/admin/reviews/${row.id}/audit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('评价已通过')
    loadReviews()
  } catch (err) {
    toast.error('操作失败')
    console.error('Error approving review:', err)
  }
}

const handleViolation = (row: Review) => {
  selectedReview.value = row
  violationReason.value = ''
  violationRemark.value = ''
  violationDialogVisible.value = true
}

const confirmViolation = async () => {
  if (!violationReason.value) {
    toast.warning('请选择违规原因')
    return
  }
  try {
    const response = await fetch(`/api/admin/reviews/${selectedReview.value!.id}/audit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        status: 'violation',
        reason: violationReason.value,
        remark: violationRemark.value 
      })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('已标记为违规')
    loadReviews()
    violationDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error marking review as violation:', error)
  }
}

const confirmDelete = (row: Review) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    const response = await fetch(`/api/admin/reviews/${pendingDeleteRow.value.id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('删除失败')
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadReviews()
  } catch (error) {
    toast.error('删除失败，请重试')
    console.error('Error deleting review:', error)
  }
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆').join('')
}

onMounted(() => {
  loadReviews()
})

    return { __jsx: () => (
<div className={"vs-68let3 review-audit-container p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>评价审核</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-center gap-4"}><div className={"relative w-[280px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"搜索关键词"} /></div>
<div className={"flex gap-2"}><Button variant={statusFilter.value === 'all' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { statusFilter.value = 'all' }}> 全部 </Button>
<Button variant={statusFilter.value === 'pending' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { statusFilter.value = 'pending' }}> 待审核 </Button>
<Button variant={statusFilter.value === 'approved' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { statusFilter.value = 'approved' }}> 通过 </Button>
<Button variant={statusFilter.value === 'violation' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { statusFilter.value = 'violation' }}> 违规 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-20"}>评价ID</th>
<th className={"p-3 text-left w-28"}>用户名称</th>
<th className={"p-3 text-left"}>服务/商品</th>
<th className={"p-3 text-left"}>商家名称</th>
<th className={"p-3 text-left w-32"}>评分</th>
<th className={"p-3 text-left"}>内容</th>
<th className={"p-3 text-left w-24"}>状态</th>
<th className={"p-3 text-left w-56"}>操作</th></tr></thead>
<tbody >{(filteredList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm"}>{row.userName}</td>
<td className={"p-3 text-sm"}>{row.serviceName}</td>
<td className={"p-3 text-sm"}>{row.merchantName}</td>
<td className={"p-3 text-yellow-500 text-sm"}>{renderStars(row.rating)}</td>
<td className={"p-3 text-sm truncate max-w-[200px]"}>{row.comment}</td>
<td className={"p-3"}><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}>{row.status === 'pending' ? (<Button className={"bg-green-600 hover:bg-green-700"} size={"sm"} onClick={(e) => { handleApprove(row) }}><Check className={"h-3.5 w-3.5 mr-1"} />
 通过 </Button>) : null}
{row.status === 'pending' ? (<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleViolation(row) }}><X className={"h-3.5 w-3.5 mr-1"} />
 违规 </Button>) : null}
<Button variant={"destructive"} size={"sm"} onClick={(e) => { confirmDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{filteredList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}</tbody></table></div>)}
null</CardContent></Card>
<Dialog open={violationDialogVisible.value} onOpenChange={(v) => { violationDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >违规处理</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>选择违规原因</label>
<Select value={violationReason.value} onValueChange={(v) => { violationReason.value = v }}><SelectTrigger ><SelectValue placeholder={"请选择违规原因"} /></SelectTrigger>
<SelectContent >{(violationReasons)?.map((reason) => (<SelectItem key={reason} value={reason}>{reason}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>添加备注</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"} value={violationRemark.value ?? ''} onChange={(e) => { violationRemark.value = e.target.value }} placeholder={"请输入备注信息（可选）"} rows={"4"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { violationDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmViolation}>确认</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showDeleteConfirm.value} onOpenChange={(v) => { showDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除该评价吗？删除后将无法恢复。 </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
