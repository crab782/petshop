// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/flash-sale/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Play, Square, Eye } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getFlashSales,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  getFlashOrders,
  type FlashSale,
  type FlashOrder
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'FlashSale'
})













const loading = ref(false)
const flashSaleList = ref<FlashSale[]>([])
const selectedFlashSales = ref<FlashSale[]>([])

const searchForm = ref({
  keyword: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const orderDialogVisible = ref(false)
const dialogTitle = computed(() => isEdit.value ? '编辑活动' : '创建活动')
const isEdit = ref(false)

const flashSaleForm = ref<Partial<FlashSale>>({
  title: '',
  description: '',
  productId: undefined,
  serviceName: '',
  flashPrice: 0,
  originalPrice: 0,
  stock: 100,
  soldCount: 0,
  startDate: '',
  endDate: '',
  status: 'pending'
})

const flashOrders = ref<FlashOrder[]>([])

const statusMap: Record<string, { label: string; variant: string }> = {
  pending: { label: '未开始', variant: 'secondary' },
  active: { label: '进行中', variant: 'success' },
  completed: { label: '已完成', variant: 'warning' },
  cancelled: { label: '已取消', variant: 'destructive' }
}

const orderStatusMap: Record<string, { label: string; variant: string }> = {
  paid: { label: '已支付', variant: 'success' },
  pending: { label: '待支付', variant: 'secondary' },
  completed: { label: '已完成', variant: 'secondary' },
  cancelled: { label: '已取消', variant: 'destructive' }
}

const filteredFlashSales = computed(() => {
  let result = [...flashSaleList.value]

  if (searchForm.value.keyword) {
    const query = searchForm.value.keyword.toLowerCase()
    result = result.filter(sale =>
      sale.title.toLowerCase().includes(query) ||
      (sale.description && sale.description.toLowerCase().includes(query))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(sale => sale.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const fetchFlashSales = async () => {
  loading.value = true
  try {
    const response = await getFlashSales({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status
    })
    if (response.code === 200 && response.data) {
      flashSaleList.value = Array.isArray(response.data) ? response.data : []
    }
  } catch (error) {
    toast.error('获取秒杀活动列表失败')
    console.error('Error fetching flash sales:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  fetchFlashSales()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: ''
  }
  pagination.value.current = 1
  fetchFlashSales()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  fetchFlashSales()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  fetchFlashSales()
}

const handleAdd = () => {
  isEdit.value = false
  flashSaleForm.value = {
    title: '',
    description: '',
    flashPrice: 0,
    originalPrice: 0,
    stock: 100,
    soldCount: 0,
    startDate: '',
    endDate: '',
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: FlashSale) => {
  isEdit.value = true
  flashSaleForm.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    if (isEdit.value && flashSaleForm.value.id) {
      await updateFlashSale(flashSaleForm.value.id, flashSaleForm.value)
      toast.success('更新成功')
    } else {
      await createFlashSale(flashSaleForm.value)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchFlashSales()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
    console.error('Error submitting flash sale:', error)
  }
}

const handleDelete = async (row: FlashSale) => {
  if (!confirm(`确定要删除活动"${row.title}"吗？此操作不可恢复！`)) return
  try {
    if (row.id) {
      await deleteFlashSale(row.id)
      toast.success('删除成功')
      fetchFlashSales()
    }
  } catch (error: any) {
    toast.error('删除失败')
    console.error('Error deleting flash sale:', error)
  }
}

const handleStart = async (row: FlashSale) => {
  if (!confirm(`确定要开始活动"${row.title}"吗？`)) return
  try {
    if (row.id) {
      await startFlashSale(row.id)
      toast.success('活动已开始')
      fetchFlashSales()
    }
  } catch (error: any) {
    toast.error('操作失败')
    console.error('Error starting flash sale:', error)
  }
}

const handleEnd = async (row: FlashSale) => {
  if (!confirm(`确定要结束活动"${row.title}"吗？`)) return
  try {
    if (row.id) {
      await endFlashSale(row.id)
      toast.success('活动已结束')
      fetchFlashSales()
    }
  } catch (error: any) {
    toast.error('操作失败')
    console.error('Error ending flash sale:', error)
  }
}

const handleViewOrders = async (row: FlashSale) => {
  try {
    if (row.id) {
      const response = await getFlashOrders(row.id)
      if (response.code === 200 && response.data) {
        flashOrders.value = Array.isArray(response.data) ? response.data : []
        orderDialogVisible.value = true
      }
    }
  } catch (error) {
    toast.error('获取订单列表失败')
    console.error('Error fetching orders:', error)
  }
}

onMounted(() => {
  fetchFlashSales()
})

    return { __jsx: () => (
<div className={"vs-be7pi1 p-6 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-gray-600"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span >/</span>
<span >营销运营</span>
<span >/</span>
<span className={"text-gray-900 font-medium"}>秒杀活动</span></nav>
<Card ><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"pl-10 w-[200px]"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入活动名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>未开始</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >活动列表</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 创建活动 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead >活动名称</TableHead>
<TableHead className={"w-[120px]"}>秒杀价格</TableHead>
<TableHead className={"w-[120px]"}>原价</TableHead>
<TableHead className={"w-[100px]"}>库存</TableHead>
<TableHead className={"w-[100px]"}>已售</TableHead>
<TableHead className={"w-[160px]"}>开始时间</TableHead>
<TableHead className={"w-[160px]"}>结束时间</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[320px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredFlashSales.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"text-red-600 font-medium"}>¥
{row.flashPrice?.toFixed(2)}</TableCell>
<TableCell className={"text-gray-400 line-through"}>¥
{row.originalPrice?.toFixed(2)}</TableCell>
<TableCell >{row.stock}</TableCell>
<TableCell >{row.soldCount}</TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant as any || 'secondary'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell>
<TableCell className={"text-right space-x-2"}>{row.status === 'pending' ? (<Button size={"sm"} variant={"success"} onClick={(e) => { handleStart(row) }}><Play className={"w-4 h-4"} />
<span className={"ml-1"}>开始</span></Button>) : null}
{row.status === 'active' ? (<Button size={"sm"} variant={"warning"} onClick={(e) => { handleEnd(row) }}><Square className={"w-4 h-4"} />
<span className={"ml-1"}>结束</span></Button>) : null}
<Button size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4"} />
<span className={"ml-1"}>编辑</span></Button>
<Button size={"sm"} onClick={(e) => { handleViewOrders(row) }}><Eye className={"w-4 h-4"} />
<span className={"ml-1"}>订单</span></Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4"} />
<span className={"ml-1"}>删除</span></Button></TableCell></TableRow>))}</TableBody></Table>)}
null
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pagination.value?.pageSize)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.value?.current}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >活动名称 
<span className={"text-red-500"}>*</span></Label>
<Input value={flashSaleForm.value?.title ?? ''} onChange={(e) => { flashSaleForm.value.title = e.target?.value ?? e }} placeholder={"请输入活动名称"} /></div>
<div className={"space-y-2"}><Label >活动描述</Label>
<textarea className={"w-full min-h-[80px] p-2 border rounded-md resize-none"} value={flashSaleForm.value?.description ?? ''} onChange={(e) => { flashSaleForm.value.description = e.target.value }} rows={"3"} placeholder={"请输入活动描述"} /></div>
<div className={"space-y-2"}><Label >商品 ID</Label>
<Input value={flashSaleForm.value?.productId ?? ''} onChange={(e) => { flashSaleForm.value.productId = e.target?.value ?? e }} type={"number"} min={0} placeholder={"关联商品 ID"} /></div>
<div className={"space-y-2"}><Label >服务名称</Label>
<Input value={flashSaleForm.value?.serviceName ?? ''} onChange={(e) => { flashSaleForm.value.serviceName = e.target?.value ?? e }} placeholder={"关联服务名称"} /></div>
<div className={"space-y-2"}><Label >秒杀价格 
<span className={"text-red-500"}>*</span></Label>
<Input value={flashSaleForm.value?.flashPrice ?? ''} onChange={(e) => { flashSaleForm.value.flashPrice = e.target?.value ?? e }} type={"number"} min={0} step={0.1} /></div>
<div className={"space-y-2"}><Label >原价 
<span className={"text-red-500"}>*</span></Label>
<Input value={flashSaleForm.value?.originalPrice ?? ''} onChange={(e) => { flashSaleForm.value.originalPrice = e.target?.value ?? e }} type={"number"} min={0} /></div>
<div className={"space-y-2"}><Label >库存数量 
<span className={"text-red-500"}>*</span></Label>
<Input value={flashSaleForm.value?.stock ?? ''} onChange={(e) => { flashSaleForm.value.stock = e.target?.value ?? e }} type={"number"} min={0} max={10000} /></div>
<div className={"space-y-2"}><Label >开始时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} value={flashSaleForm.value?.startDate ?? ''} onChange={(e) => { flashSaleForm.value.startDate = e.target.value }} /></div>
<div className={"space-y-2"}><Label >结束时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} value={flashSaleForm.value?.endDate ?? ''} onChange={(e) => { flashSaleForm.value.endDate = e.target.value }} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={orderDialogVisible.value} onOpenChange={(v) => { orderDialogVisible.value = v }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >秒杀订单</DialogTitle></DialogHeader>
<Table ><TableHeader ><TableRow ><TableHead className={"w-[100px]"}>订单 ID</TableHead>
<TableHead className={"w-[100px]"}>活动 ID</TableHead>
<TableHead className={"w-[100px]"}>用户 ID</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>支付时间</TableHead>
<TableHead className={"w-[180px]"}>创建时间</TableHead></TableRow></TableHeader>
<TableBody >{(flashOrders.value)?.map((order) => (<TableRow key={order.id}><TableCell >{order.id}</TableCell>
<TableCell >{order.flashSaleId}</TableCell>
<TableCell >{order.userId}</TableCell>
<TableCell ><Badge variant={orderStatusMap[order.status]?.variant as any || 'secondary'}>{orderStatusMap[order.status]?.label || order.status}</Badge></TableCell>
<TableCell >{order.paidAt}</TableCell>
<TableCell >{order.createdAt}</TableCell></TableRow>))}</TableBody></Table>
<DialogFooter ><Button onClick={(e) => { orderDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
