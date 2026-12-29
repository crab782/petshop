// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-products/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ImageOff } from '@/migration/compat/icons'
import { getMerchantProductsPaged, deleteProduct, updateProductStatus, batchUpdateProductStatus, batchDeleteProducts, type Product, type ProductQuery, getCategories } from '@/api/merchant'
import { createAsync } from '@/migration/compat/useAsync'
import { createPagination } from '@/migration/compat/hooks'
import { createSearch } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const STORAGE_WARNING_THRESHOLD = 10

const products = ref<Product[]>([])
const selectedRows = ref<number[]>([])
const categoryOptions = ref<any[]>([])

const { loading, error, execute } = createAsync(getMerchantProductsPaged)
const pagination = createPagination(1, 10)
const search = createSearch(300)

const queryParams = ref<ProductQuery>({
  page: 1,
  pageSize: 10,
  name: '',
  categoryId: undefined,
  petTypeId: undefined,
  tradeMode: 'all',
  isNearExpiry: undefined,
  prescriptionRequired: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  stockStatus: 'all',
  status: 'all',
  type: 'all'
})

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const imagePreviewVisible = ref(false)
const previewImageUrl = ref('')

const tradeModeOptions = [
  { label: '全部', value: 'all' },
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' }
]

const loadCategories = async () => {
  const res = await getCategories()
  categoryOptions.value = res || []
}

const fetchProducts = async () => {
  const params = {
    page: pagination.page.value - 1,
    size: pagination.pageSize.value,
    name: queryParams.value.name || undefined,
    categoryId: queryParams.value.categoryId,
    petTypeId: queryParams.value.petTypeId,
    tradeMode: queryParams.value.tradeMode === 'all' ? undefined : queryParams.value.tradeMode,
    isNearExpiry: queryParams.value.isNearExpiry,
    prescriptionRequired: queryParams.value.prescriptionRequired,
    status: queryParams.value.status === 'all' ? undefined : queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    products.value = result.content || []
    pagination.setTotal(result.totalElements || 0)
  }

  if (error.value) {
    toast.error('获取商品列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchProducts()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    name: '',
    categoryId: undefined,
    petTypeId: undefined,
    tradeMode: 'all',
    isNearExpiry: undefined,
    prescriptionRequired: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    stockStatus: 'all',
    status: 'all',
    type: 'all'
  }
  pagination.reset()
  fetchProducts()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchProducts()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchProducts()
}

const isRowSelected = (id: number) => selectedRows.value.includes(id)

const toggleRowSelection = (id: number) => {
  const index = selectedRows.value.indexOf(id)
  if (index === -1) {
    selectedRows.value.push(id)
  } else {
    selectedRows.value.splice(index, 1)
  }
}

const toggleSelectAll = () => {
  if (selectedRows.value.length === products.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = products.value.map(p => p.id)
  }
}

const showConfirmDialog = (config: typeof confirmDialogConfig.value) => {
  confirmDialogConfig.value = config
  confirmDialogVisible.value = true
}

const handleConfirmConfirm = async () => {
  if (confirmDialogConfig.value) {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
    confirmDialogConfig.value = null
  }
}

const handleDelete = async (row: Product) => {
  showConfirmDialog({
    title: '删除确认',
    message: `确定要删除商品「${row.name}」吗？`,
    type: 'warning',
    onConfirm: async () => {
      await deleteProduct(row.id)
      toast.success('删除成功')

      if (products.value.length === 1 && pagination.page.value > 1) {
        pagination.prevPage()
      }
      fetchProducts()
    }
  })
}

const handleStatusChange = async (row: Product) => {
  const newStatus = row.status
  const oldStatus = newStatus === 'enabled' ? 'disabled' : 'enabled'

  try {
    await updateProductStatus(row.id, newStatus)
    toast.success(`${newStatus === 'enabled' ? '启用' : '禁用'}成功`)
  } catch (err: any) {
    toast.error(err.message || '状态更新失败')
    row.status = oldStatus
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量启用确认',
    message: `确定要启用选中的 ${selectedRows.value.length} 个商品吗？`,
    type: 'info',
    onConfirm: async () => {
      await batchUpdateProductStatus(selectedRows.value, 'enabled')
      toast.success('批量启用成功')
      fetchProducts()
    }
  })
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量禁用确认',
    message: `确定要禁用选中的 ${selectedRows.value.length} 个商品吗？`,
    type: 'warning',
    onConfirm: async () => {
      await batchUpdateProductStatus(selectedRows.value, 'disabled')
      toast.success('批量禁用成功')
      fetchProducts()
    }
  })
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择商品')
    return
  }

  showConfirmDialog({
    title: '批量删除确认',
    message: `确定要删除选中的 ${selectedRows.value.length} 个商品吗？此操作不可恢复。`,
    type: 'error',
    onConfirm: async () => {
      await batchDeleteProducts(selectedRows.value)
      toast.success('批量删除成功')

      if (products.value.length === selectedRows.value.length && pagination.page.value > 1) {
        pagination.prevPage()
      }
      fetchProducts()
    }
  })
}

