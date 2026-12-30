import { useState, useEffect, useMemo , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { Checkbox } from '@/components/ui/Checkbox'
import { Alert, AlertDescription } from '@/components/ui/Alert'
import { Search, Eye, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'

interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  status: 'ordered' | 'partial_arrival' | 'completed'
  items: OrderItem[]
  arrivalDate?: string
  remark?: string
  createdAt: string
}

interface OrderItem {
  id: number
  productId: number
  productName: string
  quantity: number
  price: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unit: string
}

interface CheckItem {
  itemId: number
  receivedQuantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
  unqualifiedReason?: string
}

const PurchaseCheck = () => {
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

  const [checkForm, setCheckForm] = useState({
    qualityCheck: [] as string[],
    quantityCheck: false,
    remark: '',
    items: [] as CheckItem[]
  })

  const qualityCheckOptions = [
    { label: '包装完好', value: 'packaging_good' },
    { label: '标签清晰', value: 'label_clear' },
    { label: '生产日期清晰', value: 'production_date_clear' },
    { label: '保质期正常', value: 'expiry_date_normal' },
    { label: '无破损', value: 'no_damage' },
    { label: '无变质', value: 'no_spoilage' }
  ]

  const loadOrders = async () => {
    const mockOrders: PurchaseOrder[] = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      orderNo: `PO202605${String(i + 1).padStart(3, '0')}`,
      supplierId: Math.floor(Math.random() * 5) + 1,
      supplierName: `供应商${i + 1}`,
      totalAmount: Math.floor(Math.random() * 50000) + 5000,
      status: ['ordered', 'partial_arrival'][Math.floor(Math.random() * 2)] as any,
      createdAt: `2026-05-${String(i + 1).padStart(2, '0')} 10:30`,
      arrivalDate: `2026-05-${String(i + 11).padStart(2, '0')}`,
      items: Array.from({ length: Math.floor(Math.random() * 3) + 2 }, (_, j) => ({
        id: j + 1,
        productId: j + 1,
        productName: `商品${j + 1}`,
        quantity: Math.floor(Math.random() * 100) + 10,
        price: Math.floor(Math.random() * 500) + 50,
        receivedQuantity: 0,
        qualifiedQuantity: 0,
        unqualifiedQuantity: 0,
        unit: '件'
      }))
    }))
    setOrders(mockOrders)
    setTotal(mockOrders.length)
  }
  const loadOrdersRef = useRef(loadOrders)
  loadOrdersRef.current = loadOrders

  const filteredOrders = useMemo(() => {
    const pendingCheckOrders = orders.filter(o => ['ordered', 'partial_arrival'].includes(o.status))
    return pendingCheckOrders.filter(order => {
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

  const handleCheck = (row: PurchaseOrder) => {
    setCurrentOrder(row)
    setCheckForm({
      qualityCheck: [],
      quantityCheck: false,
      remark: '',
      items: row.items.map(item => ({
        itemId: item.id,
        receivedQuantity: item.quantity - item.receivedQuantity,
        qualifiedQuantity: 0,
        unqualifiedQuantity: 0,
        unqualifiedReason: ''
      }))
    })
    setDialogVisible(true)
  }

  const handleView = (row: PurchaseOrder) => {
    setCurrentOrder(row)
    setDetailVisible(true)
  }

  const handleSubmitCheck = async () => {
    if (checkForm.qualityCheck.length === 0) {
      toast.error('请完成质量检验')
      return
    }

    if (!checkForm.quantityCheck) {
      toast.error('请确认数量核对')
      return
    }

    if (currentOrder) {
      const updatedOrders = orders.map(o => {
        if (o.id === currentOrder.id) {
          const updatedItems = o.items.map((item, index) => {
            const checkItem = checkForm.items[index]
            return {
              ...item,
              receivedQuantity: item.receivedQuantity + checkItem.receivedQuantity,
              qualifiedQuantity: item.qualifiedQuantity + checkItem.qualifiedQuantity,
              unqualifiedQuantity: item.unqualifiedQuantity + checkItem.unqualifiedQuantity
            }
          })
          
          const allReceived = checkForm.items.every((item, index) => 
            item.receivedQuantity >= (o.items[index].quantity - o.items[index].receivedQuantity)
          )
          
          return {
            ...o,
            items: updatedItems,
            status: allReceived ? 'completed' as const : 'partial_arrival' as const,
            remark: checkForm.remark,
            arrivalDate: new Date().toLocaleDateString('zh-CN')
          }
        }
        return o
      })
      
      setOrders(updatedOrders)
      toast.success('验收成功')
    }
    
    setDialogVisible(false)
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      ordered: '待验收',
      partial_arrival: '部分验收',
      completed: '已验收'
    }
    return labels[status] || status
  }

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      ordered: 'bg-yellow-100 text-yellow-800',
      partial_arrival: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800'
    }
    return classes[status] || 'bg-gray-100 text-gray-800'
  }

  const getReceptionRate = (order: PurchaseOrder) => {
    const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0)
    const receivedQuantity = order.items.reduce((sum, item) => sum + item.receivedQuantity, 0)
    if (totalQuantity === 0) return 0
    return Math.round((receivedQuantity / totalQuantity) * 100)
  }

  const updateItemQuantities = (index: number) => {
    const items = [...checkForm.items]
    const item = items[index]
    if (item.qualifiedQuantity + item.unqualifiedQuantity > item.receivedQuantity) {
      item.unqualifiedQuantity = item.receivedQuantity - item.qualifiedQuantity
    }
    setCheckForm(prev => ({ ...prev, items }))
  }

  useEffect(() => {
    loadOrdersRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>采购验收管理</CardTitle>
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
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>供应商</Label>
              <Select value={searchSupplier} onValueChange={setSearchSupplier}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="全部供应商" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">供应商 1</SelectItem>
                  <SelectItem value="2">供应商 2</SelectItem>
                  <SelectItem value="3">供应商 3</SelectItem>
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
                  <SelectItem value="ordered">待验收</SelectItem>
                  <SelectItem value="partial_arrival">部分验收</SelectItem>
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
                <TableHead className="w-32">到货日期</TableHead>
                <TableHead className="w-44">验收进度</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">创建时间</TableHead>
                <TableHead className="w-52">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.orderNo}</TableCell>
                  <TableCell>{row.supplierName}</TableCell>
                  <TableCell>{row.arrivalDate || '未定'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${row.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'}`}
                          style={{ width: `${getReceptionRate(row)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-10">{getReceptionRate(row)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusClass(row.status)}>
                      {getStatusLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{row.createdAt}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {row.status !== 'completed' && (
                        <Button size="sm" onClick={() => handleCheck(row)}>
                          <Check className="w-4 h-4 mr-1" />
                          验收
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleView(row)}>
                        <Eye className="w-4 h-4 mr-1" />
                        详情
                      </Button>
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>采购验收</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {currentOrder && (
              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription>
                  <p><strong>订单号：</strong>{currentOrder.orderNo}</p>
                  <p><strong>供应商：</strong>{currentOrder.supplierName}</p>
                  <p>请对照订单商品进行质量检验和数量核对</p>
                </AlertDescription>
              </Alert>
            )}

            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">质量检验</h4>
              <div className="grid grid-cols-3 gap-2">
                {qualityCheckOptions.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox 
                      checked={checkForm.qualityCheck.includes(option.value)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setCheckForm(prev => ({ ...prev, qualityCheck: [...checkForm.qualityCheck, option.value] }))
                        } else {
                          setCheckForm(prev => ({ ...prev, qualityCheck: checkForm.qualityCheck.filter(v => v !== option.value) }))
                        }
                      }}
                    />
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">数量核对</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>商品名称</TableHead>
                    <TableHead className="w-20">单位</TableHead>
                    <TableHead className="w-24">订购数量</TableHead>
                    <TableHead className="w-24">已收数量</TableHead>
                    <TableHead className="w-28">本次收货</TableHead>
                    <TableHead className="w-28">合格数量</TableHead>
                    <TableHead className="w-28">不合格数量</TableHead>
                    <TableHead>不合格原因</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {checkForm.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{currentOrder?.items[index]?.productName}</TableCell>
                      <TableCell>{currentOrder?.items[index]?.unit}</TableCell>
                      <TableCell>{currentOrder?.items[index]?.quantity}</TableCell>
                      <TableCell>{currentOrder?.items[index]?.receivedQuantity}</TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          value={item.receivedQuantity} 
                          onChange={(e) => {
                            const items = [...checkForm.items]
                            items[index].receivedQuantity = parseInt(e.target.value) || 0
                            setCheckForm(prev => ({ ...prev, items }))
                            updateItemQuantities(index)
                          }} 
                          className="w-24" 
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          value={item.qualifiedQuantity} 
                          onChange={(e) => {
                            const items = [...checkForm.items]
                            items[index].qualifiedQuantity = parseInt(e.target.value) || 0
                            setCheckForm(prev => ({ ...prev, items }))
                            updateItemQuantities(index)
                          }} 
                          className="w-24" 
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          value={item.unqualifiedQuantity} 
                          disabled 
                          className="w-24" 
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          value={item.unqualifiedReason} 
                          onChange={(e) => {
                            const items = [...checkForm.items]
                            items[index].unqualifiedReason = e.target.value
                            setCheckForm(prev => ({ ...prev, items }))
                          }} 
                          placeholder="不合格原因" 
                          disabled={item.unqualifiedQuantity === 0} 
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="border-t pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox 
                  checked={checkForm.quantityCheck}
                  onCheckedChange={(checked) => setCheckForm(prev => ({ ...prev, quantityCheck: checked as boolean }))}
                />
                <span className="text-sm">我已核对实物数量与记录一致</span>
              </label>
            </div>

            <div className="border-t pt-4">
              <Label>验收备注</Label>
              <textarea 
                value={checkForm.remark}
                onChange={(e) => setCheckForm(prev => ({ ...prev, remark: e.target.value }))}
                className="w-full min-h-[80px] px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                placeholder="请输入验收备注"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmitCheck}>提交验收</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PurchaseCheck
