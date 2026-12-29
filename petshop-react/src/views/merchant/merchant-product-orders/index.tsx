import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Eye, Check, X, Search, Truck, RefreshCw, AlertCircle, Van } from 'lucide-react'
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
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { DataPagination } from '@/components/business/DataPagination'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { ImageGallery } from '@/components/business/ImageGallery'
import { VideoPlayer } from '@/components/business/VideoPlayer'
import {
  getMerchantProductOrders,
  updateProductOrderStatus,
  updateProductOrderLogistics,
  type MerchantProductOrder,
} from '@/api/merchant'

const logisticsCompanies = [
  '顺丰速运', '圆通快递', '中通快递', '韵达快递', '申通快递', 'EMS', '京东物流', '菜鸟裹裹', '宠物专用物流',
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待支付' },
  { value: 'paid', label: '已支付' },
  { value: 'shipped', label: '已发货' },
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
  paid: 'default',
  shipped: 'secondary',
  completed: 'secondary',
  cancelled: 'destructive',
}
const statusTextMap: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
}
const statusClassMap: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
  paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  shipped: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
  completed: 'bg-green-100 text-green-800 hover:bg-green-100',
  cancelled: 'bg-red-100 text-red-800 hover:bg-red-100',
}
const deliveryMethodMap: Record<string, string> = {
  logistics: '专用物流',
  pickup: '门店自提',
  express: '快递配送',
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  })
}

const formatPrice = (price?: number) => `¥${(price || 0).toFixed(2)}`

const FieldRow = ({ label, children, span2 = false }: { label: string; children: React.ReactNode; span2?: boolean }) => (
  <div className={`grid grid-cols-[100px_1fr] gap-2 items-center ${span2 ? 'col-span-2' : ''}`}>
    <Label className="text-gray-500">{label}</Label>
    {children}
  </div>
)

