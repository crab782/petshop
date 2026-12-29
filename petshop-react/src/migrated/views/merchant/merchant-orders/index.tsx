// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-orders/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, watch, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Check, X, Search, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { getMerchantOrders, updateOrderStatus, type Order } from '@/api/merchant'
import { createAsync } from '@/migration/compat/useAsync'
import { createSearch } from '@/migration/compat/hooks'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
const { keyword, filters, debouncedKeyword, setKeyword, setFilter, clearFilters } = createSearch(300)
const { page, pageSize, total, setTotal, setPageSize, setPage, reset: resetPagination } = createPagination(1, 10)

const orders = ref<Order[]>([])
const dialogVisible = ref(false)
const rejectReason = ref('')
const currentOrder = ref<Order | null>(null)
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const { loading: fetchLoading, error: fetchError, execute: executeFetchOrders } = createAsync(async () => {
  try {
    const data = await getMerchantOrders()
    orders.value = data
    return data
  } catch (err) {
    toast.error('获取订单列表失败')
    return []
  }
})

const { loading: updateLoading, execute: executeUpdateStatus } = createAsync(async (orderId: number, status: string, rejectReason?: string) => {
  return await updateOrderStatus(orderId, status, rejectReason)
})

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const orderTypeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'live_pet', label: '活体宠物' },
  { value: 'regular', label: '普通商品' }
]

const filterStatus = computed({
  get: () => filters.value.status || 'all',
  set: (value: string) => setFilter('status', value === 'all' ? undefined : value)
})

const filterOrderType = computed({
  get: () => filters.value.orderType || 'all',
  set: (value: string) => setFilter('orderType', value === 'all' ? undefined : value)
})

const filteredOrders = computed(() => {
  let result = orders.value

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(order => order.status === filters.value.status)
  }

  if (filters.value.orderType && filters.value.orderType !== 'all') {
    result = result.filter(order => (order.orderType || 'regular') === filters.value.orderType)
  }

  if (debouncedKeyword.value) {
    const kw = debouncedKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.id.toString().includes(kw) ||
      order.userName.toLowerCase().includes(kw) ||
      order.serviceName.toLowerCase().includes(kw) ||
      ((order as any).breedName || '').toLowerCase().includes(kw)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    result = result.filter(order => {
      const orderDate = new Date(order.appointmentTime)
      return orderDate >= startDate && orderDate <= endDate
    })
  }

  return result
})

const paginatedOrders = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

watch(filteredOrders, (newFiltered) => {
  setTotal(newFiltered.length)
  if (page.value > Math.ceil(newFiltered.length / pageSize.value)) {
    setPage(1)
  }
}, { immediate: true })

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    confirmed: 'default',
    completed: 'success',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    confirmed: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getDeliveryMethodText = (method: string) => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[method] || method || '-'
}

const fetchOrders = async () => {
  await executeFetchOrders()
  if (fetchError.value) {
    toast.error(fetchError.value.message || '获取订单列表失败')
  }
}

const handleViewDetail = (row: Order) => {
  currentOrder.value = row
  dialogVisible.value = true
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

const handleConfirm = async (row: Order) => {
  showConfirmDialog({
    title: '确认订单',
    message: '确定要确认该订单吗？确认后将通知用户。',
    type: 'info',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'confirmed')
      if (result) {
        toast.success('订单确认成功')
        row.status = 'confirmed'
      } else {
        toast.error('订单确认失败')
      }
    }
  })
}

const handleComplete = async (row: Order) => {
  showConfirmDialog({
    title: '完成订单',
    message: '确定要将该订单标记为已完成吗？',
    type: 'success',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'completed')
      if (result) {
        toast.success('订单已完成')
        row.status = 'completed'
      } else {
        toast.error('操作失败')
      }
    }
  })
}

const handleCancel = async (row: Order) => {
  showConfirmDialog({
    title: '取消订单',
    message: '确定要取消该订单吗？',
    type: 'warning',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'cancelled')
      if (result) {
        toast.success('订单已取消')
        row.status = 'cancelled'
      } else {
        toast.error('操作失败')
      }
    }
  })
}

