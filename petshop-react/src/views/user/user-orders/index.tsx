import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, Trash2, RefreshCw, AlertCircle, Ticket, Truck, MapPin, FileText } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/Dialog'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { QRCode } from '@/components/business/QRCode'
import {
  getProductOrders,
  getUserAppointments,
  cancelAppointment,
  cancelOrder,
  deleteOrder,
  batchCancelOrders,
  batchDeleteOrders,
  type ProductOrder,
  type Appointment,
} from '@/api/user'

const productStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '待支付', value: 'pending' },
  { label: '已支付', value: 'paid' },
  { label: '已发货', value: 'shipped' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const appointmentStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '待确认', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const orderTypeOptions = [
  { label: '全部类型', value: '' },
  { label: '活体宠物', value: 'live_pet' },
  { label: '普通商品', value: 'regular' },
]

const categoryOptions = [
  { label: '全部商品分类', value: '' },
  { label: '宠物食品', value: 'food' },
  { label: '宠物用品', value: 'supplies' },
  { label: '宠物医疗', value: 'medical' },
  { label: '宠物服务', value: 'service' },
  { label: '宠物玩具', value: 'toy' },
  { label: '宠物服饰', value: 'clothing' },
  { label: '宠物清洁', value: 'cleaning' },
]

const tradeModeOptions = [
  { label: '全部交易模式', value: '' },
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' },
]

const deliveryMethodOptions = [
  { label: '全部交付方式', value: '' },
  { label: '专用物流', value: 'logistics' },
  { label: '门店自提', value: 'pickup' },
  { label: '快递配送', value: 'express' },
]

const tradeModeText = (mode: string) =>
  ({ retail: '零售', wholesale: '批发', auction: '拍卖', crowdfunding: '众筹' }[mode] || '-')

const tradeModeBadgeVariant = (mode: string): 'default' | 'secondary' | 'destructive' | 'outline' =>
  ({ retail: 'default', wholesale: 'secondary', auction: 'outline', crowdfunding: 'outline' } as const)[mode] || 'outline'

const categoryText = (category: string) =>
  ({
    food: '宠物食品',
    supplies: '宠物用品',
    medical: '宠物医疗',
    service: '宠物服务',
    toy: '宠物玩具',
    clothing: '宠物服饰',
    cleaning: '宠物清洁',
  }[category] || category || '-')

const deliveryMethodIcon = (method: string) => {
  if (method === 'pickup') return MapPin
  if (method === 'express') return FileText
  return Truck
}

const productStatusText = (status: string) =>
  ({ pending: '待支付', paid: '已支付', shipped: '已发货', completed: '已完成', cancelled: '已取消' }[status] || status)

const productStatusColor = (status: string) =>
  ({
    pending: 'text-yellow-600 bg-yellow-50',
    paid: 'text-blue-600 bg-blue-50',
    shipped: 'text-gray-600 bg-gray-50',
    completed: 'text-green-600 bg-green-50',
    cancelled: 'text-red-600 bg-red-50',
  }[status] || 'text-gray-600 bg-gray-50')

const appointmentStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' =>
  ({ pending: 'outline', confirmed: 'default', completed: 'secondary', cancelled: 'outline' } as const)[status] || 'outline'

const appointmentStatusText = (status: string) =>
  ({ pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' }[status] || status)

const deliveryMethodText = (method: string) =>
  ({ logistics: '专用物流', pickup: '门店自提', express: '快递配送' }[method] || method || '-')

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const FilterSelect = ({
  label,
  value,
  options,
  width,
  onChange,
}: {
  label: string
  value: string
  options: Array<{ label: string; value: string }>
  width: string
  onChange: (value: string) => void
}) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700">{label}</label>
    <Select value={value || '__all__'} onValueChange={(next) => onChange(next === '__all__' ? '' : next)}>
      <SelectTrigger className={width}>
        <SelectValue placeholder={options[0]?.label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value || '__all__'}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)

const UserOrders = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'product' | 'appointment'>('product')
  const [productLoading, setProductLoading] = useState(false)
  const [appointmentLoading, setAppointmentLoading] = useState(false)
  const [productOrders, setProductOrders] = useState<ProductOrder[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [productStatusFilter, setProductStatusFilter] = useState('')
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('')
  const [orderTypeFilter, setOrderTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [tradeModeFilter, setTradeModeFilter] = useState('')
  const [deliveryMethodFilter, setDeliveryMethodFilter] = useState('')
  const [dateRangeStart, setDateRangeStart] = useState('')
  const [dateRangeEnd, setDateRangeEnd] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [selectedProductOrders, setSelectedProductOrders] = useState<number[]>([])
  const [selectedAppointments, setSelectedAppointments] = useState<number[]>([])

  const [qrCodeDialogVisible, setQrCodeDialogVisible] = useState(false)
  const [currentQrCodeData, setCurrentQrCodeData] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string
    message: string
    action: (() => Promise<void>) | null
  } | null>(null)
  const [confirming, setConfirming] = useState(false)

  const fetchProductOrders = useCallback(async () => {
    setProductLoading(true)
    try {
      const params: Record<string, unknown> = { page: 1, pageSize: 10 }
      if (productStatusFilter) params.status = productStatusFilter
      if (searchKeyword) params.keyword = searchKeyword
      if (dateRangeStart) params.startDate = new Date(dateRangeStart).toISOString()
      if (dateRangeEnd) params.endDate = new Date(dateRangeEnd).toISOString()
      const res: any = await getProductOrders(params)
      if (res && Array.isArray(res.data)) setProductOrders(res.data)
      else if (Array.isArray(res)) setProductOrders(res)
      else setProductOrders([])
    } catch (error) {
      console.error('获取商品订单失败:', error)
      toast.error('获取商品订单失败，请稍后重试')
    } finally {
      setProductLoading(false)
    }
  }, [productStatusFilter, searchKeyword, dateRangeStart, dateRangeEnd])

  const fetchAppointments = useCallback(async () => {
    setAppointmentLoading(true)
    try {
      const params: Record<string, unknown> = { page: 1, pageSize: 10 }
      if (appointmentStatusFilter) params.status = appointmentStatusFilter
      if (searchKeyword) params.keyword = searchKeyword
      if (dateRangeStart) params.startDate = new Date(dateRangeStart).toISOString()
      if (dateRangeEnd) params.endDate = new Date(dateRangeEnd).toISOString()
      const res: any = await getUserAppointments(params)
      if (res && Array.isArray(res.data)) setAppointments(res.data)
      else if (Array.isArray(res)) setAppointments(res)
      else setAppointments([])
    } catch (error) {
      console.error('获取服务预约订单失败:', error)
      toast.error('获取服务预约订单失败，请稍后重试')
    } finally {
      setAppointmentLoading(false)
    }
  }, [appointmentStatusFilter, searchKeyword, dateRangeStart, dateRangeEnd])

  useEffect(() => {
    fetchProductOrders()
    fetchAppointments()
  }, [fetchProductOrders, fetchAppointments, reloadKey])

  const filteredProductOrders = useMemo(() => {
    let list = [...productOrders]
    if (productStatusFilter) list = list.filter((item) => item.status === productStatusFilter)
    if (orderTypeFilter) list = list.filter((item) => (item.orderType || 'regular') === orderTypeFilter)
    if (categoryFilter) list = list.filter((item) => item.category === categoryFilter)
    if (tradeModeFilter) list = list.filter((item) => item.tradeMode === tradeModeFilter)
    if (deliveryMethodFilter) list = list.filter((item) => item.deliveryMethod === deliveryMethodFilter)
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      list = list.filter(
        (item) =>
          item.productName?.toLowerCase().includes(keyword) ||
          item.merchantName?.toLowerCase().includes(keyword) ||
          (item.breedName && item.breedName.toLowerCase().includes(keyword))
      )
    }
    if (dateRangeStart && dateRangeEnd) {
      const startDate = new Date(dateRangeStart)
      const endDate = new Date(dateRangeEnd)
      endDate.setHours(23, 59, 59, 999)
      list = list.filter((item) => {
        const orderDate = new Date(item.orderTime)
        return orderDate >= startDate && orderDate <= endDate
      })
    }
    return list
  }, [productOrders, productStatusFilter, orderTypeFilter, categoryFilter, tradeModeFilter, deliveryMethodFilter, searchKeyword, dateRangeStart, dateRangeEnd])

  const filteredAppointments = useMemo(() => {
    let list = [...appointments]
    if (appointmentStatusFilter) list = list.filter((item) => item.status === appointmentStatusFilter)
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      list = list.filter(
        (item) =>
          item.serviceName?.toLowerCase().includes(keyword) ||
          item.merchantName?.toLowerCase().includes(keyword)
      )
    }
    if (dateRangeStart && dateRangeEnd) {
      const startDate = new Date(dateRangeStart)
      const endDate = new Date(dateRangeEnd)
      endDate.setHours(23, 59, 59, 999)
      list = list.filter((item) => {
        const appointmentDate = new Date(item.appointmentTime)
        return appointmentDate >= startDate && appointmentDate <= endDate
      })
    }
    return list
  }, [appointments, appointmentStatusFilter, searchKeyword, dateRangeStart, dateRangeEnd])

  const handleReset = () => {
    setProductStatusFilter('')
    setAppointmentStatusFilter('')
    setOrderTypeFilter('')
    setCategoryFilter('')
    setTradeModeFilter('')
    setDeliveryMethodFilter('')
    setDateRangeStart('')
    setDateRangeEnd('')
    setSearchKeyword('')
  }

  const toggleProductSelection = (id: number) =>
    setSelectedProductOrders((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const toggleAppointmentSelection = (id: number) =>
    setSelectedAppointments((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const toggleAllProductSelection = () =>
    setSelectedProductOrders((prev) =>
      prev.length === filteredProductOrders.length
        ? []
        : filteredProductOrders.map((item) => item.id)
    )

  const toggleAllAppointmentSelection = () =>
    setSelectedAppointments((prev) =>
      prev.length === filteredAppointments.length
        ? []
        : filteredAppointments.map((item) => item.id)
    )

  const handleViewQrCode = (row: ProductOrder) => {
    setCurrentQrCodeData(
      JSON.stringify({
        orderId: row.id,
        orderNo: row.orderNo || `ORDER${row.id}`,
        type: 'verification',
        timestamp: new Date().getTime(),
      })
    )
    setQrCodeDialogVisible(true)
  }

  const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) =>
    setConfirmDialog({ title, message, action })

  const handleConfirmAction = async () => {
    setConfirming(true)
    try {
      await confirmDialog?.action?.()
      setConfirmDialog(null)
    } finally {
      setConfirming(false)
    }
  }

  const refresh = () => setReloadKey((prev) => prev + 1)

  const handleCancelProductOrder = (orderId: number) =>
    showConfirmDialog('确认取消订单', '确定要取消该订单吗？', async () => {
      try {
        await cancelOrder(orderId)
        toast.success('订单已取消')
        refresh()
      } catch {
        toast.error('取消订单失败')
      }
    })

  const handleCancelAppointment = (appointmentId: number) =>
    showConfirmDialog('确认取消预约', '确定要取消该预约吗？', async () => {
      try {
        await cancelAppointment(appointmentId)
        toast.success('预约已取消')
        refresh()
      } catch {
        toast.error('取消预约失败')
      }
    })

  const handleDeleteProductOrder = (orderId: number) =>
    showConfirmDialog('确认删除订单', '确定要删除该订单吗？', async () => {
      try {
        await deleteOrder(orderId)
        toast.success('订单已删除')
        refresh()
      } catch {
        toast.error('删除订单失败')
      }
    })

  const handleBatchCancel = () => {
    const ids = activeTab === 'product' ? selectedProductOrders : selectedAppointments
    if (ids.length === 0) {
      toast.warning('请选择要取消的订单')
      return
    }
    showConfirmDialog('确认批量取消', `确定要取消选中的 ${ids.length} 个订单吗？`, async () => {
      try {
        if (activeTab === 'product') {
          await batchCancelOrders(ids)
          setSelectedProductOrders([])
        } else {
          for (const id of ids) await cancelAppointment(id)
          setSelectedAppointments([])
        }
        toast.success('批量取消成功')
        refresh()
      } catch {
        toast.error('批量取消失败')
      }
    })
  }

  const handleBatchDelete = () => {
    const ids = activeTab === 'product' ? selectedProductOrders : selectedAppointments
    if (ids.length === 0) {
      toast.warning('请选择要删除的订单')
      return
    }
    showConfirmDialog('确认批量删除', `确定要删除选中的 ${ids.length} 个订单吗？`, async () => {
      try {
        if (activeTab === 'product') {
          await batchDeleteOrders(ids)
          setSelectedProductOrders([])
          toast.success('批量删除成功')
          refresh()
        } else {
          toast.warning('预约订单暂不支持批量删除')
        }
      } catch {
        toast.error('批量删除失败')
      }
    })
  }

  return (
    <div className="user-orders p-5">
      <Card>
        <CardHeader className="border-b">
          <span className="text-lg font-bold">我的订单</span>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="filter-section mb-5 pb-4 border-b border-gray-200">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">关键词</label>
                <div className="relative">
                  <Input
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        fetchProductOrders()
                        fetchAppointments()
                      }
                    }}
                    placeholder="搜索商品/服务/商家"
                    className="w-[200px] pl-9"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">开始日期</label>
                <Input type="date" value={dateRangeStart} onChange={(e) => setDateRangeStart(e.target.value)} className="w-[150px]" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">结束日期</label>
                <Input type="date" value={dateRangeEnd} onChange={(e) => setDateRangeEnd(e.target.value)} className="w-[150px]" />
              </div>
              <div className="flex gap-2">
                <Button onClick={() => { fetchProductOrders(); fetchAppointments() }}>搜索</Button>
                <Button variant="outline" onClick={handleReset}>重置</Button>
              </div>
            </div>
          </div>

          <div className="order-tabs">
            <div className="flex border-b border-gray-200 mb-5">
              {([
                ['product', '商品订单'],
                ['appointment', '服务预约'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`px-6 py-3 text-sm font-medium transition-colors relative ${
                    activeTab === key ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'product' && (
              <div>
                {selectedProductOrders.length > 0 && (
                  <div className="batch-actions flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
                    <span className="text-sm text-gray-600">已选择 {selectedProductOrders.length} 项</span>
                    <Button variant="outline" size="sm" onClick={handleBatchCancel}>
                      <RefreshCw className="h-4 w-4 mr-1" />
                      批量取消
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleBatchDelete}>
                      <Trash2 className="h-4 w-4 mr-1" />
                      批量删除
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 mb-4">
                  <FilterSelect label="订单类型" value={orderTypeFilter} options={orderTypeOptions} width="w-[120px]" onChange={setOrderTypeFilter} />
                  <FilterSelect label="商品分类" value={categoryFilter} options={categoryOptions} width="w-[140px]" onChange={setCategoryFilter} />
                  <FilterSelect label="交易模式" value={tradeModeFilter} options={tradeModeOptions} width="w-[140px]" onChange={setTradeModeFilter} />
                  <FilterSelect label="交付方式" value={deliveryMethodFilter} options={deliveryMethodOptions} width="w-[140px]" onChange={setDeliveryMethodFilter} />
                  <FilterSelect label="订单状态" value={productStatusFilter} options={productStatusOptions} width="w-[120px]" onChange={setProductStatusFilter} />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="w-12 px-3 py-3 text-center">
                          <input type="checkbox" className="w-4 h-4 rounded border-gray-300"
                            checked={selectedProductOrders.length === filteredProductOrders.length && filteredProductOrders.length > 0}
                            onChange={toggleAllProductSelection} />
                        </th>
                        {['订单编号', '订单类型', '商品名称', '商家名称', '分类', '交易模式', '交付方式', '核销码', '总金额', '订单状态', '下单时间', '操作'].map((title, i) => (
                          <th key={title} className={`px-3 py-3 text-sm font-medium text-gray-600 ${i === 2 ? 'text-left' : 'text-center'}`}>{title}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {productLoading ? (
                        <tr><td colSpan={13} className="px-3 py-12 text-center text-gray-500">加载中...</td></tr>
                      ) : filteredProductOrders.length === 0 ? (
                        <tr>
                          <td colSpan={13} className="px-3 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center gap-2">
                              <AlertCircle className="h-12 w-12 text-gray-300" />
                              <span>暂无商品订单</span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredProductOrders.map((row) => {
                          const DeliveryIcon = deliveryMethodIcon(row.deliveryMethod || '')
                          const canPickup = row.deliveryMethod === 'pickup' && (row.status === 'paid' || row.status === 'shipped')
                          return (
                            <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                              <td className="w-12 px-3 py-3 text-center">
                                <input type="checkbox" className="w-4 h-4 rounded border-gray-300"
                                  checked={selectedProductOrders.includes(row.id)}
                                  onChange={() => toggleProductSelection(row.id)} />
                              </td>
                              <td className="px-3 py-3 text-center text-sm">{row.id}</td>
                              <td className="px-3 py-3 text-center"><ProductTypeTag type={row.orderType || 'regular'} /></td>
                              <td className="px-3 py-3 text-sm max-w-[200px] truncate">{row.productName}</td>
                              <td className="px-3 py-3 text-center text-sm max-w-[150px] truncate">{row.merchantName}</td>
                              <td className="px-3 py-3 text-center"><Badge variant="outline" className="text-xs">{categoryText(row.category)}</Badge></td>
                              <td className="px-3 py-3 text-center">
                                <Badge variant={tradeModeBadgeVariant(row.tradeMode || 'retail')} className="text-xs">
                                  {tradeModeText(row.tradeMode || 'retail')}
                                </Badge>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <div className="flex items-center justify-center gap-1 text-sm">
                                  <DeliveryIcon className="h-4 w-4 text-gray-400" />
                                  <span>{deliveryMethodText(row.deliveryMethod)}</span>
                                </div>
                              </td>
                              <td className="px-3 py-3 text-center">
                                {canPickup ? (
                                  <Button variant="outline" size="sm" onClick={() => handleViewQrCode(row)}>
                                    <Ticket className="h-4 w-4 mr-1" />查看
                                  </Button>
                                ) : <span className="text-gray-400">-</span>}
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span className="text-red-500 font-bold">¥{row.totalPrice?.toFixed(2) || '0.00'}</span>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${productStatusColor(row.status)}`}>
                                  {productStatusText(row.status)}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-center text-sm text-gray-600">{formatDate(row.orderTime)}</td>
                              <td className="px-3 py-3 text-center">
                                <div className="flex items-center justify-center gap-1 flex-wrap">
                                  <Button variant="outline" size="sm" onClick={() => navigate(`/user/orders/detail/${row.id}`)}>详情</Button>
                                  {canPickup && (
                                    <Button variant="outline" size="sm" onClick={() => handleViewQrCode(row)}>核销码</Button>
                                  )}
                                  {row.status === 'pending' && (
                                    <Button variant="outline" size="sm" className="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                                      onClick={() => handleCancelProductOrder(row.id)}>取消</Button>
                                  )}
                                  {(row.status === 'cancelled' || row.status === 'completed') && (
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteProductOrder(row.id)}>删除</Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'appointment' && (
              <div>
                {selectedAppointments.length > 0 && (
                  <div className="batch-actions flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
                    <span className="text-sm text-gray-600">已选择 {selectedAppointments.length} 项</span>
                    <Button variant="outline" size="sm" onClick={handleBatchCancel}>
                      <RefreshCw className="h-4 w-4 mr-1" />批量取消
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 mb-4">
                  <FilterSelect label="预约状态" value={appointmentStatusFilter} options={appointmentStatusOptions} width="w-[120px]" onChange={setAppointmentStatusFilter} />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="w-12 px-3 py-3 text-center">
                          <input type="checkbox" className="w-4 h-4 rounded border-gray-300"
                            checked={selectedAppointments.length === filteredAppointments.length && filteredAppointments.length > 0}
                            onChange={toggleAllAppointmentSelection} />
                        </th>
                        {['预约编号', '服务名称', '商家名称', '预约时间', '总金额', '状态', '操作'].map((title, i) => (
                          <th key={title} className={`px-3 py-3 text-sm font-medium text-gray-600 ${i === 1 ? 'text-left' : 'text-center'}`}>{title}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {appointmentLoading ? (
                        <tr><td colSpan={8} className="px-3 py-12 text-center text-gray-500">加载中...</td></tr>
                      ) : filteredAppointments.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-3 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center gap-2">
                              <AlertCircle className="h-12 w-12 text-gray-300" />
                              <span>暂无服务预约订单</span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredAppointments.map((row) => (
                          <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="w-12 px-3 py-3 text-center">
                              <input type="checkbox" className="w-4 h-4 rounded border-gray-300"
                                checked={selectedAppointments.includes(row.id)}
                                onChange={() => toggleAppointmentSelection(row.id)} />
                            </td>
                            <td className="px-3 py-3 text-center text-sm">{row.id}</td>
                            <td className="px-3 py-3 text-sm max-w-[200px] truncate">{row.serviceName}</td>
                            <td className="px-3 py-3 text-center text-sm max-w-[150px] truncate">{row.merchantName}</td>
                            <td className="px-3 py-3 text-center text-sm text-gray-600">{formatDate(row.appointmentTime)}</td>
                            <td className="px-3 py-3 text-center">
                              <span className="text-red-500 font-bold">¥{row.totalPrice?.toFixed(2) || '0.00'}</span>
                            </td>
                            <td className="px-3 py-3 text-center">
                              <Badge variant={appointmentStatusBadgeVariant(row.status)} className="text-xs">
                                {appointmentStatusText(row.status)}
                              </Badge>
                            </td>
                            <td className="px-3 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <Button variant="outline" size="sm" onClick={() => navigate(`/user/appointments/${row.id}`)}>详情</Button>
                                {row.status === 'pending' && (
                                  <Button variant="outline" size="sm" className="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                                    onClick={() => handleCancelAppointment(row.id)}>取消</Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={qrCodeDialogVisible} onOpenChange={setQrCodeDialogVisible}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>核销码</DialogTitle><DialogDescription className="sr-only">自提订单核销二维码</DialogDescription></DialogHeader>
          <div className="qr-code-dialog text-center">
            <div className="qr-code-container flex justify-center my-5 p-4 bg-gray-50 rounded-lg">
              {currentQrCodeData && <QRCode value={currentQrCodeData} size={260} level="H" options={{ margin: 1 }} />}
            </div>
            <Alert className="text-left">
              <AlertTitle>使用说明</AlertTitle>
              <AlertDescription>
                <p className="my-2 text-sm leading-relaxed">请向商家出示此二维码，商家扫码后即可完成核销。</p>
                <p className="my-2 text-sm leading-relaxed">核销码仅在自提订单中有效。</p>
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQrCodeDialogVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDialog} onOpenChange={(open) => { if (!open) setConfirmDialog(null) }}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{confirmDialog?.title}</DialogTitle>
            <DialogDescription className="sr-only">{confirmDialog?.message}</DialogDescription>
          </DialogHeader>
          <p className="text-gray-600">{confirmDialog?.message}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>取消</Button>
            <Button loading={confirming} onClick={handleConfirmAction}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default UserOrders
