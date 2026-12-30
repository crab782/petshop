import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { Search, RefreshCw, Eye, Truck, XCircle, CheckCircle, FileText, DollarSign } from 'lucide-react'
import { toast } from 'sonner'
import { getOrders, getOrderById, cancelOrder, refundOrder, confirmReceiveOrder, type ProductOrder } from '@/api/order'

const statusMap: Record<string, string> = {
  pending: '待付款',
  paid: '已付款',
  shipping: '配送中',
  delivered: '已送达',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款',
}

const statusBadgeVariantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  paid: 'default',
  shipping: 'default',
  delivered: 'secondary',
  completed: 'default',
  cancelled: 'destructive',
  refunded: 'outline',
}

const OrderManage = () => {
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<ProductOrder[]>([])
  const [selectedOrder, setSelectedOrder] = useState<ProductOrder | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [refundDialogOpen, setRefundDialogOpen] = useState(false)
  const [refundReason, setRefundReason] = useState('')
  const [refundLoading, setRefundLoading] = useState(false)

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = {
        page: currentPage,
        pageSize,
      }
      if (searchKeyword) params.keyword = searchKeyword
      if (statusFilter) params.status = statusFilter
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate

      const response = await getOrders(params)
      setOrders(response.data.data || [])
      setTotal(response.data.total || 0)
    } catch (error: any) {
      console.error('加载订单列表失败:', error)
      toast.error(error.message || '加载订单列表失败')
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, searchKeyword, statusFilter, startDate, endDate])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const handleViewDetail = async (id: number) => {
    try {
      const response = await getOrderById(id)
      setSelectedOrder(response.data)
      setDetailDialogOpen(true)
    } catch (error: any) {
      toast.error(error.message || '加载订单详情失败')
    }
  }

  const handleCancelOrder = async () => {
    if (!selectedOrder) return

    setCancelLoading(true)
    try {
      await cancelOrder(selectedOrder.id)
      toast.success('取消订单成功')
      setCancelDialogOpen(false)
      void loadOrders()
    } catch (error: any) {
      toast.error(error.message || '取消订单失败')
    } finally {
      setCancelLoading(false)
    }
  }

  const handleRefundOrder = async () => {
    if (!selectedOrder) return

    setRefundLoading(true)
    try {
      await refundOrder(selectedOrder.id, refundReason)
      toast.success('退款申请成功')
      setRefundDialogOpen(false)
      void loadOrders()
    } catch (error: any) {
      toast.error(error.message || '退款申请失败')
    } finally {
      setRefundLoading(false)
    }
  }

  const handleConfirmReceive = async () => {
    if (!selectedOrder) return

    try {
      await confirmReceiveOrder(selectedOrder.id)
      toast.success('确认收货成功')
      setDetailDialogOpen(false)
      void loadOrders()
    } catch (error: any) {
      toast.error(error.message || '确认收货失败')
    }
  }

  const openRefundDialog = (order: ProductOrder) => {
    setSelectedOrder(order)
    setRefundDialogOpen(true)
  }

  const openCancelDialog = (order: ProductOrder) => {
    setSelectedOrder(order)
    setCancelDialogOpen(true)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  const formatCurrency = (amount: number) => {
    return `¥${amount.toFixed(2)}`
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>订单管理</CardTitle>
            <Button variant="outline" onClick={loadOrders} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* 筛选栏 */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex-1 min-w-64">
              <Input
                placeholder="订单编号/商品名称/用户名称"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadOrders()}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待付款</SelectItem>
                <SelectItem value="paid">已付款</SelectItem>
                <SelectItem value="shipping">配送中</SelectItem>
                <SelectItem value="delivered">已送达</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
                <SelectItem value="refunded">已退款</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-32"
              placeholder="开始日期"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-32"
              placeholder="结束日期"
            />
            <Button onClick={loadOrders} disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              搜索
            </Button>
          </div>

          {/* 表格 */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单编号</TableHead>
                <TableHead>用户</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>下单时间</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    暂无订单记录
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.orderNo}</TableCell>
                    <TableCell>{order.userName || order.userPhone || '-'}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {order.items?.[0]?.productName || '-'}
                      {order.items && order.items.length > 1 && (
                        <span className="text-xs text-muted-foreground ml-1">
                          +{order.items.length - 1}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(order.totalAmount || 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusBadgeVariantMap[order.status] || 'outline'}>
                        {statusMap[order.status] || order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetail(order.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {order.status === 'pending' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openCancelDialog(order)}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {order.status === 'paid' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openRefundDialog(order)}
                          >
                            <DollarSign className="w-4 h-4" />
                          </Button>
                        )}
                        {order.status === 'delivered' && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={handleConfirmReceive}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {order.status === 'shipping' && (
                          <Button
                            variant="outline"
                            size="sm"
                          >
                            <Truck className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* 分页 */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              共 {total} 条记录，第 {currentPage} 页 / 共 {Math.ceil(total / pageSize)} 页
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage * pageSize >= total}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 详情对话框 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>订单详情</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>订单编号</Label>
                  <div className="mt-1 font-medium">{selectedOrder.orderNo}</div>
                </div>
                <div>
                  <Label>状态</Label>
                  <div className="mt-1">
                    <Badge variant={statusBadgeVariantMap[selectedOrder.status] || 'outline'}>
                      {statusMap[selectedOrder.status] || selectedOrder.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label>用户</Label>
                  <div className="mt-1">{selectedOrder.userName || selectedOrder.userPhone || '-'}</div>
                </div>
                <div>
                  <Label>下单时间</Label>
                  <div className="mt-1">{formatDate(selectedOrder.createdAt)}</div>
                </div>
              </div>

              <div>
                <Label>商品列表</Label>
                <div className="mt-2 space-y-2">
                  {selectedOrder.items?.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-2 border rounded">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatCurrency(item.price)} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-medium">
                        {formatCurrency(item.subtotal || item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>商品总额</Label>
                  <div className="mt-1 font-medium">
                    {formatCurrency(selectedOrder.productTotal || 0)}
                  </div>
                </div>
                <div>
                  <Label>运费</Label>
                  <div className="mt-1 font-medium">
                    {formatCurrency(selectedOrder.shippingFee || 0)}
                  </div>
                </div>
                <div>
                  <Label>优惠</Label>
                  <div className="mt-1 font-medium text-green-600">
                    -{formatCurrency(selectedOrder.discount || 0)}
                  </div>
                </div>
                <div>
                  <Label>实付金额</Label>
                  <div className="mt-1 font-medium text-lg text-primary">
                    {formatCurrency(selectedOrder.totalAmount || 0)}
                  </div>
                </div>
              </div>

              {selectedOrder.shippingAddress && (
                <div>
                  <Label>收货地址</Label>
                  <div className="mt-1 p-3 bg-muted rounded">
                    {selectedOrder.shippingAddress}
                  </div>
                </div>
              )}

              {selectedOrder.remark && (
                <div>
                  <Label>备注</Label>
                  <div className="mt-1 p-3 bg-muted rounded">
                    {selectedOrder.remark}
                  </div>
                </div>
              )}

              {selectedOrder.paidAt && (
                <div>
                  <Label>付款时间</Label>
                  <div className="mt-1">{formatDate(selectedOrder.paidAt)}</div>
                </div>
              )}

              {selectedOrder.shippingTime && (
                <div>
                  <Label>发货时间</Label>
                  <div className="mt-1">{formatDate(selectedOrder.shippingTime)}</div>
                </div>
              )}

              {selectedOrder.deliveredAt && (
                <div>
                  <Label>送达时间</Label>
                  <div className="mt-1">{formatDate(selectedOrder.deliveredAt)}</div>
                </div>
              )}

              {selectedOrder.completedAt && (
                <div>
                  <Label>完成时间</Label>
                  <div className="mt-1">{formatDate(selectedOrder.completedAt)}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {selectedOrder?.status === 'pending' && (
              <Button variant="destructive" onClick={() => { setDetailDialogOpen(false); openCancelDialog(selectedOrder) }}>
                取消订单
              </Button>
            )}
            {selectedOrder?.status === 'paid' && (
              <Button variant="outline" onClick={() => { setDetailDialogOpen(false); openRefundDialog(selectedOrder) }}>
                申请退款
              </Button>
            )}
            {selectedOrder?.status === 'delivered' && (
              <Button onClick={handleConfirmReceive}>
                确认收货
              </Button>
            )}
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 取消订单对话框 */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>取消订单</DialogTitle>
            <DialogDescription>
              确定要取消此订单吗？此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              再想想
            </Button>
            <Button variant="destructive" onClick={handleCancelOrder} disabled={cancelLoading}>
              {cancelLoading ? '处理中...' : '确认取消'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 退款对话框 */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>申请退款</DialogTitle>
            <DialogDescription>
              请输入退款原因
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>退款原因</Label>
              <Input
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="请输入退款原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleRefundOrder} disabled={!refundReason || refundLoading}>
              {refundLoading ? '处理中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default OrderManage
