// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/recommendations/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import {
  Lightbulb,
  MessageSquare,
  Search,
  RefreshCw,
  Download,
  Check,
  X,
  Star,
  TrendingUp,
  Clock,
  User
} from '@/migration/compat/icons'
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
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Recommendation } from '@/api/bi/recommendations'
import { getRecommendations, updateRecommendationStatus, exportRecommendations } from '@/api/bi/recommendations'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

interface RecommendationFormData {
  type?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
  category?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
  priority?: 'low' | 'medium' | 'high' | 'critical'
  status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
  keyword?: string
  page: number
  pageSize: number
}

const recommendations = ref<Recommendation[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive<RecommendationFormData>({
  page: 1,
  pageSize: 10
})

const categoryOptions = [
  { value: 'pricing', label: '定价优化' },
  { value: 'inventory', label: '库存管理' },
  { value: 'marketing', label: '营销策略' },
  { value: 'service', label: '服务质量' },
  { value: 'product', label: '产品优化' },
  { value: 'customer', label: '客户管理' }
]

const typeOptions = [
  { value: 'revenue', label: '营收增长' },
  { value: 'cost', label: '成本优化' },
  { value: 'efficiency', label: '效率提升' },
  { value: 'quality', label: '质量改进' },
  { value: 'growth', label: '业务增长' },
  { value: 'retention', label: '客户留存' }
]

const priorityOptions = [
  { value: 'critical', label: '紧急', variant: 'destructive' },
  { value: 'high', label: '高', variant: 'warning' },
  { value: 'medium', label: '中', variant: 'secondary' },
  { value: 'low', label: '低', variant: 'outline' }
]

const statusOptions = [
  { value: 'new', label: '未读', variant: 'default' },
  { value: 'reviewing', label: '审阅中', variant: 'warning' },
  { value: 'accepted', label: '已采纳', variant: 'success' },
  { value: 'rejected', label: '已拒绝', variant: 'secondary' },
  { value: 'implemented', label: '已执行', variant: 'success' }
]

const loadingChart = ref(false)
const showRejectDialog = ref(false)
const rejectReason = ref('')
const currentRejectItem = ref<Recommendation | null>(null)
const showConfirmDialog = ref(false)
const currentConfirmItem = ref<Recommendation | null>(null)

const getPriorityVariant = (priority: string) => {
  const option = priorityOptions.find(opt => opt.value === priority)
  return option?.variant || 'secondary'
}

const getStatusVariant = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.variant || 'secondary'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getCategoryLabel = (category: string) => {
  const option = categoryOptions.find(opt => opt.value === category)
  return option?.label || category
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const loadRecommendations = async () => {
  loading.value = true
  try {
    const params: any = {
      page: searchForm.page,
      pageSize: searchForm.pageSize
    }
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.priority) params.priority = searchForm.priority
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.keyword) params.keyword = searchForm.keyword

    const res = await getRecommendations(params)
    recommendations.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('加载推荐列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  loadRecommendations()
}

const handleReset = () => {
  searchForm.type = undefined
  searchForm.category = undefined
  searchForm.priority = undefined
  searchForm.status = undefined
  searchForm.keyword = undefined
  searchForm.page = 1
  loadRecommendations()
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  loadRecommendations()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  loadRecommendations()
}

const handleViewDetail = (id: number) => {
  router.push(`/admin/bi/recommendations/${id}`)
}

const handleApply = (recommendation: Recommendation) => {
  currentConfirmItem.value = recommendation
  showConfirmDialog.value = true
}

const confirmApply = async () => {
  if (!currentConfirmItem.value) return
  try {
    await updateRecommendationStatus(currentConfirmItem.value.id, 'accepted')
    showConfirmDialog.value = false
    currentConfirmItem.value = null
    loadRecommendations()
  } catch (error) {
    console.error('操作失败')
  }
}

const handleReject = (recommendation: Recommendation) => {
  currentRejectItem.value = recommendation
  rejectReason.value = ''
  showRejectDialog.value = true
}

const confirmReject = async () => {
  if (!currentRejectItem.value) return
  try {
    await updateRecommendationStatus(currentRejectItem.value.id, 'rejected', rejectReason.value)
    showRejectDialog.value = false
    currentRejectItem.value = null
    rejectReason.value = ''
    loadRecommendations()
  } catch (error) {
    console.error('操作失败')
  }
}

const handleExport = async () => {
  try {
    loadingChart.value = true
    const params: any = {
      format: 'excel'
    }
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.category) params.category = searchForm.category

    const res = await exportRecommendations(params)
    console.log(`导出成功，文件将在 ${res.fileName} 中下载`)
    window.open(res.downloadUrl)
  } catch (error) {
    console.error('导出失败')
  } finally {
    loadingChart.value = false
  }
}

const handleCategoryFilter = (category: string) => {
  if (searchForm.category === category) {
    searchForm.category = undefined
  } else {
    searchForm.category = category as any
  }
  searchForm.page = 1
  loadRecommendations()
}

const totalPages = Math.ceil(total.value / searchForm.pageSize)

onMounted(() => {
  loadRecommendations()
})

    return { __jsx: () => (
<div className={"vs-qyba2d bi-recommendations space-y-6"}><div className={"flex justify-between items-center"}><h2 className={"text-2xl font-bold text-gray-900 flex items-center gap-2"}><Lightbulb className={"w-6 h-6"} />
 决策支持 - 智能建议 </h2>
<Button onClick={handleExport} disabled={loadingChart.value}><Download className={"w-4 h-4 mr-2"} />
 导出列表 </Button></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >类型筛选</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >分类筛选</Label>
<Select value={searchForm.category} onValueChange={(v) => { searchForm.category = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部分类"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >优先级</Label>
<Select value={searchForm.priority} onValueChange={(v) => { searchForm.priority = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部优先级"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >关键字</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"w-[200px] pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"搜索建议标题或描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<div className={"bg-gray-50 rounded-lg p-4"}><span className={"font-semibold text-gray-600 mr-3"}>快速分类筛选：</span>
<div className={"inline-flex flex-wrap gap-2"}>{(categoryOptions)?.map((cat) => (<Badge className={"cursor-pointer hover:opacity-80 transition-opacity"} key={cat.value} variant={searchForm.category === cat.value ? 'default' : 'secondary'} onClick={(e) => { handleCategoryFilter(cat.value) }}>{cat.label}</Badge>))}</div></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >智能建议列表</CardTitle>
<Badge variant={"secondary"}>共 
{total.value}
 条建议</Badge></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-12"}><RefreshCw className={"w-6 h-6 animate-spin text-gray-400"} /></div>) : ((recommendations.value?.length === 0 ? (<div className={"text-center py-12 text-gray-500"}> 暂无智能建议 </div>) : (<div className={"space-y-4"}>{(recommendations.value)?.map((item) => (<div className={"border border-gray-200 rounded-lg p-5 bg-white hover:shadow-lg hover:border-green-400 transition-all cursor-pointer -translate-y-0.5 hover:-translate-y-1"} key={item.id} onClick={(e) => { handleViewDetail(item.id) }}><div className={"flex justify-between items-start mb-3"}><div className={"flex items-center gap-2 flex-1"}>{item.priority === 'critical' || item.priority === 'high' ? (<Star className={cn("w-5 h-5", item.priority === 'critical' ? 'text-red-500' : 'text-orange-500')} />) : null}
<span className={"text-base font-bold text-gray-900"}>{item.title}</span></div>
<div className={"flex gap-2 flex-wrap"}><Badge variant={getPriorityVariant(item.priority)}>{priorityOptions.find(p => p.value === item.priority)?.label}</Badge>
<Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
<Badge variant={"outline"}>{getCategoryLabel(item.category)}</Badge></div></div>
<p className={"text-gray-600 text-sm leading-relaxed mb-4"}>{item.description}</p>
<div className={"flex gap-6 flex-wrap mb-3 text-gray-500 text-sm"}><div className={"flex items-center gap-2"}><Clock className={"w-4 h-4"} />
<span >创建时间：
{new Date(item.createdAt).toLocaleDateString()}</span></div>
{item.confidence ? (<div className={"flex items-center gap-2"}><TrendingUp className={"w-4 h-4"} />
<span >置信度：
{(item.confidence * 100).toFixed(1)}
%</span></div>) : null}
{item.assignedToName ? (<div className={"flex items-center gap-2"}><User className={"w-4 h-4"} />
<span >负责人：
{item.assignedToName}</span></div>) : null}</div>
{item.expectedImpact && item.expectedImpact.length > 0 ? (<div className={"mb-4"}><span className={"font-semibold text-gray-600 mr-2"}>预期影响：</span>
{(item.expectedImpact.slice(0, 3))?.map((impact, index) => (<Badge className={"mr-2 mb-2"} key={index} variant={"outline"}>{impact.metric}
: 
{impact.value}
{impact.unit}</Badge>))}</div>) : null}
<div className={"flex gap-2 justify-end border-t pt-3"} onClick={(e) => { e.stopPropagation();  }}><Button size={"sm"} onClick={(e) => { handleViewDetail(item.id) }}> 查看详情 </Button>
{item.status === 'new' || item.status === 'reviewing' ? (<Button className={"bg-green-600 hover:bg-green-700"} size={"sm"} variant={"default"} onClick={(e) => { handleApply(item) }}><Check className={"w-4 h-4 mr-1"} />
 采纳 </Button>) : null}
{item.status === 'new' || item.status === 'reviewing' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleReject(item) }}><X className={"w-4 h-4 mr-1"} />
 拒绝 </Button>) : null}</div></div>))}</div>)))}
{recommendations.value?.length === 0 ? (<div className={"text-center py-12 text-gray-500"}> 暂无智能建议 </div>) : (<div className={"space-y-4"}>{(recommendations.value)?.map((item) => (<div className={"border border-gray-200 rounded-lg p-5 bg-white hover:shadow-lg hover:border-green-400 transition-all cursor-pointer -translate-y-0.5 hover:-translate-y-1"} key={item.id} onClick={(e) => { handleViewDetail(item.id) }}><div className={"flex justify-between items-start mb-3"}><div className={"flex items-center gap-2 flex-1"}>{item.priority === 'critical' || item.priority === 'high' ? (<Star className={cn("w-5 h-5", item.priority === 'critical' ? 'text-red-500' : 'text-orange-500')} />) : null}
<span className={"text-base font-bold text-gray-900"}>{item.title}</span></div>
<div className={"flex gap-2 flex-wrap"}><Badge variant={getPriorityVariant(item.priority)}>{priorityOptions.find(p => p.value === item.priority)?.label}</Badge>
<Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
<Badge variant={"outline"}>{getCategoryLabel(item.category)}</Badge></div></div>
<p className={"text-gray-600 text-sm leading-relaxed mb-4"}>{item.description}</p>
<div className={"flex gap-6 flex-wrap mb-3 text-gray-500 text-sm"}><div className={"flex items-center gap-2"}><Clock className={"w-4 h-4"} />
<span >创建时间：
{new Date(item.createdAt).toLocaleDateString()}</span></div>
{item.confidence ? (<div className={"flex items-center gap-2"}><TrendingUp className={"w-4 h-4"} />
<span >置信度：
{(item.confidence * 100).toFixed(1)}
%</span></div>) : null}
{item.assignedToName ? (<div className={"flex items-center gap-2"}><User className={"w-4 h-4"} />
<span >负责人：
{item.assignedToName}</span></div>) : null}</div>
{item.expectedImpact && item.expectedImpact.length > 0 ? (<div className={"mb-4"}><span className={"font-semibold text-gray-600 mr-2"}>预期影响：</span>
{(item.expectedImpact.slice(0, 3))?.map((impact, index) => (<Badge className={"mr-2 mb-2"} key={index} variant={"outline"}>{impact.metric}
: 
{impact.value}
{impact.unit}</Badge>))}</div>) : null}
<div className={"flex gap-2 justify-end border-t pt-3"} onClick={(e) => { e.stopPropagation();  }}><Button size={"sm"} onClick={(e) => { handleViewDetail(item.id) }}> 查看详情 </Button>
{item.status === 'new' || item.status === 'reviewing' ? (<Button className={"bg-green-600 hover:bg-green-700"} size={"sm"} variant={"default"} onClick={(e) => { handleApply(item) }}><Check className={"w-4 h-4 mr-1"} />
 采纳 </Button>) : null}
{item.status === 'new' || item.status === 'reviewing' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleReject(item) }}><X className={"w-4 h-4 mr-1"} />
 拒绝 </Button>) : null}</div></div>))}</div>)}
null
{recommendations.value?.length > 0 ? (<div className={"flex justify-end items-center gap-4 mt-6"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={searchForm.page === 1} onClick={(e) => { handlePageChange(searchForm.page - 1) }}> 上一页 </Button>
<span className={"flex items-center text-sm"}>{searchForm.page}
 / 
{totalPages || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={searchForm.page >= totalPages} onClick={(e) => { handlePageChange(searchForm.page + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={showConfirmDialog.value} onOpenChange={(v) => { showConfirmDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >采纳建议</DialogTitle>
<DialogDescription > 确定要采纳该建议吗？采纳后将状态标记为"已采纳"。 </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showConfirmDialog.value = false }}>取消</Button>
<Button onClick={confirmApply}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showRejectDialog.value} onOpenChange={(v) => { showRejectDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >拒绝建议</DialogTitle>
<DialogDescription > 请输入拒绝原因（可选） </DialogDescription></DialogHeader>
<Input value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target?.value ?? e }} placeholder={"请输入拒绝原因"} />
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showRejectDialog.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmReject}>确定拒绝</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
