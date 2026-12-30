// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/reputation/incentives.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getIncentives,
  createIncentive,
  updateIncentive,
  deleteIncentive
} from '@/api/admin/crm'
import type { Incentive, IncentiveListParams, IncentiveParams } from '@/api/admin/crm'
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


export const Incentives = IncentivesPage
export default function IncentivesPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const incentiveList = ref<Incentive[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentIncentive = ref<Incentive | null>(null)
const incentiveForm = reactive<IncentiveParams>({
  name: '',
  type: 'points',
  value: 0,
  condition: {
    minRating: 5,
    minOrders: 0
  },
  description: '',
  status: 'active'
})

const typeOptions = [
  { label: '积分奖励', value: 'points' },
  { label: '优惠券奖励', value: 'coupon' },
  { label: '现金奖励', value: 'cash' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadIncentives()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadIncentives()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadIncentives()
}

const loadIncentives = async () => {
  loading.value = true
  try {
    const params: IncentiveListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getIncentives(params)
    incentiveList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载激励规则列表失败')
    console.error('Error loading incentives:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentIncentive.value = null
  incentiveForm.name = ''
  incentiveForm.type = 'points'
  incentiveForm.value = 0
  incentiveForm.condition = { minRating: 5, minOrders: 0 }
  incentiveForm.description = ''
  incentiveForm.status = 'active'
  dialogVisible.value = true
}

const handleOpenEdit = (incentive: Incentive) => {
  isEdit.value = true
  currentIncentive.value = incentive
  incentiveForm.name = incentive.name
  incentiveForm.type = incentive.type
  incentiveForm.value = incentive.value
  incentiveForm.condition = incentive.condition || { minRating: 5, minOrders: 0 }
  incentiveForm.description = incentive.description || ''
  incentiveForm.status = incentive.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!incentiveForm.name.trim()) {
    toast.warning('请输入规则名称')
    return
  }
  
  try {
    if (isEdit.value && currentIncentive.value) {
      await updateIncentive(currentIncentive.value.id, incentiveForm)
      toast.success('更新成功')
    } else {
      await createIncentive(incentiveForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadIncentives()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving incentive:', error)
  }
}

const handleDelete = async (incentive: Incentive) => {
  if (!confirm(`确定要删除规则「${incentive.name}」吗？`)) return
  
  try {
    await deleteIncentive(incentive.id)
    toast.success('删除成功')
    await loadIncentives()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting incentive:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    points: { variant: 'default', label: '积分' },
    coupon: { variant: 'secondary', label: '优惠券' },
    cash: { variant: 'destructive', label: '现金' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '启用' },
    inactive: { variant: 'secondary', label: '禁用' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadIncentives()
})

    return { __jsx: () => (
<div className={"vs-u0opr1 incentive-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>激励管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>激励规则列表</CardTitle>
<Button onClick={handleOpenCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建规则 </Button></div></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>规则名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>奖励值</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>触发条件</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>已发放</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((incentiveList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null))}
{incentiveList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}
{(incentiveList.value)?.map((incentive) => (<tr className={"hover:bg-muted/50"} key={incentive.id}><td className={"px-4 py-3 text-sm"}>{incentive.id}</td>
<td className={"px-4 py-3 text-sm"}>{incentive.name}</td>
<td className={"px-4 py-3"}><Badge variant={getTypeBadge(incentive.type).variant}>{getTypeBadge(incentive.type).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{incentive.type === 'points' ? `${incentive.value}积分` : 
                     incentive.type === 'cash' ? `¥${incentive.value}` : `${incentive.value}张`}</td>
<td className={"px-4 py-3 text-sm"}>{incentive.condition?.minRating || 5}
星评价 
{incentive.condition?.minOrders ? (<span >，
{incentive.condition.minOrders}
单以上</span>) : null}</td>
<td className={"px-4 py-3 text-sm"}>{incentive.grantedCount || 0}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(incentive.status).variant}>{getStatusBadge(incentive.status).label}</Badge></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenEdit(incentive) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(incentive) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑规则' : '新建规则'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >规则名称</Label>
<Input value={incentiveForm.name ?? ''} onChange={(e) => { incentiveForm.name = e.target?.value ?? e }} placeholder={"请输入规则名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >奖励类型</Label>
<Select value={incentiveForm.type} onValueChange={(v) => { incentiveForm.type = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >奖励值</Label>
<Input value={incentiveForm.value ?? ''} onChange={(e) => { incentiveForm.value = e.target?.value ?? e }} type={"number"} placeholder={"奖励值"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >最低评分</Label>
<Input value={incentiveForm.condition.minRating ?? ''} onChange={(e) => { incentiveForm.condition.minRating = e.target?.value ?? e }} type={"number"} min={"1"} max={"5"} placeholder={"最低评分"} /></div>
<div className={"space-y-2"}><Label >最低订单数</Label>
<Input value={incentiveForm.condition.minOrders ?? ''} onChange={(e) => { incentiveForm.condition.minOrders = e.target?.value ?? e }} type={"number"} placeholder={"最低订单数"} /></div></div>
<div className={"space-y-2"}><Label >描述</Label>
<textarea className={"w-full min-h-[80px] p-2 border rounded-md"} value={incentiveForm.description ?? ''} onChange={(e) => { incentiveForm.description = e.target.value }} placeholder={"请输入规则描述"} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={incentiveForm.status} onValueChange={(v) => { incentiveForm.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
