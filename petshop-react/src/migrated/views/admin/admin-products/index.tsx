// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-products/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Edit, Trash2, Eye } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getAllProducts, updateProductStatus, deleteProduct, batchUpdateProductStatus, batchDeleteProducts, getAllMerchants, type Merchant, type Product } from '@/api/admin'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const productList = ref<Product[]>([])
const merchantList = ref<Merchant[]>([])
const selectedProducts = ref<Set<number>>(new Set())
const allSelected = ref(false)

const searchForm = ref({
  keyword: '',
  merchantId: null as number | null,
  minPrice: '',
  maxPrice: '',
  stockStatus: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredProducts = ref<Product[]>([])

const loadMerchants = async () => {
  try {
    const response = await fetch('/api/admin/merchants')
    if (!response.ok) throw new Error('加载商家列表失败')
    const data = await response.json()
    merchantList.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name
    }))
  } catch (error) {
    console.error('加载商家列表失败:', error)
    toast.error('加载商家列表失败')
  }
}

const loadProducts = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/products')
    if (!response.ok) throw new Error('加载商品列表失败')
    const data = await response.json()
    productList.value = data.map((product: any) => ({
      id: product.id,
      name: product.name,
      merchantId: product.merchantId,
      merchantName: '',
      price: product.price,
      stock: product.stock,
      sales: product.sales || 0,
      status: product.status,
      createTime: product.createdAt ? new Date(product.createdAt).toLocaleString('zh-CN') : ''
    }))
    productList.value.forEach(product => {
      const merchant = merchantList.value.find(m => m.id === product.merchantId)
      if (merchant) {
        product.merchantName = merchant.name
      }
    })
    filterData()
  } catch (error) {
    toast.error('加载商品列表失败')
    console.error('Error loading products:', error)
  } finally {
    loading.value = false
  }
}

const filterData = () => {
  let result = [...productList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.merchantName.toLowerCase().includes(query)
    )
  }

  if (searchForm.value.merchantId) {
    result = result.filter(product => product.merchantId === searchForm.value.merchantId)
  }

  if (searchForm.value.minPrice) {
    result = result.filter(product => product.price >= Number(searchForm.value.minPrice))
  }

  if (searchForm.value.maxPrice) {
    result = result.filter(product => product.price <= Number(searchForm.value.maxPrice))
  }

  if (searchForm.value.stockStatus) {
    if (searchForm.value.stockStatus === 'in_stock') {
      result = result.filter(product => product.stock > 0)
    } else if (searchForm.value.stockStatus === 'out_of_stock') {
      result = result.filter(product => product.stock <= 0)
    }
  }

  if (searchForm.value.status) {
    result = result.filter(product => product.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  filteredProducts.value = result.slice(start, end)
  selectedProducts.value.clear()
  allSelected.value = false
}

const handleSearch = () => {
  pagination.value.current = 1
  filterData()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    merchantId: null,
    minPrice: '',
    maxPrice: '',
    stockStatus: '',
    status: ''
  }
  pagination.value.current = 1
  filterData()
}

const handleSelectAll = (checked: boolean) => {
  allSelected.value = checked
  if (checked) {
    filteredProducts.value.forEach(p => selectedProducts.value.add(p.id))
  } else {
    selectedProducts.value.clear()
  }
}

const handleSelectRow = (id: number, checked: boolean) => {
  if (checked) {
    selectedProducts.value.add(id)
  } else {
    selectedProducts.value.delete(id)
  }
  allSelected.value = selectedProducts.value.size === filteredProducts.value.length && filteredProducts.value.length > 0
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  filterData()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  filterData()
}

const handleStatusChange = async (product: Product, newStatus: boolean) => {
  const status = newStatus ? 'active' : 'inactive'
  try {
    const response = await fetch(`/api/admin/products/${product.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    })
    if (!response.ok) throw new Error('更新状态失败')
    product.status = status as 'active' | 'inactive'
    toast.success(`商品已${status === 'active' ? '上架' : '下架'}`)
  } catch (error) {
    toast.error('更新状态失败')
    console.error('Error updating product status:', error)
    filterData()
  }
}

const handleEdit = (product: Product) => {
  router.push({ path: '/admin/product-edit', query: { id: product.id } })
}

const handleDelete = (product: Product) => {
  if (!confirm(`确定要删除商品"${product.name}"吗？此操作不可恢复！`)) return
  const deleteProductAction = async () => {
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('删除失败')
      toast.success('删除成功')
      loadProducts()
    } catch (error) {
      toast.error('删除失败，请重试')
      console.error('Error deleting product:', error)
    }
  }
  deleteProductAction()
}

const handleViewDetail = (product: Product) => {
  router.push({ path: '/admin/product-manage', query: { id: product.id } })
}

const handleBatchEnable = async () => {
  if (selectedProducts.value.size === 0) {
    toast.warning('请选择要上架的商品')
    return
  }
  if (!confirm(`确定要上架选中的 ${selectedProducts.value.size} 项商品吗？`)) return
  try {
    const ids = Array.from(selectedProducts.value)
    const response = await fetch('/api/admin/products/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids, status: 'active' })
    })
    if (!response.ok) throw new Error('批量上架失败')
    toast.success('批量上架成功')
    loadProducts()
  } catch (error: any) {
    toast.error('批量上架失败')
    console.error('Error batch enabling products:', error)
  }
}

const handleBatchDisable = async () => {
  if (selectedProducts.value.size === 0) {
    toast.warning('请选择要下架的商品')
    return
  }
  if (!confirm(`确定要下架选中的 ${selectedProducts.value.size} 项商品吗？`)) return
  try {
    const ids = Array.from(selectedProducts.value)
    const response = await fetch('/api/admin/products/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids, status: 'inactive' })
    })
    if (!response.ok) throw new Error('批量下架失败')
    toast.success('批量下架成功')
    loadProducts()
  } catch (error: any) {
    toast.error('批量下架失败')
    console.error('Error batch disabling products:', error)
  }
}

const handleBatchDelete = async () => {
  if (selectedProducts.value.size === 0) {
    toast.warning('请选择要删除的商品')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedProducts.value.size} 项商品吗？此操作不可恢复！`)) return
  try {
    const ids = Array.from(selectedProducts.value)
    const response = await fetch('/api/admin/products/batch', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids })
    })
    if (!response.ok) throw new Error('批量删除失败')
    toast.success('批量删除成功')
    loadProducts()
  } catch (error: any) {
    toast.error('批量删除失败')
    console.error('Error batch deleting products:', error)
  }
}

