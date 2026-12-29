// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/purchase/order-list.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, watch } from '@/migration/compat'
import { Plus, Edit, Trash2, Eye, Printer, Check } from '@/migration/compat/icons'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import './order-list.migrated.css'

export const OrderList = OrderListPage
export default function OrderListPage() {
  const __vm = useCompatSetup(() => {
interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  status: 'draft' | 'pending' | 'approved' | 'ordered' | 'partial_arrival' | 'completed' | 'cancelled'
  items: OrderItem[]
  createdAt: string
  createdBy: string
  expectedDate?: string
  remark?: string
}

interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  receivedQuantity: number
  unit: string
}

const orders = ref<PurchaseOrder[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentOrder = ref<PurchaseOrder | null>(null)
const searchKeyword = ref('')
const searchSupplier = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = createPagination(1, 10)

const orderForm = ref({
  supplierId: '',
  items: [] as { productName: string; quantity: number; unit: string; price: number }[],
  expectedDate: '',
  remark: ''
})

const supplierOptions = [
  { id: 1, name: '宠物食品有限公司' },
  { id: 2, name: '宠物用品批发商' },
  { id: 3, name: '宠物医疗器材公司' },
  { id: 4, name: '宠物玩具供应商' },
  { id: 5, name: '宠物服装供应商' }
]

const loadOrders = async () => {
  orders.value = [
    {
      id: 1,
      orderNo: 'PO202401001',
      supplierId: 1,
      supplierName: '宠物食品有限公司',
      totalAmount: 107500,
      status: 'completed',
      createdAt: '2024-01-15 10:30',
      createdBy: '张三',
      expectedDate: '2024-01-20',
      items: [
        { id: 1, productId: 1, productName: '猫粮 - 皇家成猫粮 2kg', quantity: 500, price: 150, receivedQuantity: 500, unit: '袋' },
        { id: 2, productId: 2, productName: '狗粮 - 渴望鸡肉味 1kg', quantity: 400, price: 100, receivedQuantity: 400, unit: '袋' }
      ]
    },
    {
      id: 2,
      orderNo: 'PO202401002',
      supplierId: 2,
      supplierName: '宠物用品批发商',
      totalAmount: 8600,
      status: 'ordered',
      createdAt: '2024-01-25 14:20',
      createdBy: '张三',
      expectedDate: '2024-01-30',
      items: [
        { id: 3, productId: 3, productName: '猫砂 - 豆腐猫砂 6L', quantity: 100, price: 35, receivedQuantity: 0, unit: '袋' },
        { id: 4, productId: 4, productName: '宠物沐浴露 - 除臭杀菌', quantity: 60, price: 85, receivedQuantity: 0, unit: '瓶' }
      ]
    },
    {
      id: 3,
      orderNo: 'PO202401003',
      supplierId: 3,
      supplierName: '宠物医疗器材公司',
      totalAmount: 18900,
      status: 'partial_arrival',
      createdAt: '2024-01-26 11:45',
      createdBy: '李四',
      expectedDate: '2024-01-29',
      remark: '部分商品已到货',
      items: [
        { id: 5, productId: 5, productName: '体温计 - 电子', quantity: 50, price: 80, receivedQuantity: 50, unit: '个' },
        { id: 6, productId: 6, productName: '听诊器 - 宠物专用', quantity: 20, price: 350, receivedQuantity: 10, unit: '个' },
        { id: 7, productId: 7, productName: '注射器 - 一次性', quantity: 500, price: 2, receivedQuantity: 500, unit: '支' }
      ]
    },
    {
      id: 4,
      orderNo: 'PO202401004',
      supplierId: 4,
      supplierName: '宠物玩具供应商',
      totalAmount: 5600,
      status: 'pending',
      createdAt: '2024-01-27 09:15',
      createdBy: '王五',
      expectedDate: '2024-02-01',
      items: [
        { id: 8, productId: 8, productName: '猫抓板 - 瓦楞纸', quantity: 200, price: 25, receivedQuantity: 0, unit: '个' },
        { id: 9, productId: 9, productName: '逗猫棒 - 羽毛款', quantity: 300, price: 2, receivedQuantity: 0, unit: '支' }
      ]
    },
    {
      id: 5,
      orderNo: 'PO202401005',
      supplierId: 5,
      supplierName: '宠物服装供应商',
      totalAmount: 6700,
      status: 'draft',
      createdAt: '2024-01-27 16:00',
      createdBy: '张三',
      items: [
        { id: 10, productId: 10, productName: '宠物 T 恤 - 小号', quantity: 50, price: 45, receivedQuantity: 0, unit: '件' },
        { id: 11, productId: 11, productName: '宠物 T 恤 - 中号', quantity: 50, price: 50, receivedQuantity: 0, unit: '件' },
        { id: 12, productId: 12, productName: '宠物 T 恤 - 大号', quantity: 40, price: 55, receivedQuantity: 0, unit: '件' }
      ]
    }
  ]
  setTotal(orders.value.length)
}

const filteredOrders = ref<PurchaseOrder[]>([])

const handleSearch = () => {
  filteredOrders.value = orders.value.filter(order => {
    const matchKeyword = !searchKeyword.value || 
      order.orderNo.includes(searchKeyword.value) ||
      order.supplierName.includes(searchKeyword.value)
    
    const matchSupplier = !searchSupplier.value || order.supplierId.toString() === searchSupplier.value
    const matchStatus = !searchStatus.value || order.status === searchStatus.value
    
    return matchKeyword && matchSupplier && matchStatus
  })
  setTotal(filteredOrders.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchSupplier.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  currentOrder.value = null
  orderForm.value = {
    supplierId: '',
    items: [],
    expectedDate: '',
    remark: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: PurchaseOrder) => {
  currentOrder.value = row
  orderForm.value = {
    supplierId: row.supplierId.toString(),
    items: row.items.map(item => ({
      productName: item.productName,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price
    })),
    expectedDate: row.expectedDate || '',
    remark: row.remark || ''
  }
  dialogVisible.value = true
}

const handleView = (row: PurchaseOrder) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleDelete = (row: PurchaseOrder) => {
  const index = orders.value.findIndex(o => o.id === row.id)
  if (index > -1) {
    orders.value.splice(index, 1)
    handleSearch()
  }
}

const handleSubmit = () => {
  if (!orderForm.value.supplierId || orderForm.value.items.length === 0) {
    return
  }

  const supplier = supplierOptions.find(s => s.id.toString() === orderForm.value.supplierId)
  
  if (currentOrder.value) {
    const index = orders.value.findIndex(o => o.id === currentOrder.value!.id)
    if (index > -1) {
      orders.value[index] = {
        ...orders.value[index],
        supplierId: Number(orderForm.value.supplierId),
        supplierName: supplier?.name || '',
        expectedDate: orderForm.value.expectedDate,
        remark: orderForm.value.remark,
        items: orderForm.value.items.map((item, idx) => ({
          id: idx + 1,
          productId: idx + 1,
          ...item,
          receivedQuantity: 0
        })),
        totalAmount: orderForm.value.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
      }
    }
  } else {
    const newOrder: PurchaseOrder = {
      id: orders.value.length + 1,
      orderNo: `PO${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(orders.value.length + 1).padStart(3, '0')}`,
      supplierId: Number(orderForm.value.supplierId),
      supplierName: supplier?.name || '',
      totalAmount: orderForm.value.items.reduce((sum, item) => sum + item.quantity * item.price, 0),
      status: 'draft',
      createdAt: new Date().toLocaleString('zh-CN'),
      createdBy: '当前用户',
      expectedDate: orderForm.value.expectedDate,
      remark: orderForm.value.remark,
      items: orderForm.value.items.map((item, idx) => ({
        id: idx + 1,
        productId: idx + 1,
        ...item,
        receivedQuantity: 0
      }))
    }
    orders.value.unshift(newOrder)
  }
  
  dialogVisible.value = false
  handleSearch()
}

const handlePrint = (row: PurchaseOrder) => {
  console.log('打印采购订单:', row.orderNo)
}

const handleApprove = (row: PurchaseOrder) => {
  if (row.status === 'draft') {
    row.status = 'pending'
  } else if (row.status === 'pending') {
    row.status = 'approved'
  } else if (row.status === 'approved') {
    row.status = 'ordered'
  }
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已审批',
    ordered: '已下单',
    partial_arrival: '部分到货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return labels[status] || status
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    ordered: 'bg-indigo-100 text-indigo-800',
    partial_arrival: 'bg-orange-100 text-orange-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

const addItem = () => {
  orderForm.value.items.push({
    productName: '',
    quantity: 0,
    unit: '个',
    price: 0
  })
}

const removeItem = (index: number) => {
  orderForm.value.items.splice(index, 1)
}

const paginatedData = ref<PurchaseOrder[]>([])
const totalPages = ref(1)

onMounted(() => {
  loadOrders()
  handleSearch()
})

watch([page, pageSize, filteredOrders], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredOrders.value.slice(start, end)
  totalPages.value = Math.ceil(filteredOrders.value.length / pageSize.value)
}, { immediate: true })

    return { __jsx: () => (
<div className={"vs-s38m0o order-list"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >采购订单管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增订单 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>关键字</label>
<Input className={"w-56"} placeholder={"订单号/供应商名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>供应商</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-44"}><SelectValue placeholder={"全部供应商"} /></SelectTrigger>
<SelectContent >{(supplierOptions)?.map((supplier) => (<SelectItem key={supplier.id} value={supplier.id.toString()}>{supplier.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"pending"}>待审批</SelectItem>
<SelectItem value={"approved"}>已审批</SelectItem>
<SelectItem value={"ordered"}>已下单</SelectItem>
<SelectItem value={"partial_arrival"}>部分到货</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-36"}>订单号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>供应商</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-32"}>订单金额</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>商品数</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-64"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{row.orderNo}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.supplierName}</td>
<td className={"py-3 px-4 text-sm font-medium text-red-600"}>{formatCurrency(row.totalAmount)}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.items.length}
 种</td>
<td className={"py-3 px-4"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleApprove(row) }}><Check className={"w-4 h-4 mr-1"} />
 
{row.status === 'draft' ? '提交' : row.status === 'pending' ? '审批' : '下单'}</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handlePrint(row) }}><Printer className={"w-4 h-4 mr-1"} />
 打印 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => { pageSize.value = Number(v); setPage.value(1) }}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { setPage.value(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { setPage.value(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { setPage.value(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { setPage.value(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-3xl max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{currentOrder.value ? '编辑采购订单' : '新增采购订单'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>供应商 
<span className={"text-red-500"}>*</span></label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择供应商"} /></SelectTrigger>
<SelectContent >{(supplierOptions)?.map((supplier) => (<SelectItem key={supplier.id} value={supplier.id.toString()}>{supplier.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>预计到货日期</label>
<Input type={"date"} /></div></div>
<div className={"border-t pt-4"}><div className={"flex justify-between items-center mb-3"}><h4 className={"font-medium"}>订单商品明细</h4>
<Button size={"sm"} variant={"outline"} onClick={addItem}><Plus className={"w-4 h-4 mr-1"} />
 添加商品 </Button></div>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-2 px-3 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-28"}>数量</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>单位</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-28"}>单价</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-32"}>小计</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>操作</th></tr></thead>
<tbody >{(orderForm.value?.items)?.map((item, index) => (<tr className={"border-b border-gray-100"} key={index}><td className={"py-2 px-3"}><Input placeholder={"商品名称"} /></td>
<td className={"py-2 px-3"}><Input type={"number"} min={0} /></td>
<td className={"py-2 px-3"}><Input placeholder={"单位"} /></td>
<td className={"py-2 px-3"}><Input type={"number"} min={0} /></td>
<td className={"py-2 px-3 text-sm font-medium text-red-600"}>{formatCurrency(item.quantity * item.price)}</td>
<td className={"py-2 px-3"}><Button className={"h-8 w-8 text-red-500 hover:text-red-700"} variant={"ghost"} size={"icon"} onClick={(e) => { removeItem(index) }}><Trash2 className={"w-4 h-4"} /></Button></td></tr>))}</tbody></table></div>
<div className={"text-center py-8 text-gray-500"}> 暂无商品，请点击"添加商品"按钮 </div>
<div className={"flex justify-end mt-3 pt-3 border-t"}><div className={"text-sm"}><span className={"text-gray-500"}>订单总额：</span>
<span className={"text-lg font-semibold text-red-600"}>{formatCurrency(orderForm.value?.items.reduce((sum, item) => sum + item.quantity * item.price, 0))}</span></div></div></div>
<div className={"border-t pt-4"}><label className={"text-sm font-medium text-gray-700"}>备注</label>
<textarea className={"w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >订单详情</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-3 gap-4"}><div className={"space-y-2"}><div className={"text-sm text-gray-500"}>订单号</div>
<div className={"font-medium"}>{currentOrder.value?.orderNo}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>供应商</div>
<div className={"font-medium"}>{currentOrder.value?.supplierName}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>状态</div>
<Badge className={cn("", getStatusClass(currentOrder.value?.status))}>{getStatusLabel(currentOrder.value?.status)}</Badge></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>订单金额</div>
<div className={"font-medium text-red-600"}>{formatCurrency(currentOrder.value?.totalAmount)}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建人</div>
<div className={"font-medium"}>{currentOrder.value?.createdBy}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>创建时间</div>
<div className={"font-medium"}>{currentOrder.value?.createdAt}</div></div>
<div className={"space-y-2"}><div className={"text-sm text-gray-500"}>预计到货日期</div>
<div className={"font-medium"}>{currentOrder.value?.expectedDate || '-'}</div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-3"}>订单商品明细</h4>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-2 px-3 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>数量</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-20"}>单位</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>单价</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-24"}>已收货</th>
<th className={"py-2 px-3 text-left text-sm font-medium text-gray-600 w-32"}>小计</th></tr></thead>
<tbody >{(currentOrder.value?.items)?.map((item) => (<tr className={"border-b border-gray-100"} key={item.id}><td className={"py-2 px-3 text-sm text-gray-700"}>{item.productName}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{item.quantity}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{item.unit}</td>
<td className={"py-2 px-3 text-sm text-gray-700"}>{formatCurrency(item.price)}</td>
<td className={cn("py-2 px-3 text-sm font-medium", item.receivedQuantity >= item.quantity ? 'text-green-600' : 'text-blue-600')}>{item.receivedQuantity}</td>
<td className={"py-2 px-3 text-sm font-medium text-red-600"}>{formatCurrency(item.quantity * item.price)}</td></tr>))}</tbody></table></div></div>
<div className={"border-t pt-4"}><div className={"text-sm text-gray-500 mb-1"}>备注</div>
<div className={"text-sm text-gray-700"}>{currentOrder.value?.remark}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