const handleProcess = (row: Order) => {
  currentOrder.value = row
  dialogVisible.value = true
}

const handleAccept = async () => {
  if (!currentOrder.value) return

  try {
    const result = await executeUpdateStatus(currentOrder.value.id, 'confirmed')
    if (result) {
      toast.success('接单成功')
      currentOrder.value.status = 'confirmed'
      dialogVisible.value = false
    } else {
      toast.error('接单失败')
    }
  } catch (error) {
    toast.error('操作失败，请重试')
  }
}

const handleReject = async () => {
  if (!currentOrder.value) return

  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒单原因')
    return
  }

  showConfirmDialog({
    title: '拒单确认',
    message: `确定要拒绝该订单吗？原因：${rejectReason.value}`,
    type: 'warning',
    onConfirm: async () => {
      const result = await executeUpdateStatus(currentOrder.value!.id, 'cancelled', rejectReason.value)
      if (result) {
        toast.success('拒单成功')
        currentOrder.value!.status = 'cancelled'
        dialogVisible.value = false
        rejectReason.value = ''
      } else {
        toast.error('拒单失败')
      }
    }
  })
}

const closeDialog = () => {
  dialogVisible.value = false
  rejectReason.value = ''
  currentOrder.value = null
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  keyword.value = ''
  clearFilters()
  dateRange.value = { start: '', end: '' }
  resetPagination()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

onMounted(() => {
  fetchOrders()
})

    return { __jsx: () => (
<div className={"vs-sgmp0a merchant-orders"}><Card className={"orders-card"}><CardHeader className={"pb-4"}><div className={"flex flex-wrap justify-between items-center gap-4"}><CardTitle className={"text-lg font-semibold"}>订单处理</CardTitle>
<div className={"flex flex-wrap items-center gap-3"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"w-[200px] pl-9"} placeholder={"搜索订单号/用户/服务"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex items-center gap-2"}><Input className={"w-[140px]"} type={"date"} placeholder={"开始日期"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[140px]"} type={"date"} placeholder={"结束日期"} onChange={handleSearch} /></div>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"订单类型"} /></SelectTrigger>
<SelectContent >{(orderTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
<Button variant={"outline"} size={"icon"} onClick={handleReset}><RefreshCw className={"h-4 w-4"} /></Button></div></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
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
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-[500px]"} onClose={closeDialog}><DialogHeader ><DialogTitle >订单详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单编号</Label>
<span className={"text-sm"}>{currentOrder.value?.id}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>用户名称</Label>
<span className={"text-sm"}>{currentOrder.value?.userName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>服务名称</Label>
<span className={"text-sm"}>{currentOrder.value?.serviceName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>预约时间</Label>
<span className={"text-sm"}>{new Date(currentOrder.value?.appointmentTime).toLocaleString()}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>总价</Label>
<span className={"text-sm font-medium"}>¥
{currentOrder.value?.totalPrice.toFixed(2)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>状态</Label>
<Badge variant={getStatusType(currentOrder.value?.status) as any} className={cn("", getStatusClass(currentOrder.value?.status))}>{getStatusText(currentOrder.value?.status)}</Badge></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>备注</Label>
<span className={"text-sm"}>{currentOrder.value?.remark}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-start"}><Label className={"text-gray-500"}>拒单原因</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请填写拒单原因"} rows={3} /></div></div>
<DialogFooter ><div className={"flex gap-2"}><Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} disabled={updateLoading.value} onClick={handleAccept}><Check className={"h-4 w-4 mr-1"} />
 确认接单 </Button>
<Button variant={"destructive"} disabled={updateLoading.value} onClick={handleReject}><ElCompat __tag="Close"></ElCompat>
 拒单 </Button></div>
null</DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogConfig.value?.title}</DialogTitle>
<DialogDescription >{confirmDialogConfig.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmConfirm} disabled={updateLoading.value}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