export default function MerchantProductOrdersPage() {
  const [orders, setOrders] = useState<MerchantProductOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [orderTypeFilter, setOrderTypeFilter] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<MerchantProductOrder | null>(null)
  const [logisticsDialogVisible, setLogisticsDialogVisible] = useState(false)
  const [logisticsCompany, setLogisticsCompany] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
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
      const data = await getMerchantProductOrders()
      setOrders(data || [])
    } catch {
      setError('加载失败，请重试')
      toast.error('获取商品订单列表失败')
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
        order.productName?.toLowerCase().includes(kw) ||
        (order.breedName || '').toLowerCase().includes(kw)
      )
    }
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(dateRange.end)
      endDate.setHours(23, 59, 59, 999)
      result = result.filter((order) => {
        const orderDate = new Date(order.createTime)
        return orderDate >= startDate && orderDate <= endDate
      })
    }
    return result
  }, [orders, statusFilter, orderTypeFilter, debouncedKeyword, dateRange])

  useEffect(() => { setPage(1) }, [statusFilter, orderTypeFilter, debouncedKeyword, dateRange])

  const paginatedOrders = useMemo(
    () => filteredOrders.slice((page - 1) * pageSize, page * pageSize),
    [filteredOrders, page, pageSize]
  )

  const showConfirm = (title: string, message: string, onConfirm: () => Promise<void>) =>
    setConfirmDialog({ title, message, onConfirm })

  const handleConfirmConfirm = async () => {
    if (confirmDialog) {
      await confirmDialog.onConfirm()
      setConfirmDialog(null)
    }
  }

  const handleShip = (row: MerchantProductOrder) => {
    setCurrentOrder({ ...row })
    setLogisticsCompany(row.logisticsCompany || '')
    setTrackingNumber(row.trackingNumber || '')
    setLogisticsDialogVisible(true)
  }

  const handleConfirmShip = () => {
    if (!currentOrder) return
    if (!logisticsCompany) { toast.warning('请选择物流公司'); return }
    if (!trackingNumber) { toast.warning('请输入物流单号'); return }
    const orderId = currentOrder.id
    const company = logisticsCompany
    const tracking = trackingNumber
    showConfirm('发货确认', `确认发货？物流公司：${company}，物流单号：${tracking}`, async () => {
      try {
        await updateProductOrderLogistics(orderId, company, tracking)
        await updateProductOrderStatus(orderId, 'shipped')
        toast.success('发货成功')
        setLogisticsDialogVisible(false)
        setDialogVisible(false)
        await fetchOrders()
      } catch {
        toast.error('发货失败，请重试')
      }
    })
  }

  const handleComplete = (row: MerchantProductOrder) =>
    showConfirm('完成确认', '确认将该订单标记为已完成？', async () => {
      try {
        await updateProductOrderStatus(row.id, 'completed')
        toast.success('订单已完成')
        await fetchOrders()
      } catch {
        toast.error('操作失败，请重试')
      }
    })

  const handleCancel = (row: MerchantProductOrder) =>
    showConfirm('取消订单', '确定要取消该订单吗？', async () => {
      try {
        await updateProductOrderStatus(row.id, 'cancelled')
        toast.success('订单已取消')
        await fetchOrders()
      } catch {
        toast.error('操作失败，请重试')
      }
    })

  const handleReset = () => {
    setKeyword('')
    setStatusFilter('all')
    setOrderTypeFilter('all')
    setDateRange({ start: '', end: '' })
    setPage(1)
  }

  const statusBadge = (status: string) => (
    <Badge variant={statusTypeMap[status] || 'secondary'} className={statusClassMap[status] || 'bg-gray-100 text-gray-800'}>
      {statusTextMap[status] || status}
    </Badge>
  )

  const isLivePetOrder = currentOrder?.orderType === 'live_pet'
  const deliveryMethodText = deliveryMethodMap[currentOrder?.deliveryMethod || ''] || currentOrder?.deliveryMethod || '-'
  const petGenderText = currentOrder?.petGender === 'female' ? '母' : currentOrder?.petGender === 'male' ? '公' : '-'

  return (
    <div className="merchant-product-orders">
      <Card className="orders-card">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <CardTitle className="text-lg font-semibold">商品订单管理</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="搜索订单编号/用户名称/商品名称"
                  className="w-[260px] pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="订单状态" /></SelectTrigger>
                <SelectContent>{statusOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={orderTypeFilter} onValueChange={setOrderTypeFilter}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="订单类型" /></SelectTrigger>
                <SelectContent>{orderTypeOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Input type="date" value={dateRange.start} onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))} className="w-[140px]" />
                <span className="text-gray-500">至</span>
                <Input type="date" value={dateRange.end} onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))} className="w-[140px]" />
              </div>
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
              <Button size="sm" onClick={() => void fetchOrders()}>重试</Button>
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
                    {['订单编号', '订单类型', '用户名称', '商品名称', '品种信息', '数量', '配送方式', '总价', '状态', '下单时间', '操作'].map((label) => (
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
                      <td className="py-3 px-4 text-sm text-gray-700">{order.productName}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.orderType === 'live_pet' ? (order.breedName || '-') : '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 text-center">{order.quantity}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{deliveryMethodMap[order.deliveryMethod || ''] || order.deliveryMethod || '-'}</td>
                      <td className="py-3 px-4 text-sm font-medium text-red-600">{formatPrice(order.totalPrice)}</td>
                      <td className="py-3 px-4">{statusBadge(order.status)}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{formatDate(order.createTime)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {order.status === 'paid' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => handleShip(order)}>
                              <Truck className="h-4 w-4 mr-1" />发货
                            </Button>
                          )}
                          {order.status === 'shipped' && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-green-600" onClick={() => handleComplete(order)}>
                              <Check className="h-4 w-4 mr-1" />完成
                            </Button>
                          )}
                          {(order.status === 'pending' || order.status === 'paid') && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => handleCancel(order)}>
                              <X className="h-4 w-4 mr-1" />取消
                            </Button>
                          )}
                          <Button variant="link" size="sm" className="h-auto p-0 text-gray-600" onClick={() => { setCurrentOrder({ ...order }); setDialogVisible(true) }}>
                            <Eye className="h-4 w-4 mr-1" />详情
                          </Button>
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
            pageSizes={[10, 20, 50, 100]}
            onPageChange={setPage}
            onSizeChange={(size) => { setPageSize(size); setPage(1) }}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={(open) => { if (!open) setCurrentOrder(null) }}>
        <DialogContent className="sm:max-w-[750px]">
          <DialogHeader><DialogTitle>订单详情</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">查看商品订单详情</DialogDescription>
          {currentOrder && (
            <div className="space-y-4">
              <div className="border-b border-gray-200 pb-4">
                <h3 className="text-sm font-semibold text-primary mb-3">基本信息</h3>
                <div className="grid grid-cols-2 gap-3">
                  <FieldRow label="订单编号"><span className="text-sm">{currentOrder.id}</span></FieldRow>
                  <FieldRow label="订单类型"><ProductTypeTag type={currentOrder.orderType || 'regular'} /></FieldRow>
                  <FieldRow label="用户名称"><span className="text-sm">{currentOrder.userName}</span></FieldRow>
                  <FieldRow label="商品名称"><span className="text-sm">{currentOrder.productName}</span></FieldRow>
                  <FieldRow label="商品数量"><span className="text-sm">{currentOrder.quantity}</span></FieldRow>
                  <FieldRow label="订单总价"><span className="text-sm font-medium text-red-600">{formatPrice(currentOrder.totalPrice)}</span></FieldRow>
                  <FieldRow label="配送方式"><span className="text-sm">{deliveryMethodText}</span></FieldRow>
                  <FieldRow label="订单状态">{statusBadge(currentOrder.status)}</FieldRow>
                  <FieldRow label="下单时间" span2><span className="text-sm">{formatDate(currentOrder.createTime)}</span></FieldRow>
                </div>
              </div>

              {isLivePetOrder && (
                <>
                  <div className="border-b border-gray-200 pb-4">
                    <h3 className="text-sm font-semibold text-primary mb-3">活体宠物信息</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <FieldRow label="品种名称"><span className="text-sm">{currentOrder.breedName || '-'}</span></FieldRow>
                      <FieldRow label="宠物性别"><span className="text-sm">{petGenderText}</span></FieldRow>
                      <FieldRow label="出生日期"><span className="text-sm">{currentOrder.petBirthDate ? formatDate(currentOrder.petBirthDate) : '-'}</span></FieldRow>
                      <FieldRow label="体重"><span className="text-sm">{currentOrder.petWeight ? `${currentOrder.petWeight}kg` : '-'}</span></FieldRow>
                    </div>
                  </div>
                  {currentOrder.actualPhotos && currentOrder.actualPhotos.length > 0 && (
                    <div className="border-b border-gray-200 pb-4">
                      <h3 className="text-sm font-semibold text-primary mb-3">宠物照片</h3>
                      <ImageGallery images={currentOrder.actualPhotos} />
                    </div>
                  )}
                  {currentOrder.petVideo && (
                    <div className="border-b border-gray-200 pb-4">
                      <h3 className="text-sm font-semibold text-primary mb-3">宠物视频</h3>
                      <VideoPlayer videoUrl={currentOrder.petVideo} />
                    </div>
                  )}
                  {currentOrder.healthRecords && currentOrder.healthRecords.length > 0 && (
                    <div className="border-b border-gray-200 pb-4">
                      <h3 className="text-sm font-semibold text-primary mb-3">健康档案</h3>
                      <div className="space-y-2">
                        {currentOrder.healthRecords.map((record, index) => (
                          <Alert key={index} className="bg-green-50 border-green-200">
                            <AlertTitle>{record.title || '健康记录'}</AlertTitle>
                            <AlertDescription>{record.content}</AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  )}
                  {currentOrder.specialNotes && (
                    <Alert className="bg-yellow-50 border-yellow-200">
                      <AlertTitle>活体宠物配送注意事项</AlertTitle>
                      <AlertDescription>{currentOrder.specialNotes}</AlertDescription>
                    </Alert>
                  )}
                </>
              )}

              {(currentOrder.logisticsCompany || currentOrder.trackingNumber) && (
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-sm font-semibold text-primary mb-3">物流信息</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {currentOrder.logisticsCompany && <FieldRow label="物流公司"><span className="text-sm">{currentOrder.logisticsCompany}</span></FieldRow>}
                    {currentOrder.trackingNumber && <FieldRow label="物流单号"><span className="text-sm">{currentOrder.trackingNumber}</span></FieldRow>}
                  </div>
                </div>
              )}

              {(currentOrder.receiverName || currentOrder.phone || currentOrder.address) && (
                <div>
                  <h3 className="text-sm font-semibold text-primary mb-3">收货信息</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {currentOrder.receiverName && <FieldRow label="收货人"><span className="text-sm">{currentOrder.receiverName}</span></FieldRow>}
                    {currentOrder.phone && <FieldRow label="联系电话"><span className="text-sm">{currentOrder.phone}</span></FieldRow>}
                    {currentOrder.address && <FieldRow label="收货地址" span2><span className="text-sm">{typeof currentOrder.address === 'string' ? currentOrder.address : '-'}</span></FieldRow>}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <div className="flex gap-2">
              {currentOrder && currentOrder.status === 'paid' && (
                <Button onClick={() => handleShip(currentOrder)}><Van className="h-4 w-4 mr-1" />去发货</Button>
              )}
              <Button variant="outline" onClick={() => setCurrentOrder(null)}>关闭</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={logisticsDialogVisible} onOpenChange={setLogisticsDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>填写物流信息</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">填写物流公司与物流单号后确认发货</DialogDescription>
          <div className="space-y-4">
            <FieldRow label="订单编号"><span className="text-sm">{currentOrder?.id}</span></FieldRow>
            <FieldRow label="商品名称"><span className="text-sm">{currentOrder?.productName}</span></FieldRow>
            <FieldRow label="物流公司">
              <Select value={logisticsCompany || '__none__'} onValueChange={(v) => setLogisticsCompany(v === '__none__' ? '' : v)}>
                <SelectTrigger className="w-full"><SelectValue placeholder="请选择物流公司" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">请选择物流公司</SelectItem>
                  {logisticsCompanies.map((company) => <SelectItem key={company} value={company}>{company}</SelectItem>)}
                </SelectContent>
              </Select>
            </FieldRow>
            <FieldRow label="物流单号">
              <Input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="请输入物流单号" />
            </FieldRow>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogisticsDialogVisible(false)}>取消</Button>
            <Button onClick={handleConfirmShip}><Van className="h-4 w-4 mr-1" />确认发货</Button>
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
            <Button onClick={handleConfirmConfirm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