onMounted(() => {
  loadProducts()
  loadMerchants()
})

    return { __jsx: () => (
<div className={"vs-ozxxad p-6"}><nav className={"flex mb-4 text-sm text-gray-500"}><RouterLinkCompat className={"hover:text-blue-600"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-gray-900"}>商品管理</span></nav>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>关键词搜索</label>
<Input className={"w-48"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入商品名称或商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>商家名称</label>
<Select value={searchForm.value?.merchantId} onValueChange={(v) => { searchForm.value.merchantId = v }}><SelectTrigger className={"w-44"}><SelectValue placeholder={"请选择商家"} /></SelectTrigger>
<SelectContent >{(merchantList.value)?.map((merchant) => (<SelectItem key={merchant.id} value={merchant.id}>{merchant.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>价格区间</label>
<div className={"flex gap-2 items-center"}><Input className={"w-24"} value={searchForm.value?.minPrice ?? ''} onChange={(e) => { searchForm.value.minPrice = e.target?.value ?? e }} placeholder={"最低价"} type={"number"} />
<span className={"text-gray-500"}>-</span>
<Input className={"w-24"} value={searchForm.value?.maxPrice ?? ''} onChange={(e) => { searchForm.value.maxPrice = e.target?.value ?? e }} placeholder={"最高价"} type={"number"} /></div></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>库存状态</label>
<Select value={searchForm.value?.stockStatus} onValueChange={(v) => { searchForm.value.stockStatus = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"in_stock"}>有货</SelectItem>
<SelectItem value={"out_of_stock"}>缺货</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"active"}>上架</SelectItem>
<SelectItem value={"inactive"}>下架</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2 items-end"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{selectedProducts.value?.size > 0 ? (<Card className={"mb-4"}><CardContent className={"pt-4 pb-4"}><div className={"flex items-center gap-3"}><span className={"text-sm text-gray-600"}>已选择 
{selectedProducts.value?.size}
 项</span>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={handleBatchEnable}><Check className={"w-3 h-3 mr-1"} />
 批量上架 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleBatchDisable}><X className={"w-3 h-3 mr-1"} />
 批量下架 </Button>
<Button variant={"destructive"} size={"sm"} onClick={handleBatchDelete}><Trash2 className={"w-3 h-3 mr-1"} />
 批量删除 </Button></div></CardContent></Card>) : null}
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left w-12"}><input className={"rounded"} type={"checkbox"} checked={allSelected.value} onChange={(e) => { handleSelectAll((e.target as HTMLInputElement).checked) }} /></th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>商品ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>商品名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>商家名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>价格</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>库存</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>销量</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-32"}>操作</th></tr></thead>
<tbody >{(filteredProducts.value)?.map((row) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={row.id}><td className={"py-3 px-4"}><input className={"rounded"} type={"checkbox"} checked={selectedProducts.value?.has(row.id)} onChange={(e) => { handleSelectRow(row.id, (e.target as HTMLInputElement).checked) }} /></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.id}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.name}</td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.merchantName || '-'}</td>
<td className={"py-3 px-4 text-sm font-medium text-red-500"}>¥
{row.price.toFixed(2)}</td>
<td className={cn("py-3 px-4 text-sm font-medium", row.stock <= 0 ? 'text-red-500' : row.stock <= 10 ? 'text-yellow-500' : 'text-gray-900')}>{row.stock}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.sales}</td>
<td className={"py-3 px-4"}><Badge variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status === 'active' ? '上架' : '下架'}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.createTime}</td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-3 h-3 mr-1"} />
 编辑 </Button>
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-3 h-3 mr-1"} />
 删除 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-3 h-3 mr-1"} />
 详情 </Button></div></td></tr>))}
{filteredProducts.value?.length === 0 ? (<tr ><td className={"py-8 text-center text-gray-500"} colSpan={"10"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.value?.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select modelValue={pagination.value?.pageSize} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current <= 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}>上一页</Button>
<span className={"px-3 py-1 text-sm text-gray-700"}>{pagination.value?.current}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}>下一页</Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
