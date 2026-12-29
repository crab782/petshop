// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/purchase/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { RefreshCw, Plus, Search, Download, Upload, Eye, Edit, Delete, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
interface PurchaseOrder {
  id: number
  orderNo: string
  supplierName: string
  totalAmount: number
  status: string
  createTime: string
  expectedArrivalTime?: string
  remark?: string
}

const loading = ref(false)
const purchaseOrders = ref<PurchaseOrder[]>([])
const dialogVisible = ref(false)
const currentOrder = ref<PurchaseOrder | null>(null)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  orderNo: '',
  supplierName: '',
  status: ''
})

const total = ref(0)
const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const statusOptions = [
  { value: 'pending', label: '待审核', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'approved', label: '已审核', class: 'bg-blue-100 text-blue-800' },
  { value: 'purchasing', label: '采购中', class: 'bg-cyan-100 text-cyan-800' },
  { value: 'completed', label: '已完成', class: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: '已取消', class: 'bg-red-100 text-red-800' }
]

const fetchPurchaseOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    purchaseOrders.value = [
      { id: 1, orderNo: 'PO202401150001', supplierName: '宠物食品供应商A', totalAmount: 15000, status: 'pending', createTime: '2024-01-15 10:30:00' },
      { id: 2, orderNo: 'PO202401150002', supplierName: '宠物用品供应商B', totalAmount: 8500, status: 'approved', createTime: '2024-01-15 11:20:00' },
      { id: 3, orderNo: 'PO202401140001', supplierName: '医疗设备供应商C', totalAmount: 32000, status: 'completed', createTime: '2024-01-14 09:15:00' },
      { id: 4, orderNo: 'PO202401130001', supplierName: '宠物食品供应商A', totalAmount: 12000, status: 'purchasing', createTime: '2024-01-13 14:30:00' },
      { id: 5, orderNo: 'PO202401120001', supplierName: '宠物玩具供应商D', totalAmount: 5600, status: 'cancelled', createTime: '2024-01-12 16:45:00' }
    ]
    total.value = purchaseOrders.value.length
  } catch (error) {
    toast.error('获取采购订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchPurchaseOrders()
}

const handleReset = () => {
  queryParams.orderNo = ''
  queryParams.supplierName = ''
  queryParams.status = ''
  queryParams.page = 1
  fetchPurchaseOrders()
}

const handleAdd = () => {
  toast.info('新增采购订单功能开发中')
}

const handleView = (row: PurchaseOrder) => {
  currentOrder.value = row
  dialogVisible.value = true
}

const handleEdit = (row: PurchaseOrder) => {
  toast.info(`编辑订单: ${row.orderNo}`)
}

const handleDelete = (row: PurchaseOrder) => {
  if (!confirm(`确定要删除订单 ${row.orderNo} 吗？`)) return
  toast.success('删除成功')
  fetchPurchaseOrders()
}

const handleExport = () => {
  toast.info('导出功能开发中')
}

const handleImport = () => {
  toast.info('导入功能开发中')
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  fetchPurchaseOrders()
}

const handleSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.page = 1
  fetchPurchaseOrders()
}

const getStatusClass = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.class || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.label || status
}

const formatAmount = (amount: number) => {
  return `¥${Number(amount ?? 0).toLocaleString()}`
}

onMounted(() => {
  fetchPurchaseOrders()
})

    return { __jsx: () => (
<div className={"vs-3po3c7 purchase-orders"}><Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-semibold"}>采购订单管理</CardTitle>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleImport}><Upload className={"h-4 w-4 mr-1"} />
 导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-1"} />
 导出 </Button>
<Button className={"bg-primary"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 新增采购订单 </Button></div></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>订单编号</label>
<Input className={"w-[200px]"} placeholder={"请输入订单编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>供应商名称</label>
<Input className={"w-[200px]"} placeholder={"请输入供应商名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>订单状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={queryParams.pageSize.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(queryParams.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{queryParams.page}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(queryParams.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >采购订单详情</DialogTitle></DialogHeader>
<div className={"space-y-3"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>订单编号</Label>
<span className={"text-sm"}>{currentOrder.value?.orderNo}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>供应商</Label>
<span className={"text-sm"}>{currentOrder.value?.supplierName}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>总金额</Label>
<span className={"text-sm font-medium text-red-600"}>{formatAmount(currentOrder.value?.totalAmount)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>状态</Label>
<Badge className={cn("", getStatusClass(currentOrder.value?.status))}>{getStatusLabel(currentOrder.value?.status)}</Badge></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>创建时间</Label>
<span className={"text-sm"}>{currentOrder.value?.createTime}</span></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
