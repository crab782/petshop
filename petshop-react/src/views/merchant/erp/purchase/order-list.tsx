import { useState, useEffect, useMemo , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { Plus, Edit, Trash2, Eye, Printer, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'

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

const PurchaseOrderList = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<PurchaseOrder | null>(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchSupplier, setSearchSupplier] = useState('')
  const [searchStatus, setSearchStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [orderForm, setOrderForm] = useState({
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
    const mockOrders: PurchaseOrder[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      orderNo: `PO202605${String(i + 1).padStart(3, '0')}`,
      supplierId: Math.floor(Math.random() * 5) + 1,
      supplierName: supplierOptions[Math.floor(Math.random() * 5)].name,
      totalAmount: Math.floor(Math.random() * 50000) + 5000,
      status: ['draft', 'pending', 'approved', 'ordered', 'partial_arrival', 'completed'][Math.floor(Math.random() * 6)] as any,
      createdAt: `2026-05-${String(i + 1).padStart(2, '0')} 10:30`,
      createdBy: ['张三', '李四', '王五'][Math.floor(Math.random() * 3)],
      expectedDate: `2026-05-${String(i + 11).padStart(2, '0')}`,
      items: Array.from({ length: Math.floor(Math.random() * 3) + 1 }, (_, j) => ({
        id: j + 1,
        productId: j + 1,
        productName: `商品${j + 1}`,
        quantity: Math.floor(Math.random() * 100) + 10,
        price: Math.floor(Math.random() * 500) + 50,
        receivedQuantity: 0,
        unit: '件'
      }))
    }))
    setOrders(mockOrders)
    setTotal(mockOrders.length)
  }
  const loadOrdersRef = useRef(loadOrders)
  loadOrdersRef.current = loadOrders

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchKeyword = !searchKeyword || 
        order.orderNo.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        order.supplierName.toLowerCase().includes(searchKeyword.toLowerCase())
      const matchSupplier = !searchSupplier || order.supplierId.toString() === searchSupplier
      const matchStatus = !searchStatus || order.status === searchStatus
      return matchKeyword && matchSupplier && matchStatus
    })
  }, [orders, searchKeyword, searchSupplier, searchStatus])

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredOrders.slice(start, start + pageSize)
  }, [filteredOrders, page, pageSize])

  const totalPages = Math.ceil(filteredOrders.length / pageSize)

  const handleSearch = () => {
    setPage(1)
  }

  const handleReset = () => {
    setSearchKeyword('')
    setSearchSupplier('')
    setSearchStatus('')
    setPage(1)
  }

  const handleAdd = () => {
    setCurrentOrder(null)
    setOrderForm({
      supplierId: '',
      items: [],
      expectedDate: '',
      remark: ''
    })
    setDialogVisible(true)
  }

  const handleEdit = (row: PurchaseOrder) => {
    setCurrentOrder(row)
    setOrderForm({
      supplierId: row.supplierId.toString(),
      items: row.items.map(item => ({
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price
      })),
      expectedDate: row.expectedDate || '',
      remark: row.remark || ''
    })
    setDialogVisible(true)
  }

  const handleView = (row: PurchaseOrder) => {
    setCurrentOrder(row)
    setDetailVisible(true)
  }

  const handleDelete = (row: PurchaseOrder) => {
    setOrders(orders.filter(o => o.id !== row.id))
    toast.success('删除成功')
  }

  const handleSubmit = () => {
    if (!orderForm.supplierId || orderForm.items.length === 0) {
      toast.error('请填写完整信息')
      return
    }

    const supplier = supplierOptions.find(s => s.id.toString() === orderForm.supplierId)
    const totalAmount = orderForm.items.reduce((sum, item) => sum + item.quantity * item.price, 0)

    if (currentOrder) {
      setOrders(orders.map(o => 
        o.id === currentOrder.id ? {
          ...o,
          supplierId: Number(orderForm.supplierId),
          supplierName: supplier?.name || '',
          expectedDate: orderForm.expectedDate,
          remark: orderForm.remark,
          totalAmount
        } : o
      ))
      toast.success('更新成功')
    } else {
      const newOrder: PurchaseOrder = {
        id: orders.length + 1,
        orderNo: `PO${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(orders.length + 1).padStart(3, '0')}`,
        supplierId: Number(orderForm.supplierId),
        supplierName: supplier?.name || '',
        totalAmount,
        status: 'draft',
        createdAt: new Date().toLocaleString('zh-CN'),
        createdBy: '当前用户',
        expectedDate: orderForm.expectedDate,
        remark: orderForm.remark,
        items: orderForm.items.map((item, idx) => ({
          id: idx + 1,
          productId: idx + 1,
          ...item,
          receivedQuantity: 0
        }))
      }
      setOrders([newOrder, ...orders])
      toast.success('添加成功')
    }
    
    setDialogVisible(false)
  }

  const handleApprove = (row: PurchaseOrder) => {
    const statusFlow: Record<string, string> = {
      draft: 'pending',
      pending: 'approved',
      approved: 'ordered'
    }
    if (statusFlow[row.status]) {
      setOrders(orders.map(o => o.id === row.id ? { ...o, status: statusFlow[row.status] as any } : o))
      toast.success('操作成功')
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

  const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`

  const addItem = () => {
    setOrderForm({
      ...orderForm,
      items: [...orderForm.items, { productName: '', quantity: 0, unit: '个', price: 0 }]
    })
  }

  const removeItem = (index: number) => {
    setOrderForm({
      ...orderForm,
      items: orderForm.items.filter((_, i) => i !== index)
    })
  }

  useEffect(() => {
    loadOrdersRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>采购订单管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              新增订单
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4 mb-4">
            <div className="flex flex-col gap-1.5">
              <Label>关键字</Label>
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="订单号/供应商名称"
                className="w-56"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>供应商</Label>
              <Select value={searchSupplier} onValueChange={setSearchSupplier}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="全部供应商" />
                </SelectTrigger>
                <SelectContent>
                  {supplierOptions.map(supplier => (
                    <SelectItem key={supplier.id} value={supplier.id.toString()}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>状态</Label>
              <Select value={searchStatus} onValueChange={setSearchStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="pending">待审批</SelectItem>
                  <SelectItem value="approved">已审批</SelectItem>
                  <SelectItem value="ordered">已下单</SelectItem>
                  <SelectItem value="partial_arrival">部分到货</SelectItem>
                  <SelectItem value="completed">已完成</SelectItem>
                  <SelectItem value="cancelled">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}>搜索</Button>
              <Button variant="outline" onClick={handleReset}>重置</Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-36">订单号</TableHead>
                <TableHead>供应商</TableHead>
                <TableHead className="w-32">订单金额</TableHead>
                <TableHead className="w-24">商品数</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">创建时间</TableHead>
                <TableHead className="w-64">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.orderNo}</TableCell>
                  <TableCell>{row.supplierName}</TableCell>
                  <TableCell className="font-medium text-red-600">{formatCurrency(row.totalAmount)}</TableCell>
                  <TableCell>{row.items.length} 种</TableCell>
                  <TableCell>
                    <Badge className={getStatusClass(row.status)}>
                      {getStatusLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{row.createdAt}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleView(row)}>
                        <Eye className="w-4 h-4 mr-1" />
                        详情
                      </Button>
                      {row.status === 'draft' && (
                        <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="w-4 h-4 mr-1" />
                          编辑
                        </Button>
                      )}
                      {['draft', 'pending', 'approved'].includes(row.status) && (
                        <Button variant="outline" size="sm" onClick={() => handleApprove(row)}>
                          <Check className="w-4 h-4 mr-1" />
                          {row.status === 'draft' ? '提交' : row.status === 'pending' ? '审批' : '下单'}
                        </Button>
                      )}
                      {row.status !== 'draft' && (
                        <Button variant="outline" size="sm" onClick={() => handleView(row)}>
                          <Printer className="w-4 h-4 mr-1" />
                          打印
                        </Button>
                      )}
                      {row.status === 'draft' && (
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(row)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          删除
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {total > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>共 {total} 条</span>
                <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1) }}>
                  <SelectTrigger className="w-[70px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span>条/页</span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === 1} onClick={() => setPage(1)}>
                  <ChevronLeft className="h-4 w-4 rotate-180" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === 1} onClick={() => setPage(prev => prev - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-3 text-sm">{page} / {totalPages}</span>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === totalPages} onClick={() => setPage(prev => prev + 1)}>
                  <ChevronLeft className="h-4 w-4 rotate-180" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === totalPages} onClick={() => setPage(totalPages)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{currentOrder ? '编辑采购订单' : '新增采购订单'}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>供应商 <span className="text-red-500">*</span></Label>
                <Select value={orderForm.supplierId} onValueChange={(v) => setOrderForm(prev => ({ ...prev, supplierId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择供应商" />
                  </SelectTrigger>
                  <SelectContent>
                    {supplierOptions.map(supplier => (
                      <SelectItem key={supplier.id} value={supplier.id.toString()}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>预计到货日期</Label>
                <Input type="date" value={orderForm.expectedDate} onChange={(e) => setOrderForm(prev => ({ ...prev, expectedDate: e.target.value }))} />
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">订单商品明细</h4>
                <Button size="sm" variant="outline" onClick={addItem}>
                  <Plus className="w-4 h-4 mr-1" />
                  添加商品
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>商品名称</TableHead>
                    <TableHead className="w-28">数量</TableHead>
                    <TableHead className="w-20">单位</TableHead>
                    <TableHead className="w-28">单价</TableHead>
                    <TableHead className="w-32">小计</TableHead>
                    <TableHead className="w-20">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderForm.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Input value={item.productName} onChange={(e) => {
                          const newItems = [...orderForm.items]
                          newItems[index].productName = e.target.value
                          setOrderForm(prev => ({ ...prev, items: newItems }))
                        }} placeholder="商品名称" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" value={item.quantity} onChange={(e) => {
                          const newItems = [...orderForm.items]
                          newItems[index].quantity = parseInt(e.target.value) || 0
                          setOrderForm(prev => ({ ...prev, items: newItems }))
                        }} />
                      </TableCell>
                      <TableCell>
                        <Input value={item.unit} onChange={(e) => {
                          const newItems = [...orderForm.items]
                          newItems[index].unit = e.target.value
                          setOrderForm(prev => ({ ...prev, items: newItems }))
                        }} placeholder="单位" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" value={item.price} onChange={(e) => {
                          const newItems = [...orderForm.items]
                          newItems[index].price = parseInt(e.target.value) || 0
                          setOrderForm(prev => ({ ...prev, items: newItems }))
                        }} />
                      </TableCell>
                      <TableCell className="font-medium text-red-600">
                        {formatCurrency(item.quantity * item.price)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => removeItem(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {orderForm.items.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  暂无商品，请点击"添加商品"按钮
                </div>
              )}
              {orderForm.items.length > 0 && (
                <div className="flex justify-end mt-3 pt-3 border-t">
                  <div className="text-sm">
                    <span className="text-gray-500">订单总额：</span>
                    <span className="text-lg font-semibold text-red-600">
                      {formatCurrency(orderForm.items.reduce((sum, item) => sum + item.quantity * item.price, 0))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <Label>备注</Label>
              <textarea 
                value={orderForm.remark}
                onChange={(e) => setOrderForm(prev => ({ ...prev, remark: e.target.value }))}
                className="w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                placeholder="请输入备注"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PurchaseOrderList
