// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/customers/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Eye, Users, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import {
  getCustomers, deleteCustomer, type Customer, type CustomerListParams,
  getCustomerStats, type CustomerStats, addCustomerTag, removeCustomerTag
} from '@/api/crm'
import { createAsync } from '@/migration/compat/useAsync'
import { createPagination } from '@/migration/compat/hooks'
import { createSearch } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { computed } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const customers = ref<Customer[]>([])
const selectedRows = ref<Customer[]>([])
const customerStats = ref<CustomerStats | null>(null)
const tagDialogVisible = ref(false)
const selectedCustomer = ref<Customer | null>(null)
const availableTags = ref([
  { id: 1, name: 'VIP 客户', color: 'bg-yellow-500' },
  { id: 2, name: '普通客户', color: 'bg-blue-500' },
  { id: 3, name: '新客户', color: 'bg-green-500' },
  { id: 4, name: '沉睡客户', color: 'bg-gray-500' },
  { id: 5, name: '投诉客户', color: 'bg-red-500' }
])

const { loading, error, execute } = createAsync(getCustomers)
const pagination = createPagination(1, 10)
const search = createSearch(300)

const queryParams = ref<CustomerListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  tagId: undefined,
  source: undefined,
  gender: undefined,
  minConsumption: undefined,
  maxConsumption: undefined,
  startDate: undefined,
  endDate: undefined,
  status: undefined
})

const totalPages = computed(() => Math.ceil(pagination.total.value / pagination.pageSize.value))

const loadCustomerStats = async () => {
  try {
    const stats = await getCustomerStats()
    customerStats.value = stats
  } catch (err: any) {
    console.error('获取客户统计失败:', err)
  }
}

const fetchCustomers = async () => {
  const params: CustomerListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    levelId: queryParams.value.levelId,
    tagId: queryParams.value.tagId,
    source: queryParams.value.source,
    gender: queryParams.value.gender,
    minConsumption: queryParams.value.minConsumption,
    maxConsumption: queryParams.value.maxConsumption,
    startDate: queryParams.value.startDate,
    endDate: queryParams.value.endDate,
    status: queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    customers.value = result.data || []
    pagination.setTotal(result.total || 0)
  }

  if (error.value) {
    toast.error('获取客户列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchCustomers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    tagId: undefined,
    source: undefined,
    gender: undefined,
    minConsumption: undefined,
    maxConsumption: undefined,
    startDate: undefined,
    endDate: undefined,
    status: undefined
  }
  pagination.reset()
  fetchCustomers()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchCustomers()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchCustomers()
}

const handleSelectionChange = (row: Customer, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleDelete = async (row: Customer) => {
  if (!confirm(`确定要删除客户「${row.name}」吗？`)) return

  try {
    await deleteCustomer(row.id)
    toast.success('删除成功')

    if (customers.value.length === 1 && pagination.page.value > 1) {
      pagination.prevPage()
    }
    fetchCustomers()
    loadCustomerStats()
  } catch (err: any) {
    toast.error(err.message || '删除失败')
  }
}

const handleView = (row: Customer) => {
  router.push(`/merchant/crm/customers/detail?id=${row.id}`)
}

const handleEdit = (row: Customer) => {
  router.push(`/merchant/crm/customers/edit?id=${row.id}`)
}

const handleAdd = () => {
  router.push('/merchant/crm/customers/edit')
}

const handleAddTag = async (customerId: number, tagId: number) => {
  try {
    await addCustomerTag(customerId, tagId)
    toast.success('添加标签成功')
    fetchCustomers()
  } catch (err: any) {
    toast.error(err.message || '添加标签失败')
  }
}

const handleRemoveTag = async (customerId: number, tagId: number) => {
  try {
    await removeCustomerTag(customerId, tagId)
    toast.success('删除标签成功')
    fetchCustomers()
  } catch (err: any) {
    toast.error(err.message || '删除标签失败')
  }
}

const formatCurrency = (value: number) => {
  if (value === undefined || value === null) return '-'
  return `¥${value.toFixed(2)}`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getGenderLabel = (gender: string | undefined) => {
  if (!gender) return '未知'
  return gender === 'male' ? '男' : '女'
}

const getLevelTagClass = (level: string | undefined): string => {
  if (!level) return 'bg-gray-100 text-gray-800'
  const levelMap: Record<string, string> = {
    'VIP': 'bg-red-100 text-red-800',
    '黄金': 'bg-yellow-100 text-yellow-800',
    '白银': 'bg-green-100 text-green-800',
    '普通': 'bg-gray-100 text-gray-800'
  }
  return levelMap[level] || 'bg-gray-100 text-gray-800'
}

const getTagColorClass = (color: string): string => {
  const colorMap: Record<string, string> = {
    '#E6A23C': 'bg-yellow-500',
    '#409EFF': 'bg-blue-500',
    '#67C23A': 'bg-green-500',
    '#909399': 'bg-gray-500',
    '#F56C6C': 'bg-red-500'
  }
  return colorMap[color] || 'bg-gray-500'
}

watch(
  () => search.debouncedKeyword.value,
  (newKeyword) => {
    queryParams.value.keyword = newKeyword
    pagination.firstPage()
    fetchCustomers()
  }
)

onMounted(async () => {
  await loadCustomerStats()
  fetchCustomers()
})

    return { __jsx: () => (
<div className={"vs-czihz4 crm-customers p-6"}><div className={"grid grid-cols-4 gap-5 mb-6"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center"}><Users className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{customerStats.value?.totalCustomers || 0}</div>
<div className={"text-sm text-gray-500"}>总客户数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center"}><Plus className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{customerStats.value?.newCustomersThisMonth || 0}</div>
<div className={"text-sm text-gray-500"}>本月新增</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center"}><Eye className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{customerStats.value?.activeCustomers || 0}</div>
<div className={"text-sm text-gray-500"}>活跃客户</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-red-500 flex items-center justify-center"}><Users className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{customerStats.value?.highValueCustomers || 0}</div>
<div className={"text-sm text-gray-500"}>高价值客户</div></div></div></CardContent></Card></div>
<div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>客户管理</h2>
<Button className={"bg-primary"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加客户 </Button></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-[180px]"} placeholder={"客户姓名/电话"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>客户等级</label>
<Select ><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"1"}>VIP</SelectItem>
<SelectItem value={"2"}>黄金</SelectItem>
<SelectItem value={"3"}>白银</SelectItem>
<SelectItem value={"4"}>普通</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>性别</label>
<Select ><SelectTrigger className={"w-[100px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"male"}>男</SelectItem>
<SelectItem value={"female"}>女</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{pagination.total.value}
 条</span>
<span >每页</span>
<Select modelValue={pagination.pageSize.value?.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page.value === 1} onClick={(e) => { handlePageChange(pagination.page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{pagination.page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page.value === totalPages.value} onClick={(e) => { handlePageChange(pagination.page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >选择标签</DialogTitle></DialogHeader>
<div className={"flex flex-wrap gap-2 py-4"}>{(availableTags.value)?.map((tag) => (<Badge key={tag.id} onClick={(e) => { selectedCustomer.value && handleAddTag(selectedCustomer.value?.id, tag.id) }} className={cn("", [tag.color, 'text-white border-0 cursor-pointer hover:opacity-80'])}>{tag.name}</Badge>))}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { tagDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
