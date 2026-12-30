import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Check, X, Search, RefreshCw, AlertCircle } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Label } from '@/components/ui/Label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { getMerchantAppointments, updateAppointmentStatus } from '@/api/merchant'

interface MerchantOrderRow {
  id: number
  userId: number
  userName: string
  serviceId: number
  serviceName: string
  merchantId: number
  appointmentTime: string
  status: string
  notes?: string
  totalPrice: number
  orderType?: 'live_pet' | 'regular'
  petName?: string
  breedName?: string
  deliveryMethod?: string
  remark?: string
}

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
]

const orderTypeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'live_pet', label: '活体宠物' },
  { value: 'regular', label: '普通商品' },
]

const statusTypeMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  confirmed: 'default',
  completed: 'secondary',
  cancelled: 'secondary',
}
const statusTextMap: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消',
}
const statusClassMap: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
  confirmed: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  completed: 'bg-green-100 text-green-800 hover:bg-green-100',
  cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
}
const deliveryMethodMap: Record<string, string> = {
  logistics: '专用物流',
  pickup: '门店自提',
  express: '快递配送',
}

export default function MerchantOrdersPage() {
  const [orders, setOrders] = useState<MerchantOrderRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [orderTypeFilter, setOrderTypeFilter] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<MerchantOrderRow | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string
    message: string
    onConfirm: () => Promise<void>
  } | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedKeyword(keyword), 300)
    return () => window.clearTimeout(timer)
  }, [keyword])

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getMerchantAppointments()
      setOrders((data || []) as unknown as MerchantOrderRow[])
    } catch {
      setError('加载失败，请重试')
      toast.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void fetchOrders() }, [fetchOrders])

  const filteredOrders = useMemo(() => {
    let result = orders
    if (statusFilter !== 'all') result = result.filter((order) => order.status === statusFilter)
    if (orderTypeFilter !== 'all') result = result.filter((order) => (order.orderType || 'regular') === orderTypeFilter)
    if (debouncedKeyword) {
      const kw = debouncedKeyword.toLowerCase()
      result = result.filter((order) =>
        order.id.toString().includes(kw) ||
        order.userName?.toLowerCase().includes(kw) ||
        order.serviceName?.toLowerCase().includes(kw) ||
        (order.breedName || '').toLowerCase().includes(kw)
      )
    }
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start)
      const endDate = new Date(dateRange.end)
      endDate.setHours(23, 59, 59, 999)
      result = result.filter((order) => {
        const orderDate = new Date(order.appointmentTime)
        return orderDate >= startDate && orderDate <= endDate
      })
    }
    return result
  }, [orders, statusFilter, orderTypeFilter, debouncedKeyword, dateRange])

  const filterKey = `${statusFilter}|${orderTypeFilter}|${debouncedKeyword}|${dateRange.start}|${dateRange.end}`
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey)
    setPage(1)
  }

  const paginatedOrders = useMemo(
    () => filteredOrders.slice((page - 1) * pageSize, page * pageSize),
    [filteredOrders, page, pageSize]
  )

  const updateStatus = async (orderId: number, status: string, rejectReason?: string) => {
    setUpdating(true)
    try {
      const result = rejectReason === undefined
        ? await updateAppointmentStatus(orderId, status)
        : await updateAppointmentStatus(orderId, status, rejectReason)
      if (result) {
        setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)))
        return true
      }
      return false
    } finally {
      setUpdating(false)
    }
  }

  const showConfirmDialog = (title: string, message: string, onConfirm: () => Promise<void>) =>
    setConfirmDialog({ title, message, onConfirm })

  const handleConfirmConfirm = async () => {
    if (confirmDialog) {
      await confirmDialog.onConfirm()
      setConfirmDialog(null)
    }
  }

  const handleConfirm = (row: MerchantOrderRow) =>
    showConfirmDialog('确认订单', '确定要确认该订单吗？确认后将通知用户。', async () => {
      const ok = await updateStatus(row.id, 'confirmed')
      if (ok) toast.success('订单确认成功')
      else toast.error('订单确认失败')
    })

  const handleComplete = (row: MerchantOrderRow) =>
    showConfirmDialog('完成订单', '确定要将该订单标记为已完成吗？', async () => {
      const ok = await updateStatus(row.id, 'completed')
      if (ok) toast.success('订单已完成')
      else toast.error('操作失败')
    })

  const handleCancel = (row: MerchantOrderRow) =>
    showConfirmDialog('取消订单', '确定要取消该订单吗？', async () => {
      const ok = await updateStatus(row.id, 'cancelled')
      if (ok) toast.success('订单已取消')
      else toast.error('操作失败')
    })

  const closeDialog = () => {
    setDialogVisible(false)
    setRejectReason('')
    setCurrentOrder(null)
  }

  const handleAccept = async () => {
    if (!currentOrder) return
    try {
      const ok = await updateStatus(currentOrder.id, 'confirmed')
      if (ok) {
        toast.success('接单成功')
        closeDialog()
      } else toast.error('接单失败')
    } catch {
      toast.error('操作失败，请重试')
    }
  }

  const handleReject = () => {
    if (!currentOrder) return
    if (!rejectReason.trim()) {
      toast.warning('请填写拒单原因')
      return
    }
    const id = currentOrder.id
    const reason = rejectReason
    showConfirmDialog('拒单确认', `确定要拒绝该订单吗？原因：${reason}`, async () => {
      const ok = await updateStatus(id, 'cancelled', reason)
      if (ok) {
        toast.success('拒单成功')
        closeDialog()
      } else toast.error('拒单失败')
    })
  }

  const handleReset = () => {
    setKeyword('')
    setStatusFilter('all')
    setOrderTypeFilter('all')
    setDateRange({ start: '', end: '' })
    setPage(1)
    setPageSize(10)
  }

  const statusBadge = (status: string) => (
    <Badge variant={statusTypeMap[status] || 'secondary'} className={statusClassMap[status] || statusClassMap.cancelled}>
      {statusTextMap[status] || status}
    </Badge>
  )

  return (
    <div className="merchant-orders">
      <Card className="orders-card">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <CardTitle className="text-lg font-semibold">订单处理</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') setPage(1) }}
                  placeholder="搜索订单号/用户/服务"
                  className="w-[200px] pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                <Input type="date" value={dateRange.start} onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))} className="w-[140px]" />
                <span className="text-gray-500">至</span>
                <Input type="date" value={dateRange.end} onChange={(e) => { setDateRange((prev) => ({ ...prev, end: e.target.value })); setPage(1) }} className="w-[140px]" />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="状态" /></SelectTrigger>
                <SelectContent>{statusOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={orderTypeFilter} onValueChange={(v) => { setOrderTypeFilter(v); setPage(1) }}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="订单类型" /></SelectTrigger>
                <SelectContent>{orderTypeOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={handleReset} aria-label="重置筛选"><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="w-10 h-10 mx-auto mb-2 text-gray-400" />
              <p className="text-gray-500 mb-2">{error}</p>
              <Button size="sm" onClick={fetchOrders}>重试</Button>
            </div>
          ) : paginatedOrders.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无订单数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    {['订单编号', '订单类型', '用户名称', '服务名称', '宠物名称', '品种信息', '配送方式', '预约时间', '总价（元）', '状态', '操作'].map((label) => (
                      <th key={label} className="py-3 px-4 text-left text-sm font-medium text-gray-600">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4 text-sm text-gray-700">{order.id}</td>
                      <td className="py-3 px-4"><ProductTypeTag type={order.orderType || 'regular'} /></td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.userName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.serviceName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.petName || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.orderType === 'live_pet' ? (order.breedName || '-') : '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{deliveryMethodMap[order.deliveryMethod || ''] || order.deliveryMethod || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{new Date(order.appointmentTime).toLocaleString()}</td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">¥{order.totalPrice.toFixed(2)}</td>
                      <td className="py-3 px-4">{statusBadge(order.status)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => { setCurrentOrder(order); setDialogVisible(true) }}>查看详情</Button>
                          {order.status === 'pending' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-green-600" disabled={updating} onClick={() => handleConfirm(order)}>确认</Button>
                          )}
                          {order.status === 'confirmed' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-yellow-600" disabled={updating} onClick={() => handleComplete(order)}>完成</Button>
                          )}
                          {(order.status === 'pending' || order.status === 'confirmed') && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-red-600" disabled={updating} onClick={() => handleCancel(order)}>取消</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <DataPagination
            currentPage={page}
            pageSize={pageSize}
            total={filteredOrders.length}
            onPageChange={setPage}
            onSizeChange={(size) => { setPageSize(size); setPage(1) }}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={(open) => { if (!open) closeDialog() }}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>订单详情</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">查看订单详情并处理接单或拒单</DialogDescription>
          {currentOrder && (
            <div className="space-y-4">
              {[
                ['订单编号', String(currentOrder.id)],
                ['用户名称', currentOrder.userName],
                ['服务名称', currentOrder.serviceName],
                ['预约时间', new Date(currentOrder.appointmentTime).toLocaleString()],
                ['总价', `¥${currentOrder.totalPrice.toFixed(2)}`],
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label className="text-gray-500">{label}</Label>
                  <span className="text-sm">{value}</span>
                </div>
              ))}
              <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label className="text-gray-500">状态</Label>
                {statusBadge(currentOrder.status)}
              </div>
              {currentOrder.remark && (
                <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label className="text-gray-500">备注</Label>
                  <span className="text-sm">{currentOrder.remark}</span>
                </div>
              )}
              {currentOrder.status === 'pending' && (
                <div className="grid grid-cols-[100px_1fr] gap-2 items-start">
                  <Label className="text-gray-500">拒单原因</Label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                    placeholder="请填写拒单原因"
                    rows={3}
                  />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            {currentOrder && currentOrder.status === 'pending' ? (
              <div className="flex gap-2">
                <Button className="bg-green-600 hover:bg-green-700" disabled={updating} onClick={handleAccept}>
                  <Check className="h-4 w-4 mr-1" />确认接单
                </Button>
                <Button variant="destructive" disabled={updating} onClick={handleReject}>
                  <X className="h-4 w-4 mr-1" />拒单
                </Button>
              </div>
            ) : (
              <Button variant="outline" onClick={closeDialog}>关闭</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDialog} onOpenChange={(open) => { if (!open) setConfirmDialog(null) }}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{confirmDialog?.title}</DialogTitle>
            <DialogDescription>{confirmDialog?.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>取消</Button>
            <Button disabled={updating} onClick={handleConfirmConfirm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
