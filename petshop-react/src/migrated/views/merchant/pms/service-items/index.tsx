// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-items/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, watch } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Settings, Settings2, FileText, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import {
  getServiceItems,
  deleteServiceItem,
  batchUpdateServiceItemsStatus,
  batchDeleteServiceItems,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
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
import { Checkbox } from '@/components/ui/checkbox'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-blue-100 text-blue-800',
  medical: 'bg-red-100 text-red-800',
  boarding: 'bg-yellow-100 text-yellow-800',
  training: 'bg-purple-100 text-purple-800',
  transportation: 'bg-cyan-100 text-cyan-800',
  funeral: 'bg-gray-100 text-gray-800',
  other: 'bg-green-100 text-green-800'
}

const serviceItems = ref<PmsServiceItem[]>([])
const loading = ref(false)
const selectedRows = ref<PmsServiceItem[]>([])
const selectAll = ref(false)

const { keyword, debouncedKeyword, filters, setKeyword, setFilter, clearFilters } = createSearch(300)

const minPrice = ref<number | undefined>(undefined)
const maxPrice = ref<number | undefined>(undefined)

const serviceTypeFilter = ref<string>('all')

const { page, pageSize, total, setTotal, setPage, setPageSize } = createPagination(1, 10)

const filteredServiceItems = computed(() => {
  let result = [...serviceItems.value]

  if (debouncedKeyword.value) {
    const searchLower = debouncedKeyword.value.toLowerCase()
    result = result.filter(s =>
      s.name.toLowerCase().includes(searchLower) ||
      (s.description && s.description.toLowerCase().includes(searchLower)) ||
      (s.code && s.code.toLowerCase().includes(searchLower))
    )
  }

  if (minPrice.value !== undefined) {
    result = result.filter(s => s.price >= minPrice.value!)
  }
  if (maxPrice.value !== undefined) {
    result = result.filter(s => s.price <= maxPrice.value!)
  }

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(s => s.status.toString() === filters.value.status)
  }

  if (serviceTypeFilter.value && serviceTypeFilter.value !== 'all') {
    result = result.filter(s => s.type === serviceTypeFilter.value)
  }

  return result
})

const paginatedServiceItems = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredServiceItems.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

watch(filteredServiceItems, (newVal) => {
  setTotal(newVal.length)
})

const fetchServiceItems = async () => {
  loading.value = true
  try {
    const res = await getServiceItems()
    serviceItems.value = res || []
    setTotal(serviceItems.value.length)
  } catch (error) {
    toast.error('获取服务项目列表失败')
    console.error('获取服务项目列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  router.push('/merchant/pms/service-items/edit')
}

const handleEdit = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-items/edit?id=${row.id}`)
}

const handleDelete = async (row: PmsServiceItem) => {
  if (!confirm(`确定要删除服务项目"${row.name}"吗？`)) return
  
  try {
    await deleteServiceItem(row.id)
    toast.success('删除成功')
    fetchServiceItems()
  } catch (error: any) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

const handleStatusChange = async (row: PmsServiceItem) => {
  try {
    await batchUpdateServiceItemsStatus([row.id], row.status)
    toast.success(`${row.status === 1 ? '启用' : '禁用'}成功`)
  } catch (error) {
    toast.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败:', error)
  }
}

const handleSelectAll = (checked: boolean) => {
  selectAll.value = checked
  if (checked) {
    selectedRows.value = [...paginatedServiceItems.value]
  } else {
    selectedRows.value = []
  }
}

const handleSelectRow = (row: PmsServiceItem, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const isRowSelected = (row: PmsServiceItem) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchUpdateServiceItemsStatus(ids, 1)
    toast.success('批量启用成功')
    fetchServiceItems()
  } catch (error) {
    toast.error('批量启用失败')
    console.error('批量启用失败:', error)
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  try {
    const ids = selectedRows.value.map(row => row.id)
    await batchUpdateServiceItemsStatus(ids, 0)
    toast.success('批量禁用成功')
    fetchServiceItems()
  } catch (error) {
    toast.error('批量禁用失败')
    console.error('批量禁用失败:', error)
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择服务项目')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedRows.value.length} 个服务项目吗？`)) return
  
  try {
    await batchDeleteServiceItems(selectedRows.value.map(row => row.id))
    toast.success('批量删除成功')
    selectedRows.value = []
    fetchServiceItems()
  } catch (error: any) {
    toast.error('批量删除失败')
    console.error('批量删除失败:', error)
  }
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  setKeyword('')
  minPrice.value = undefined
  maxPrice.value = undefined
  clearFilters()
  setPage(1)
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDuration = (duration: number | undefined) => {
  if (!duration) return '-'
  if (duration >= 60) {
    const hours = Math.floor(duration / 60)
    const minutes = duration % 60
    return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`
  }
  return `${duration}分钟`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const getServiceTypeLabel = (type: string | undefined) => {
  if (!type) return '其他服务'
  const found = serviceTypes.find(s => s.value === type)
  return found ? found.label : '其他服务'
}

const handleManageProcess = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-process?serviceItemId=${row.id}`)
}

const handleManageStandard = (row: PmsServiceItem) => {
  router.push(`/merchant/pms/service-standard?serviceItemId=${row.id}`)
}

onMounted(() => {
  fetchServiceItems()
})

    return { __jsx: () => (
<div className={"vs-cvugcr pms-service-items"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>PMS 服务项目管理</h2>
<Button className={"bg-primary"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加服务项目 </Button></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>服务名称</label>
<Input className={"w-[200px]"} placeholder={"请输入服务名称、编码或描述"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>价格区间</label>
<div className={"flex items-center gap-2"}><Input className={"w-[120px]"} type={"number"} placeholder={"最低价"} />
<span className={"text-gray-500"}>-</span>
<Input className={"w-[120px]"} type={"number"} placeholder={"最高价"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>服务类型</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
{(serviceTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select modelValue={filters.value?.status || 'all'} onValueChange={(v) => { (v: string) => setFilter.value('status', v) }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"1"}>启用</SelectItem>
<SelectItem value={"0"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<div className={"flex gap-3 mb-4 items-center"}><Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchEnable}> 批量启用 </Button>
<Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDisable}> 批量禁用 </Button>
<Button variant={"destructive"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDelete}> 批量删除 </Button>
<span className={"text-sm text-gray-500 ml-4"}> 已选择 
{selectedRows.value?.length}
 项 </span></div>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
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
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
