import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Inbox,
  Loader2,
  Search,
  Eye,
  CreditCard,
  XCircle,
  RotateCcw,
  CheckCircle2,
  Package,
} from 'lucide-react'
import {
  getOrders,
  cancelOrder,
  confirmReceiveOrder,
  refundOrder,
  type OrderDetail,
} from '@/api/order'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog'
import DataPagination from '@/components/business/DataPagination'
import { formatCurrency, formatDate } from '@/utils/format'

const PAGE_SIZE = 10

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  pending: { label: '待支付', className: 'bg-amber-100 text-amber-700' },
  paid: { label: '已支付', className: 'bg-blue-100 text-blue-700' },
  shipped: { label: '已发货', className: 'bg-indigo-100 text-indigo-700' },
  delivered: { label: '已送达', className: 'bg-cyan-100 text-cyan-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
  refunded: { label: '已退款', className: 'bg-purple-100 text-purple-700' },
  refunding: { label: '退款中', className: 'bg-orange-100 text-orange-700' },
}

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' },
  ...Object.entries(STATUS_MAP).map(([value, item]) => ({ value, label: item.label })),
]

export default function UserOrdersPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<OrderDetail[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [keyword, setKeyword] = useState('')
  const [cancelTarget, setCancelTarget] = useState<OrderDetail | null>(null)
  const [refundTarget, setRefundTarget] = useState<OrderDetail | null>(null)
  const [reason, setReason] = useState('')
  const [acting, setActing] = useState(false)

  const loadOrders = async (
    targetPage = page,
    targetStatus = status,
    targetKeyword = keyword
  ) => {
    setLoading(true)
    try {
      const res = await getOrders({
        page: targetPage,
        pageSize: PAGE_SIZE,
        status: targetStatus || undefined,
        keyword: targetKeyword.trim() || undefined,
      })
      const data = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
      setOrders(data as unknown as OrderDetail[])
      setTotal(Number(res?.total) || data.length)
    } catch {
      toast.error('订单列表加载失败')
      setOrders([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadOrders()
  }, [page])

  const handleSearch = () => {
    if (page !== 1) setPage(1)
    else void loadOrders(1, status, keyword)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
    void loadOrders(1, value, keyword)
  }

  const handleCancel = async () => {
    if (!cancelTarget) return
    setActing(true)
    try {
      await cancelOrder(cancelTarget.id)
      toast.success('订单已取消')
      setCancelTarget(null)
      void loadOrders()
    } catch {
      toast.error('取消订单失败')
    } finally {
      setActing(false)
    }
  }

  const handleConfirmReceive = async (order: OrderDetail) => {
    setActing(true)
    try {
      await confirmReceiveOrder(order.id)
      toast.success('已确认收货')
      void loadOrders()
    } catch {
      toast.error('确认收货失败')
    } finally {
      setActing(false)
    }
  }

  const handleRefund = async () => {
    if (!refundTarget) return
    if (!reason.trim()) {
      toast.warning('请填写退款原因')
      return
    }
    setActing(true)
    try {
      await refundOrder(refundTarget.id, reason.trim())
      toast.success('退款申请已提交')
      setRefundTarget(null)
      setReason('')
      void loadOrders()
    } catch {
      toast.error('退款申请提交失败')
    } finally {
      setActing(false)
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 m-0">我的订单</h1>
          <p className="text-sm text-gray-500 mt-1">查看订单状态、支付、确认收货与退款</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/user/appointments')}>
          <Package className="w-4 h-4 mr-1" />我的预约
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="border rounded-md h-10 px-3 text-sm bg-white min-w-[140px]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="flex-1 min-w-[200px] flex gap-2">
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索订单号或商品名称"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button variant="outline" onClick={handleSearch}>
              <Search className="w-4 h-4 mr-1" />搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Inbox className="w-12 h-12 mb-3 opacity-40" />
            <div>暂无订单</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/services/list')}>
              去逛逛
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const statusInfo = STATUS_MAP[order.status] || {
              label: order.status || '未知',
              className: 'bg-gray-100 text-gray-600',
            }
            const items = Array.isArray(order.items) && order.items.length > 0
              ? order.items
              : (order.productName ? [{
                  productId: order.productId,
                  productName: order.productName,
                  productImage: order.productImage,
                  quantity: Number(order.quantity ?? 1),
                  price: Number(order.totalPrice ?? order.totalAmount ?? 0),
                }] : [])
            return (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b">
                    <div className="text-sm text-gray-500">
                      订单号：<span className="text-gray-800">{order.orderNo || '-'}</span>
                      <span className="ml-4">{formatDate(order.createTime, 'YYYY-MM-DD HH:mm')}</span>
                    </div>
                    <Badge className={statusInfo.className}>{statusInfo.label}</Badge>
                  </div>

                  <div className="py-3 space-y-2">
                    {items.length === 0 ? (
                      <div className="text-sm text-gray-400">订单商品信息暂不可用</div>
                    ) : (
                      items.map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                            {item.productImage ? (
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xl">🦴</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-gray-800 truncate">{item.productName}</div>
                            <div className="text-xs text-gray-400">
                              {formatCurrency(Number(item.price) || 0)} × {item.quantity}
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            {formatCurrency(Number(item.subtotal ?? (item.price || 0) * (item.quantity || 0)) || 0)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
                    <div className="text-sm text-gray-600">
                      共 {items.reduce((sum, item) => sum + (item.quantity || 0), 0)} 件商品，实付：
                      <span className="text-red-500 font-bold ml-1">
                        {formatCurrency(Number(order.totalPrice) || 0)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/user/orders/detail/${order.id}`)}>
                        <Eye className="w-3.5 h-3.5 mr-1" />详情
                      </Button>
                      {order.status === 'pending' && (
                        <>
                          <Button size="sm" onClick={() => navigate(`/user/pay?orderId=${order.id}`)}>
                            <CreditCard className="w-3.5 h-3.5 mr-1" />去支付
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setCancelTarget(order)}>
                            <XCircle className="w-3.5 h-3.5 mr-1" />取消订单
                          </Button>
                        </>
                      )}
                      {['paid', 'shipped', 'delivered'].includes(order.status) && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setRefundTarget(order)}>
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />申请退款
                          </Button>
                          {order.status !== 'paid' && (
                            <Button size="sm" onClick={() => handleConfirmReceive(order)} disabled={acting}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />确认收货
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {total > PAGE_SIZE && (
            <div className="flex justify-center pt-2">
              <DataPagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </div>
          )}
        </div>
      )}

      <Dialog open={!!cancelTarget} onOpenChange={(open) => !open && setCancelTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>取消订单</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">确认取消订单「{cancelTarget?.orderNo}」吗？</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              再想想
            </Button>
            <Button variant="destructive" onClick={handleCancel} disabled={acting}>
              {acting ? '取消中...' : '确认取消'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!refundTarget}
        onOpenChange={(open) => {
          if (!open) {
            setRefundTarget(null)
            setReason('')
          }
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>申请退款</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">请填写退款原因，商家将在审核后处理。</p>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="退款原因" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundTarget(null)}>
              取消
            </Button>
            <Button onClick={handleRefund} disabled={acting}>
              {acting ? '提交中...' : '提交申请'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
