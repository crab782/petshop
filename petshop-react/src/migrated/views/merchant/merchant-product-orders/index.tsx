// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-product-orders/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Eye, Check, X, Search, Truck, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RefreshCw, AlertCircle, Van } from '@/migration/compat/icons'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { ImageGallery } from '@/components/business/ImageGallery'
import { VideoPlayer } from '@/components/business/VideoPlayer'
import {
  getMerchantProductOrders,
  updateProductOrderStatus,
  updateProductOrderLogistics,
  type ProductOrder
} from '@/api/merchant'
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const {
  keyword,
  filters,
  debouncedKeyword,
  setKeyword,
  setFilter,
  removeFilter,
  clearFilters
} = createSearch(300)

const {
  page,
  pageSize,
  total,
  setTotal,
  setPageSize,
  setPage
} = createPagination(1, 10)

const {
  data: orders,
  loading,
  error,
  execute: fetchOrders
} = createAsync<ProductOrder[]>(async () => {
  try {
    const data = await getMerchantProductOrders()
    return data
  } catch (err) {
    toast.error('获取商品订单列表失败')
    return []
  }
}, [])

const dialogVisible = ref(false)
const currentOrder = ref<ProductOrder | null>(null)
const logisticsCompany = ref('')
const trackingNumber = ref('')
const logisticsDialogVisible = ref(false)
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const isLivePetOrder = computed(() => {
  return currentOrder.value?.orderType === 'live_pet'
})

const deliveryMethodText = computed(() => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[currentOrder.value?.deliveryMethod || ''] || currentOrder.value?.deliveryMethod || '-'
})

const petGenderText = computed(() => {
  return currentOrder.value?.petGender === 'female' ? '母' : currentOrder.value?.petGender === 'male' ? '公' : '-'
})

