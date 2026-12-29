// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/product-list.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed, watch } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Edit, Download, Upload } from '@/migration/compat/icons'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'

export const ProductList = ProductListPage
export default function ProductListPage() {
  const __vm = useCompatSetup(() => {
interface InventoryProduct {
  id: number
  name: string
  category: string
  currentStock: number
  lockedStock: number
  availableStock: number
  warehouse: string
  stockStatus: 'sufficient' | 'low' | 'out_of_stock'
  unit: string
  price: number
}

const products = ref<InventoryProduct[]>([])
const selectedRows = ref<InventoryProduct[]>([])
const editDialogVisible = ref(false)
const editingProduct = ref<InventoryProduct | null>(null)
const editForm = ref({
  stock: 0
})

const queryParams = ref({
  name: '',
  categoryId: 'all',
  warehouseId: 'all',
  stockStatus: 'all'
})

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalElements = ref(50)

const fetchProducts = async () => {
  loading.value = true
  try {
    products.value = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `商品名称${i + 1}`,
      category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
      currentStock: Math.floor(Math.random() * 100),
      lockedStock: Math.floor(Math.random() * 10),
      availableStock: Math.floor(Math.random() * 90),
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      stockStatus: ['sufficient', 'low', 'out_of_stock'][Math.floor(Math.random() * 3)] as any,
      unit: '件',
      price: Math.floor(Math.random() * 500) + 10
    }))
    totalElements.value = 50
  } catch (error) {
    toast.error('获取商品库存列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchProducts()
}

const handleReset = () => {
  queryParams.value = {
    name: '',
    categoryId: 'all',
    warehouseId: 'all',
    stockStatus: 'all'
  }
  currentPage.value = 1
  fetchProducts()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchProducts()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchProducts()
}

const handleSelectionChange = (row: InventoryProduct, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleEdit = (row: InventoryProduct) => {
  editingProduct.value = row
  editForm.value.stock = row.availableStock
  editDialogVisible.value = true
}

const handleSaveEdit = async () => {
  if (editingProduct.value) {
    editingProduct.value.availableStock = editForm.value.stock
    toast.success('库存修改成功')
    editDialogVisible.value = false
  }
}

const handleExport = () => {
  toast.success('导出成功')
}

const handleImport = () => {
  toast.info('导入功能开发中')
}

const getStockStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    sufficient: '库存充足',
    low: '库存紧张',
    out_of_stock: '缺货'
  }
  return map[status] || '-'
}

const getStockStatusVariant = (status: string): 'success' | 'warning' | 'destructive' => {
  const map: Record<string, 'success' | 'warning' | 'destructive'> = {
    sufficient: 'success',
    low: 'warning',
    out_of_stock: 'destructive'
  }
  return map[status] || 'warning'
}

const totalPages = computed(() => Math.ceil(totalElements.value / pageSize.value))
const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

onMounted(() => {
  fetchProducts()
})

    return { __jsx: () => (
<div className={"vs-ose0fm p-6"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >商品库存列表</CardTitle>
<div className={"flex items-center gap-2"}><Button variant={"outline"} onClick={handleImport}><Upload className={"w-4 h-4 mr-2"} />
 导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-4 p-4 bg-gray-50 rounded-lg"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>商品名称</label>
<Input className={"w-[200px]"} placeholder={"请输入商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>商品分类</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"main_food"}>主粮</SelectItem>
<SelectItem value={"snack"}>零食</SelectItem>
<SelectItem value={"supplies"}>用品</SelectItem>
<SelectItem value={"medicine"}>药品</SelectItem>
<SelectItem value={"toy"}>玩具</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>仓库</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"main"}>主仓库</SelectItem>
<SelectItem value={"sub_a"}>分仓库 A</SelectItem>
<SelectItem value={"sub_b"}>分仓库 B</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>库存状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"sufficient"}>库存充足</SelectItem>
<SelectItem value={"low"}>库存紧张</SelectItem>
<SelectItem value={"out_of_stock"}>缺货</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"}><Checkbox  /></TableHead>
<TableHead className={"min-w-[180px]"}>商品名称</TableHead>
<TableHead className={"w-[120px]"}>分类</TableHead>
<TableHead className={"w-[120px]"}>仓库</TableHead>
<TableHead className={"w-[280px]"}>库存数量</TableHead>
<TableHead className={"w-[120px]"}>库存状态</TableHead>
<TableHead className={"w-[120px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(products.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.name}</TableCell>
<TableCell >{row.category}</TableCell>
<TableCell >{row.warehouse}</TableCell>
<TableCell ><div className={"space-y-1 text-sm"}><div className={"flex gap-2"}><span className={"text-muted-foreground"}>当前库存:</span>
<span className={"font-semibold"}>{row.currentStock}
 
{row.unit}</span></div>
<div className={"flex gap-2"}><span className={"text-muted-foreground"}>锁定库存:</span>
<span className={"font-semibold text-yellow-600"}>{row.lockedStock}
 
{row.unit}</span></div>
<div className={"flex gap-2"}><span className={"text-muted-foreground"}>可用库存:</span>
<span className={"font-semibold text-green-600"}>{row.availableStock}
 
{row.unit}</span></div></div></TableCell>
<TableCell ><Badge variant={getStockStatusVariant(row.stockStatus)}>{getStockStatusLabel(row.stockStatus)}</Badge></TableCell>
<TableCell ><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑库存 </Button></TableCell></TableRow>))}</TableBody></Table>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{totalElements.value}
 条 </div>
<div className={"flex items-center gap-2"}><Select onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 条/页</SelectItem>
<SelectItem value={"20"}>20 条/页</SelectItem>
<SelectItem value={"50"}>50 条/页</SelectItem>
<SelectItem value={"100"}>100 条/页</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}> 上一页 </Button>
{(visiblePages.value)?.map((page) => (<Button key={page} variant={currentPage.value === page ? 'default' : 'outline'} size={"sm"} onClick={(e) => { handlePageChange(page) }}>{page}</Button>))}
<Button variant={"outline"} size={"sm"} disabled={currentPage.value === totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >编辑库存</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>商品名称</label>
<Input className={"col-span-3"} value={editingProduct.value?.name} disabled={true} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>当前库存</label>
<Input className={"col-span-3"} value={editingProduct.value?.currentStock?.toString()} disabled={true} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>可用库存</label>
<div className={"col-span-3"}><Input className={"w-[200px]"} type={"number"} min={0} max={editingProduct.value?.currentStock || 0} /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { editDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveEdit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
