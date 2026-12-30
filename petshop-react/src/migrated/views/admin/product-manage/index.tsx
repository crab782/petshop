// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-manage/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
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
import { getProducts, deleteProduct, updateProductStatus, type Product } from '@/api/admin'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ProductManagement'
})

const loading = ref(false)
const productList = ref<Product[]>([])
const searchForm = ref({
  keyword: '',
  merchantId: null as number | null,
  category: '',
  status: ''
})
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})
const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Product | null>(null)
const selectedRows = ref<Product[]>([])

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'secondary' | 'outline' }> = {
  enabled: { label: '已上架', variant: 'success' },
  disabled: { label: '已下架', variant: 'secondary' },
  pending: { label: '待审核', variant: 'warning' }
}

const filteredList = computed(() => {
  let result = productList.value

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      item.description.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }
  if (searchForm.value.merchantId) {
    result = result.filter(item => item.merchantId === searchForm.value.merchantId)
  }
  if (searchForm.value.category) {
    result = result.filter(item => item.category === searchForm.value.category)
  }
  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }
  
  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const loadProducts = async () => {
  loading.value = true
  try {
    const data = await getProducts()
    productList.value = data.map((product: any) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description || '',
      status: product.status,
      merchantId: product.merchantId,
      merchantName: product.merchantName || '',
      rating: product.rating,
      createdAt: product.createdAt
    }))
    pagination.value.total = productList.value.length
  } catch (error) {
    toast.error('加载商品列表失败')
    console.error('Error loading products:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = { keyword: '', merchantId: null, category: '', status: '' }
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: Product, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...filteredList.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: Product) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return filteredList.value.length > 0 && filteredList.value.every(row => isRowSelected(row))
})

const confirmDelete = (row: Product) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    await deleteProduct(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadProducts()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleStatusChange = async (row: Product, status: 'enabled' | 'disabled' | 'pending') => {
  try {
    await updateProductStatus(row.id, { status })
    toast.success('状态更新成功')
    row.status = status
    loadProducts()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

onMounted(() => {
  loadProducts()
})

    return { __jsx: () => (
<div className={"vs-po22l6 product-management p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>商品管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<div className={"relative w-[250px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>商品状态</label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"enabled"}>已上架</SelectItem>
<SelectItem value={"disabled"}>已下架</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>商品列表</CardTitle></CardHeader>
<CardContent >{selectedRows.value?.length > 0 ? (<div className={"mb-4 pb-4 border-b text-sm text-muted-foreground"}> 已选择 
{selectedRows.value?.length}
 项 </div>) : null}
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left w-24"}>商品 ID</th>
<th className={"p-3 text-left"}>商品名称</th>
<th className={"p-3 text-left"}>分类</th>
<th className={"p-3 text-left w-32"}>价格</th>
<th className={"p-3 text-left w-32"}>商家</th>
<th className={"p-3 text-left w-24"}>状态</th>
<th className={"p-3 text-left w-48"}>操作</th></tr></thead>
<tbody >{(filteredList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={isRowSelected(row)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm"}>{row.name}</td>
<td className={"p-3 text-sm"}>{row.category}</td>
<td className={"p-3 text-sm text-red-500 font-medium"}>{formatPrice(row.price)}</td>
<td className={"p-3 text-sm"}>{row.merchantName}</td>
<td className={"p-3"}><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { confirmDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{filteredList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={showDeleteConfirm.value} onOpenChange={(v) => { showDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除商品 "
{pendingDeleteRow.value?.name}
" 吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