const logisticsCompanies = [
  { value: '顺丰速运', label: '顺丰速运' },
  { value: '圆通快递', label: '圆通快递' },
  { value: '中通快递', label: '中通快递' },
  { value: '韵达快递', label: '韵达快递' },
  { value: '申通快递', label: '申通快递' },
  { value: 'EMS', label: 'EMS' },
  { value: '京东物流', label: '京东物流' },
  { value: '菜鸟裹裹', label: '菜鸟裹裹' },
  { value: '宠物专用物流', label: '宠物专用物流' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待支付' },
  { value: 'paid', label: '已支付' },
  { value: 'shipped', label: '已发货' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const orderTypeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'live_pet', label: '活体宠物' },
  { value: 'regular', label: '普通商品' }
]

const filteredOrders = computed(() => {
  if (!orders.value) return []

  let result = orders.value

  const statusFilter = filters.value.status
  if (statusFilter && statusFilter !== 'all') {
    result = result.filter(order => order.status === statusFilter)
  }

  const orderTypeFilter = filters.value.orderType
  if (orderTypeFilter && orderTypeFilter !== 'all') {
    result = result.filter(order => (order.orderType || 'regular') === orderTypeFilter)
  }

  if (debouncedKeyword.value) {
    const kw = debouncedKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.id.toString().includes(kw) ||
      order.userName.toLowerCase().includes(kw) ||
      order.productName.toLowerCase().includes(kw) ||
      ((order as any).breedName || '').toLowerCase().includes(kw)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)

    result = result.filter(order => {
      const orderDate = new Date(order.createTime)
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

watch(filteredOrders, (newVal) => {
  setTotal(newVal.length)
}, { immediate: true })

watch([debouncedKeyword, filters, dateRange], () => {
  setPage(1)
}, { deep: true })

watch(error, (newError) => {
  if (newError) {
    toast.error(`获取商品订单列表失败: ${newError.message}`)
  }
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    paid: 'default',
    shipped: 'secondary',
    completed: 'success',
    cancelled: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    shipped: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-red-100 text-red-800 hover:bg-red-100'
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

const handleViewDetail = (row: ProductOrder) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleShip = (row: ProductOrder) => {
  currentOrder.value = { ...row }
  logisticsCompany.value = row.logisticsCompany || ''
  trackingNumber.value = row.trackingNumber || ''
  logisticsDialogVisible.value = true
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

const handleConfirmShip = async () => {
  if (!currentOrder.value) return

  if (!logisticsCompany.value) {
    toast.warning('请选择物流公司')
    return
  }
  if (!trackingNumber.value) {
    toast.warning('请输入物流单号')
    return
  }

  showConfirmDialog({
    title: '发货确认',
    message: `确认发货？物流公司：${logisticsCompany.value}，物流单号：${trackingNumber.value}`,
    type: 'info',
    onConfirm: async () => {
      try {
        await updateProductOrderLogistics(
          currentOrder.value!.id,
          logisticsCompany.value,
          trackingNumber.value
        )
        await updateProductOrderStatus(currentOrder.value!.id, 'shipped')
        toast.success('发货成功')
        logisticsDialogVisible.value = false
        dialogVisible.value = false
        fetchOrders()
      } catch (error) {
        toast.error('发货失败，请重试')
      }
    }
  })
}

const handleComplete = async (row: ProductOrder) => {
  showConfirmDialog({
    title: '完成确认',
    message: '确认将该订单标记为已完成？',
    type: 'success',
    onConfirm: async () => {
      try {
        await updateProductOrderStatus(row.id, 'completed')
        toast.success('订单已完成')
        fetchOrders()
      } catch (error) {
        toast.error('操作失败，请重试')
      }
    }
  })
}

const handleCancel = async (row: ProductOrder) => {
  showConfirmDialog({
    title: '取消订单',
    message: '确定要取消该订单吗？',
    type: 'warning',
    onConfirm: async () => {
      try {
        await updateProductOrderStatus(row.id, 'cancelled')
        toast.success('订单已取消')
        fetchOrders()
      } catch (error) {
        toast.error('操作失败，请重试')
      }
    }
  })
}

const closeDialog = () => {
  dialogVisible.value = false
  currentOrder.value = null
}

const handleSizeChange = (val: number) => {
  setPageSize(val)
}

const handlePageChange = (val: number) => {
  setPage(val)
}

const handleSearch = () => {
  setPage(1)
}

const handleStatusChange = (val: string) => {
  if (val === 'all') {
    removeFilter('status')
  } else {
    setFilter('status', val)
  }
}

const handleOrderTypeChange = (val: string) => {
  if (val === 'all') {
    removeFilter('orderType')
  } else {
    setFilter('orderType', val)
  }
}

const handleReset = () => {
  setKeyword('')
  clearFilters()
  dateRange.value = { start: '', end: '' }
  setPage(1)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatPrice = (price: number) => {
  return `¥${(price || 0).toFixed(2)}`
}

onMounted(() => {
  fetchOrders()
})

    return { __jsx: () => (
<div className={"vs-pbecqs merchant-product-orders"}><Card className={"orders-card"}><CardHeader className={"pb-4"}><div className={"flex flex-wrap justify-between items-center gap-4"}><CardTitle className={"text-lg font-semibold"}>商品订单管理</CardTitle>
<div className={"flex flex-wrap items-center gap-3"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"w-[260px] pl-9"} placeholder={"搜索订单编号/用户名称/商品名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select modelValue={filters.value?.status || 'all'} onValueChange={(v) => { handleStatusChange }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"订单状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
<Select modelValue={filters.value?.orderType || 'all'} onValueChange={(v) => { handleOrderTypeChange }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"订单类型"} /></SelectTrigger>
<SelectContent >{(orderTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
<div className={"flex items-center gap-2"}><Input className={"w-[140px]"} type={"date"} placeholder={"开始日期"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[140px]"} type={"date"} placeholder={"结束日期"} onChange={handleSearch} /></div>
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
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-[750px]"} onClose={closeDialog}><DialogHeader ><DialogTitle >订单详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单编号</Label>
<span className={"text-sm"}>{currentOrder.value?.id}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单类型</Label>
<ProductTypeTag type={currentOrder.value?.orderType || 'regular'} /></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>用户名称</Label>
<span className={"text-sm"}>{currentOrder.value?.userName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>商品名称</Label>
<span className={"text-sm"}>{currentOrder.value?.productName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>商品数量</Label>
<span className={"text-sm"}>{currentOrder.value?.quantity}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单总价</Label>
<span className={"text-sm font-medium text-red-600"}>{formatPrice(currentOrder.value?.totalPrice)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>配送方式</Label>
<span className={"text-sm"}>{deliveryMethodText.value}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单状态</Label>
<Badge variant={getStatusType(currentOrder.value?.status) as any} className={cn("", getStatusClass(currentOrder.value?.status))}>{getStatusText(currentOrder.value?.status)}</Badge></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center col-span-2"}><Label className={"text-gray-500"}>下单时间</Label>
<span className={"text-sm"}>{formatDate(currentOrder.value?.createTime)}</span></div></div></div>
<><div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>活体宠物信息</h3>
<div className={"grid grid-cols-2 gap-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>品种名称</Label>
<span className={"text-sm"}>{(currentOrder.value as any).breedName || '-'}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>宠物性别</Label>
<span className={"text-sm"}>{petGenderText.value}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>出生日期</Label>
<span className={"text-sm"}>{(currentOrder.value as any).petBirthDate ? formatDate((currentOrder.value as any).petBirthDate) : '-'}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>体重</Label>
<span className={"text-sm"}>{(currentOrder.value as any).petWeight ? (currentOrder.value as any).petWeight + 'kg' : '-'}</span></div></div></div>
<div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>宠物照片</h3>
<ImageGallery images={(currentOrder.value as any).actualPhotos} /></div>
<div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>宠物视频</h3>
<VideoPlayer videoUrl={(currentOrder.value as any).petVideo} /></div>
<div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>健康档案</h3>
<div className={"space-y-2"}>{((currentOrder.value as any).healthRecords)?.map((record, index) => (<Alert className={"bg-green-50 border-green-200"} key={index}><AlertTitle >{record.title || '健康记录'}</AlertTitle>
<AlertDescription >{record.content}</AlertDescription></Alert>))}</div></div>
<Alert className={"bg-yellow-50 border-yellow-200"}><AlertTitle >活体宠物配送注意事项</AlertTitle>
<AlertDescription >{(currentOrder.value as any).specialNotes}</AlertDescription></Alert></>
<div className={"border-b border-gray-200 pb-4"}><h3 className={"text-sm font-semibold text-primary mb-3"}>物流信息</h3>
<div className={"grid grid-cols-2 gap-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>物流公司</Label>
<span className={"text-sm"}>{currentOrder.value?.logisticsCompany}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>物流单号</Label>
<span className={"text-sm"}>{currentOrder.value?.trackingNumber}</span></div></div></div>
<div ><h3 className={"text-sm font-semibold text-primary mb-3"}>收货信息</h3>
<div className={"grid grid-cols-2 gap-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>收货人</Label>
<span className={"text-sm"}>{currentOrder.value?.receiverName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>联系电话</Label>
<span className={"text-sm"}>{currentOrder.value?.phone}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center col-span-2"}><Label className={"text-gray-500"}>收货地址</Label>
<span className={"text-sm"}>{currentOrder.value?.address}</span></div></div></div></div>
<DialogFooter ><div className={"flex gap-2"}><Button className={"bg-primary"} onClick={(e) => { handleShip(currentOrder.value) }}><Van className={"h-4 w-4 mr-1"} />
 去发货 </Button>
<Button variant={"outline"} onClick={closeDialog}>关闭</Button></div></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >填写物流信息</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单编号</Label>
<span className={"text-sm"}>{currentOrder.value?.id}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>商品名称</Label>
<span className={"text-sm"}>{currentOrder.value?.productName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>物流公司</Label>
<Select ><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择物流公司"} /></SelectTrigger>
<SelectContent >{(logisticsCompanies)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>物流单号</Label>
<Input placeholder={"请输入物流单号"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { logisticsDialogVisible.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={handleConfirmShip}><Van className={"h-4 w-4 mr-1"} />
 确认发货 </Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogConfig.value?.title}</DialogTitle>
<DialogDescription >{confirmDialogConfig.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmConfirm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