const handleEdit = (row: Product) => {
  router.push({ path: '/merchant/product-edit', query: { id: row.id } })
}

const handleAdd = () => {
  router.push('/merchant/product-edit')
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const getStockStatus = (stock: number) => {
  if (stock <= 0) return { variant: 'destructive' as const, text: '缺货' }
  if (stock <= STORAGE_WARNING_THRESHOLD) return { variant: 'warning' as const, text: '库存不足' }
  return { variant: 'default' as const, text: '有货' }
}

const getStockClass = (stock: number) => {
  if (stock <= 0) return 'bg-red-100 text-red-800 hover:bg-red-100'
  if (stock <= STORAGE_WARNING_THRESHOLD) return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
  return 'bg-green-100 text-green-800 hover:bg-green-100'
}

const getProductTypeLabel = (type: string | undefined) => {
  if (!type) return '宠物周边'
  return type === 'live_pet' ? '活体宠物' : '宠物周边'
}

const getProductTypeClass = (type: string | undefined) => {
  if (!type) return 'bg-gray-100 text-gray-800'
  return type === 'live_pet' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
}

const getTradeModeLabel = (tradeMode: string | undefined) => {
  if (!tradeMode) return '零售'
  const modeMap: Record<string, string> = {
    retail: '零售',
    wholesale: '批发',
    auction: '拍卖',
    crowdfunding: '众筹'
  }
  return modeMap[tradeMode] || '零售'
}

const getSpecialAttributeTags = (row: Product) => {
  const tags: Array<{ class: string; text: string }> = []
  
  if (row.isNearExpiry) {
    tags.push({ class: 'bg-yellow-100 text-yellow-800', text: '临期' })
  }
  if (row.prescriptionRequired) {
    tags.push({ class: 'bg-red-100 text-red-800', text: '处方' })
  }
  if (row.secondHandCondition) {
    tags.push({ class: 'bg-blue-100 text-blue-800', text: '二手' })
  }
  
  return tags
}

const showImagePreview = (url: string) => {
  previewImageUrl.value = url
  imagePreviewVisible.value = true
}

const totalPages = computed(() => Math.ceil(pagination.total.value / pagination.pageSize.value))

watch(
  () => search.debouncedKeyword.value,
  (newKeyword) => {
    queryParams.value.name = newKeyword
    pagination.firstPage()
    fetchProducts()
  }
)

onMounted(async () => {
  await loadCategories()
  fetchProducts()
})

    return { __jsx: () => (
<div className={"vs-nlqs6d merchant-products"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-800"}>商品管理</h2>
<div className={"flex gap-2"}><Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加商品 </Button></div></div>
<div className={"bg-gray-50 p-5 rounded-lg mb-4"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4"}><div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>商品名称</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-9"} placeholder={"请输入商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>商品分类</Label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger ><SelectValue placeholder={"请选择分类"} /></SelectTrigger>
<SelectContent ><SelectItem value={undefined}>全部</SelectItem>
{(categoryOptions.value)?.map((cat) => (<SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>商品类型</Label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"live_pet"}>活体宠物</SelectItem>
<SelectItem value={"pet_supplies"}>宠物周边</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>交易模式</Label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger ><SelectValue placeholder={"请选择模式"} /></SelectTrigger>
<SelectContent >{(tradeModeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>状态</Label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>特殊属性</Label>
<div className={"flex gap-2"}><label className={"flex items-center gap-1.5 cursor-pointer"}><Checkbox checked={queryParams.value?.isNearExpiry === true} onCheckedChange={(e) => { queryParams.value.isNearExpiry = e ? true : undefined }} />
<span className={"text-sm"}>临期</span></label>
<label className={"flex items-center gap-1.5 cursor-pointer"}><Checkbox checked={queryParams.value?.prescriptionRequired === true} onCheckedChange={(e) => { queryParams.value.prescriptionRequired = e ? true : undefined }} />
<span className={"text-sm"}>处方</span></label></div></div>
<div className={"space-y-2"}><Label className={"text-sm text-gray-600"}>价格区间</Label>
<div className={"flex items-center gap-2"}><Input className={"w-24"} type={"number"} placeholder={"最低价"} min={0} step={0.01} />
<span className={"text-gray-500"}>-</span>
<Input className={"w-24"} type={"number"} placeholder={"最高价"} min={0} step={0.01} /></div></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div></div>
<div className={"flex gap-2 mb-4"}><Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchEnable}> 批量启用 </Button>
<Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDisable}> 批量禁用 </Button>
<Button variant={"destructive"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDelete}> 批量删除 </Button>
<span className={"ml-4 text-sm text-gray-500 self-center"}> 已选择 
{selectedRows.value?.length}
 项 </span></div>
<Card ><CardContent className={"p-0"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
null
<div className={"flex items-center justify-between p-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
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
<Dialog ><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogConfig.value?.title}</DialogTitle>
<DialogDescription >{confirmDialogConfig.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmConfirm}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >图片预览</DialogTitle></DialogHeader>
<div className={"flex justify-center"}><img className={"max-w-full max-h-[60vh] object-contain"} src={previewImageUrl.value} alt={"Preview"} /></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
