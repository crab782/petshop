// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/reports/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Download,
  Star,
  Calendar,
  RefreshCw,
  FileText,
} from '@/migration/compat/icons'
import type { Report } from '@/api/bi/reports'
import {
  getReports,
  deleteReport,
  toggleReportStatus,
  generateReport,
} from '@/api/bi/reports'
import { useBiReportsStore } from '@/stores/bi/reports'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
const getBiReportsStore: any = undefined


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ReportWithFavorite extends Report {
  isFavorite?: boolean
}







const router = useRouter()
const reportsStore = getBiReportsStore()

const reportList = ref<ReportWithFavorite[]>([])
const loading = ref(false)
const total = ref(0)
const searchForm = reactive({
  keyword: '',
  category: '',
  status: '',
  type: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
})

const categoryOptions = [
  { label: '营收报表', value: 'revenue' },
  { label: '订单报表', value: 'order' },
  { label: '用户报表', value: 'user' },
  { label: '商家报表', value: 'merchant' },
  { label: '商品报表', value: 'product' },
  { label: '服务报表', value: 'service' },
  { label: '综合报表', value: 'comprehensive' },
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' },
]

const typeOptions = [
  { label: '日报', value: 'daily' },
  { label: '周报', value: 'weekly' },
  { label: '月报', value: 'monthly' },
  { label: '季报', value: 'quarterly' },
  { label: '年报', value: 'yearly' },
  { label: '自定义', value: 'custom' },
]

const fetchReports = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
    }
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.category) params.category = searchForm.category
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.type) params.type = searchForm.type
    if (searchForm.startDate) params.startDate = searchForm.startDate
    if (searchForm.endDate) params.endDate = searchForm.endDate

    const res = await getReports(params)
    reportList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    toast.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchReports()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  searchForm.type = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchReports()
}

const handleView = (row: Report) => {
  router.push(`/admin/bi/reports/view?id=${row.id}`)
}

const handleEdit = (row: Report) => {
  router.push(`/admin/bi/reports/create?id=${row.id}`)
}

const handleCreate = () => {
  router.push('/admin/bi/reports/create')
}

const handleDelete = async (row: Report) => {
  if (!confirm('确定要删除该报表吗？')) return
  
  try {
    await deleteReport(row.id)
    toast.success('删除成功')
    fetchReports()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: Report) => {
  const newStatus = row.status === 'published' ? 'draft' : 'published'
  const statusText = newStatus === 'published' ? '发布' : '下架'
  
  if (!confirm(`确定要${statusText}该报表吗？`)) return
  
  try {
    await toggleReportStatus(row.id, newStatus)
    toast.success(`${statusText}成功`)
    fetchReports()
  } catch (error) {
    toast.error(`${statusText}失败`)
  }
}

const handleGenerate = async (row: Report) => {
  try {
    await generateReport(row.id, {
      format: 'pdf',
      includeCharts: true,
      includeRawData: true,
    })
    toast.success('报表生成任务已提交')
    fetchReports()
  } catch (error: any) {
    toast.error(error.response?.data?.message || '生成失败')
  }
}

const handleFavorite = async (row: ReportWithFavorite) => {
  try {
    const wasFavorite = row.isFavorite
    await reportsStore.toggleFavorite(row.id)
    row.isFavorite = !wasFavorite
    toast.success(row.isFavorite ? '已收藏' : '已取消收藏')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleScheduled = (row: Report) => {
  router.push(`/admin/bi/reports/scheduled?reportId=${row.id}`)
}

const formatPeriod = (type: string) => {
  const map: Record<string, string> = {
    daily: '日报',
    weekly: '周报',
    monthly: '月报',
    quarterly: '季报',
    yearly: '年报',
    custom: '自定义',
  }
  return map[type] || type
}

const formatCategory = (category: string) => {
  const map: Record<string, string> = {
    revenue: '营收',
    order: '订单',
    user: '用户',
    merchant: '商家',
    product: '商品',
    service: '服务',
    comprehensive: '综合',
  }
  return map[category] || category
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    published: 'bg-green-100 text-green-700',
    archived: 'bg-yellow-100 text-yellow-700',
  }
  return classes[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档',
  }
  return map[status] || status
}

onMounted(() => {
  fetchReports()
})

    return { __jsx: () => (
<div className={"vs-nifzc6 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-900"}>报表中心</h2>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 创建报表 </Button></div>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>关键字</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"w-48 pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"报表名称/描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类别</label>
<Select value={searchForm.category} onValueChange={(v) => { searchForm.category = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>报表类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>开始日期</label>
<Input className={"w-36"} type={"date"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} /></div>
<span className={"text-gray-500 pb-2"}>至</span>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>结束日期</label>
<Input className={"w-36"} type={"date"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} /></div></div>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >报表列表</CardTitle>
<span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-16"}>ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>报表名称</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-20"}>类别</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-20"}>周期</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>描述</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>最后生成时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-72"}>操作</th></tr></thead>
<tbody >{(reportList.value)?.map((row, index) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={index}><td className={"py-3 px-4 text-sm text-gray-900"}>{row.id}</td>
<td className={"py-3 px-4 text-sm text-gray-900 truncate max-w-[180px]"}>{row.name}</td>
<td className={"py-3 px-4 text-center"}><Badge variant={"outline"}>{formatCategory(row.category)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-900 text-center"}>{formatPeriod(row.type)}</td>
<td className={"py-3 px-4 text-center"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getStatusBadgeClass(row.status))}>{getStatusText(row.status)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-500 truncate max-w-[200px]"}>{row.description}</td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.lastGeneratedAt}</td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4 mr-1"} />
 查看 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Pencil className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }} className={cn("", row.status === 'published' ? 'text-yellow-600' : 'text-green-600')}>{row.status === 'published' ? '下架' : '发布'}</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleGenerate(row) }}><FileText className={"w-4 h-4 mr-1"} />
 生成 </Button>
<Button className={"text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleScheduled(row) }}><Calendar className={"w-4 h-4 mr-1"} />
 定时 </Button>
<Button className={"text-yellow-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleFavorite(row) }}><Star className={cn("w-4 h-4", row.isFavorite ? 'fill-yellow-500 text-yellow-500' : '')} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4"} /></Button></div></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条</span>
<div className={"flex gap-2 items-center"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { fetchReports }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchReports() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= total.value} onClick={(e) => { pagination.page++; fetchReports() }}>下一页</Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
