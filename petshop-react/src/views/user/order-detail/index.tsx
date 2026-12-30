import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  CircleCheck, Clock, X, Info, Truck, MapPin, Phone, User, Venus, Mars,
  Eye, AlertTriangle, CheckCircle,
} from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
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
import { ImageGallery } from '@/components/business/ImageGallery'
import { VideoPlayer } from '@/components/business/VideoPlayer'
import { QRCode } from '@/components/business/QRCode'
import {
  getOrderById,
  cancelOrder,
  refundOrder,
  confirmReceiveOrder,
  type OrderDetail,
} from '@/api/order'

const QR_OPTIONS = { margin: 1 }

const statusColorMap: Record<string, string> = {
  pending: 'bg-yellow-500',
  paid: 'bg-blue-500',
  shipped: 'bg-gray-500',
  completed: 'bg-green-500',
  cancelled: 'bg-red-500',
  refunding: 'bg-yellow-500',
  refunded: 'bg-gray-500',
}
const statusBorderMap: Record<string, string> = {
  pending: 'border-l-yellow-500',
  paid: 'border-l-blue-500',
  shipped: 'border-l-gray-500',
  completed: 'border-l-green-500',
  cancelled: 'border-l-red-500',
  refunding: 'border-l-yellow-500',
  refunded: 'border-l-gray-500',
}
const statusTextMap: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
}
const statusDescMap: Record<string, string> = {
  pending: '请尽快完成支付',
  paid: '商家将尽快发货',
  shipped: '商品正在配送中',
  completed: '感谢您的购买',
  cancelled: '订单已取消',
  refunding: '退款申请处理中',
  refunded: '退款已完成',
}
const statusIconMap: Record<string, typeof CircleCheck> = {
  completed: CircleCheck,
  pending: Clock,
  cancelled: X,
  shipped: Truck,
}
const deliveryMethodMap: Record<string, string> = {
  logistics: '专用物流',
  pickup: '门店自提',
  express: '快递配送',
}
const categoryMap: Record<string, string> = {
  food: '宠物食品',
  supplies: '宠物用品',
  medical: '宠物医疗',
  service: '宠物服务',
  toy: '宠物玩具',
  clothing: '宠物服饰',
  cleaning: '宠物清洁',
}
const tradeModeMap: Record<string, string> = {
  retail: '零售',
  wholesale: '批发',
  auction: '拍卖',
  crowdfunding: '众筹',
}
const prescriptionStatusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
}
const prescriptionVariantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  approved: 'secondary',
  rejected: 'destructive',
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex border-b border-gray-100 py-3">
    <span className="text-gray-500 w-24 shrink-0">{label}</span>
    <span className="text-gray-800">{children}</span>
  </div>
)

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const orderId = Number(id)
  const hasValidOrderId = Number.isFinite(orderId) && orderId > 0

  const [loading, setLoading] = useState(false)
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null)
  const [cancelDialogVisible, setCancelDialogVisible] = useState(false)
  const [refundDialogVisible, setRefundDialogVisible] = useState(false)
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false)
  const [refundReason, setRefundReason] = useState('')
  const [qrCodeDialogVisible, setQrCodeDialogVisible] = useState(false)
  const [prescriptionImageVisible, setPrescriptionImageVisible] = useState(false)
  const [currentPrescriptionImage, setCurrentPrescriptionImage] = useState('')
  const [auctionCountdown, setAuctionCountdown] = useState('')

  const fetchOrderDetail = useCallback(async () => {
    if (!hasValidOrderId) {
      setOrderDetail(null)
      toast.error('订单ID不存在')
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await getOrderById(orderId)
      setOrderDetail(res)
    } catch (error) {
      console.error('Error fetching order detail:', error)
      toast.error('获取订单详情失败')
    } finally {
      setLoading(false)
    }
  }, [orderId, hasValidOrderId])

  useEffect(() => {
    void fetchOrderDetail()
  }, [fetchOrderDetail])

  const isLivePetOrder = orderDetail?.orderType === 'live_pet'
  const isRegularOrder = orderDetail?.orderType === 'regular' || !orderDetail?.orderType
  const isAuctionOrder = orderDetail?.tradeMode === 'auction'
  const isCrowdfundingOrder = orderDetail?.tradeMode === 'crowdfunding'

  const deliveryMethodText = deliveryMethodMap[orderDetail?.deliveryMethod || ''] || orderDetail?.deliveryMethod || '-'
  const categoryText = categoryMap[orderDetail?.category || ''] || orderDetail?.category || '未分类'
  const tradeModeText = tradeModeMap[orderDetail?.tradeMode || 'retail'] || '零售'
  const prescriptionStatusText = prescriptionStatusMap[orderDetail?.prescriptionStatus || ''] || '-'
  const prescriptionStatusBadgeVariant = prescriptionVariantMap[orderDetail?.prescriptionStatus || ''] || 'outline'
  const status = orderDetail?.status || ''
  const StatusIcon = statusIconMap[status] || Info
  const PetGenderIcon = orderDetail?.petGender === 'female' ? Venus : Mars
  const petGenderColor = orderDetail?.petGender === 'female' ? 'text-red-500' : 'text-blue-500'
  const petGenderText = orderDetail?.petGender === 'female' ? '母' : orderDetail?.petGender === 'male' ? '公' : '-'

  const canCancel = status === 'pending'
  const canRefund = status === 'paid' || status === 'shipped'
  const canConfirm = status === 'shipped'
  const canPay = status === 'pending'

  const crowdfundingInfo = useMemo(() => {
    if (!orderDetail?.crowdfundingConfig) return { progress: 0, endTime: null as string | null }
    try {
      const config = JSON.parse(orderDetail.crowdfundingConfig)
      return {
        progress: Math.min(100, Math.round((config.currentAmount / config.targetAmount) * 100)),
        endTime: config.endTime as string | null,
      }
    } catch {
      return { progress: 0, endTime: null }
    }
  }, [orderDetail?.crowdfundingConfig])

  useEffect(() => {
    if (!isAuctionOrder || !orderDetail?.auctionConfig) return
    let endTime = 0
    try {
      endTime = new Date(JSON.parse(orderDetail.auctionConfig).endTime).getTime()
    } catch (error) {
      console.error('解析拍卖配置失败:', error)
      return
    }
    const timer = window.setInterval(() => {
      const diff = endTime - Date.now()
      if (diff <= 0) {
        setAuctionCountdown('已结束')
        window.clearInterval(timer)
        return
      }
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      setAuctionCountdown(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      )
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isAuctionOrder, orderDetail?.auctionConfig])

  const confirmCancel = async () => {
    try {
      await cancelOrder(orderId)
      toast.success('订单已取消')
      setCancelDialogVisible(false)
      await fetchOrderDetail()
    } catch {
      toast.error('取消订单失败')
    }
  }

  const confirmRefund = async () => {
    if (!refundReason.trim()) {
      toast.warning('请输入退款原因')
      return
    }
    try {
      await refundOrder(orderId, refundReason)
      toast.success('退款申请已提交')
      setRefundDialogVisible(false)
      setRefundReason('')
      await fetchOrderDetail()
    } catch {
      toast.error('退款申请失败')
    }
  }

  const confirmReceive = async () => {
    try {
      await confirmReceiveOrder(orderId)
      toast.success('已确认收货')
      setConfirmDialogVisible(false)
      await fetchOrderDetail()
    } catch {
      toast.error('确认收货失败')
    }
  }

  const handlePay = () => navigate({ pathname: '/user/pay', search: `?orderId=${orderId}` })

  const handleViewPrescription = (imageUrl: string) => {
    setCurrentPrescriptionImage(imageUrl)
    setPrescriptionImageVisible(true)
  }

  return (
    <div className="order-detail max-w-[900px] mx-auto p-5">
      {loading ? (
        <Card className="p-12">
          <div className="flex items-center justify-center gap-2">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
            加载中...
          </div>
        </Card>
      ) : !orderDetail ? (
        <Card className="p-12">
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <Info className="h-12 w-12 text-gray-300" />
            <span>订单不存在</span>
          </div>
        </Card>
      ) : (
        <>
          <Card className="mb-5">
            <CardHeader className="border-b">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">订单详情</span>
                <Button variant="outline" onClick={() => navigate(-1)}>返回</Button>
              </div>
            </CardHeader>
          </Card>

          <Card className={`mb-5 border-l-4 ${statusBorderMap[status] || 'border-l-gray-500'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white ${statusColorMap[status] || 'bg-gray-500'}`}>
                  <StatusIcon className="h-8 w-8" />
                </div>
                <div className="flex-1">
                  <div className="mb-2"><ProductTypeTag type={orderDetail.orderType || 'regular'} /></div>
                  <div className="text-xl font-bold text-gray-800 mb-1">{statusTextMap[status] || status}</div>
                  <div className="text-sm text-gray-500">{statusDescMap[status] || ''}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-5">
            <CardHeader className="border-b"><CardTitle className="text-base font-bold">订单信息</CardTitle></CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-4">
                <InfoRow label="订单编号">{orderDetail.orderNo}</InfoRow>
                <InfoRow label="下单时间">{formatDate(orderDetail.createTime)}</InfoRow>
                <InfoRow label="订单类型"><ProductTypeTag type={orderDetail.orderType || 'regular'} /></InfoRow>
                <InfoRow label="商品分类"><Badge variant="outline">{categoryText}</Badge></InfoRow>
                <InfoRow label="交易模式">
                  <Badge variant={tradeModeText === '拍卖' ? 'outline' : 'default'}>{tradeModeText}</Badge>
                </InfoRow>
                <InfoRow label="配送方式">{deliveryMethodText}</InfoRow>
                <InfoRow label="支付方式">{orderDetail.payMethod || '-'}</InfoRow>
                <InfoRow label="订单备注">{orderDetail.remark || '-'}</InfoRow>
                {orderDetail.prescriptionRequired && (
                  <InfoRow label="处方审核">
                    <Badge variant={prescriptionStatusBadgeVariant}>{prescriptionStatusText}</Badge>
                  </InfoRow>
                )}
                {orderDetail.prescriptionImage && (
                  <InfoRow label="处方图片">
                    <Button variant="outline" size="sm" onClick={() => handleViewPrescription(orderDetail.prescriptionImage!)}>
                      <Eye className="h-4 w-4 mr-1" />查看处方
                    </Button>
                  </InfoRow>
                )}
                {orderDetail.payTime && <InfoRow label="支付时间">{formatDate(orderDetail.payTime)}</InfoRow>}
                {orderDetail.shipTime && <InfoRow label="发货时间">{formatDate(orderDetail.shipTime)}</InfoRow>}
                {orderDetail.completeTime && <InfoRow label="完成时间">{formatDate(orderDetail.completeTime)}</InfoRow>}
                {orderDetail.cancelTime && <InfoRow label="取消时间">{formatDate(orderDetail.cancelTime)}</InfoRow>}
              </div>
            </CardContent>
          </Card>

          {isAuctionOrder && (
            <Card className="mb-5 border-l-4 border-l-yellow-500">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">拍卖信息</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="flex items-center justify-center gap-2 text-lg font-bold text-red-500 py-4">
                  <Clock className="h-5 w-5" />
                  <span className="text-gray-600 text-base">距离结束:</span>
                  <span className="font-mono">{auctionCountdown}</span>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">当前出价</span><span className="text-lg font-bold text-red-500">¥{orderDetail.auctionCurrentPrice?.toFixed(2) || '0.00'}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">出价次数</span><span className="text-lg font-bold text-gray-800">{orderDetail.auctionBidCount || 0}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">起拍价</span><span className="text-lg font-bold text-gray-800">¥{orderDetail.auctionStartPrice?.toFixed(2) || '0.00'}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">保证金</span><span className="text-lg font-bold text-gray-800">¥{orderDetail.auctionDeposit?.toFixed(2) || '0.00'}</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isCrowdfundingOrder && (
            <Card className="mb-5 border-l-4 border-l-blue-500">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">众筹信息</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="py-5">
                  <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                      style={{ width: `${crowdfundingInfo.progress}%` }}
                    >
                      {crowdfundingInfo.progress > 20 && (
                        <span className="text-xs text-white font-medium">{crowdfundingInfo.progress}%</span>
                      )}
                    </div>
                  </div>
                  {crowdfundingInfo.progress <= 20 && (
                    <span className="text-xs text-gray-600 mt-1">{crowdfundingInfo.progress}%</span>
                  )}
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">已筹金额</span><span className="text-lg font-bold text-red-500">¥{orderDetail.crowdfundingCurrentAmount?.toFixed(2) || '0.00'}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">目标金额</span><span className="text-lg font-bold text-gray-800">¥{orderDetail.crowdfundingTargetAmount?.toFixed(2) || '0.00'}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">支持人数</span><span className="text-lg font-bold text-gray-800">{orderDetail.crowdfundingBackerCount || 0}</span></div>
                    <div className="flex flex-col gap-2"><span className="text-sm text-gray-500">剩余时间</span><span className="text-lg font-bold text-gray-800">{crowdfundingInfo.endTime ? formatDate(crowdfundingInfo.endTime) : '-'}</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isLivePetOrder && (
            <Card className="mb-5">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">活体宠物信息</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <InfoRow label="品种名称">{orderDetail.breedName || '-'}</InfoRow>
                  <InfoRow label="宠物性别">
                    <span className="flex items-center gap-1"><PetGenderIcon className={`h-4 w-4 ${petGenderColor}`} />{petGenderText}</span>
                  </InfoRow>
                  <InfoRow label="出生日期">{orderDetail.petBirthDate ? formatDate(orderDetail.petBirthDate) : '-'}</InfoRow>
                  <InfoRow label="体重">{orderDetail.petWeight ? `${orderDetail.petWeight}kg` : '-'}</InfoRow>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="font-semibold text-blue-500 mb-3">宠物照片</h4>
                  <ImageGallery images={orderDetail.actualPhotos || []} />
                </div>
                <div className="border-t border-gray-100 pt-4 mt-4">
                  <h4 className="font-semibold text-blue-500 mb-3">宠物视频</h4>
                  <VideoPlayer videoUrl={orderDetail.petVideo || ''} />
                </div>
                {orderDetail.healthRecords && orderDetail.healthRecords.length > 0 && (
                  <div className="border-t border-gray-100 pt-4 mt-4">
                    <h4 className="font-semibold text-blue-500 mb-3">健康档案</h4>
                    <div className="flex flex-col gap-3">
                      {orderDetail.healthRecords.map((record, index) => (
                        <Alert key={index} className="border-green-200 bg-green-50">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <AlertTitle className="text-green-700">{record.title || '健康记录'}</AlertTitle>
                          <AlertDescription className="text-green-600">{record.content}</AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                )}
                {orderDetail.specialNotes && (
                  <div className="border-t border-gray-100 pt-4 mt-4">
                    <h4 className="font-semibold text-blue-500 mb-3">特殊说明</h4>
                    <Alert className="border-yellow-200 bg-yellow-50">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <AlertTitle className="text-yellow-700">活体宠物配送注意事项</AlertTitle>
                      <AlertDescription className="text-yellow-600">{orderDetail.specialNotes}</AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {isRegularOrder && (
            <Card className="mb-5">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">商品信息</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="flex flex-col gap-4">
                  {(orderDetail.items || []).map((item, idx) => {
                    const price = Number(item.price) || 0
                    const quantity = Number(item.quantity) || 0
                    const subtotal = Number(item.subtotal ?? price * quantity) || 0
                    return (
                      <div key={`${item.productId}-${idx}`} className="flex items-center py-3 border-b border-gray-100 last:border-b-0">
                        {item.productImage ? (
                          <img src={item.productImage} className="w-20 h-20 rounded object-cover flex-shrink-0" alt={item.productName || ''} />
                        ) : (
                          <div className="w-20 h-20 rounded bg-gray-100 flex items-center justify-center text-3xl flex-shrink-0">🦴</div>
                        )}
                        <div className="flex-1 ml-4">
                          <div className="font-medium text-gray-800 mb-1">{item.productName || '商品'}</div>
                          <div className="text-sm text-gray-500">¥{price.toFixed(2)} x {quantity}</div>
                        </div>
                        <div className="text-lg font-bold text-red-500">¥{subtotal.toFixed(2)}</div>
                      </div>
                    )
                  })}
                </div>
                <div className="border-t border-gray-100 mt-4 pt-4">
                  <div className="flex justify-between py-2 text-sm text-gray-600"><span>商品总价</span><span>¥{((Number(orderDetail.totalPrice) || 0) - (Number(orderDetail.freight) || 0)).toFixed(2)}</span></div>
                  <div className="flex justify-between py-2 text-sm text-gray-600"><span>运费</span><span>¥{(Number(orderDetail.freight) || 0).toFixed(2)}</span></div>
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <div className="flex justify-between py-2 text-base font-bold text-gray-800">
                      <span>实付金额</span><span className="text-xl text-red-500">¥{(Number(orderDetail.totalPrice) || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isLivePetOrder && (
            <Card className="mb-5">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">费用明细</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="flex justify-between py-2 text-sm text-gray-600"><span>宠物价格</span><span>¥{((Number(orderDetail.totalPrice) || 0) - (Number(orderDetail.freight) || 0)).toFixed(2)}</span></div>
                <div className="flex justify-between py-2 text-sm text-gray-600"><span>物流费用</span><span>¥{(Number(orderDetail.freight) || 0).toFixed(2)}</span></div>
                <div className="border-t border-gray-100 mt-2 pt-2">
                  <div className="flex justify-between py-2 text-base font-bold text-gray-800">
                    <span>实付金额</span><span className="text-xl text-red-500">¥{(Number(orderDetail.totalPrice) || 0).toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="mb-5">
            <CardHeader className="border-b"><CardTitle className="text-base font-bold">配送信息</CardTitle></CardHeader>
            <CardContent className="pt-4">
              <div className="flex flex-col gap-3">
                <div className="flex py-2"><span className="text-gray-500 w-24 shrink-0">配送方式</span><span className="text-gray-800">{deliveryMethodText}</span></div>
                {(orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express') && (
                  <>
                    <div className="flex py-2"><span className="text-gray-500 w-24 shrink-0">物流公司</span><span className="text-gray-800">{orderDetail.logisticsCompany || '-'}</span></div>
                    <div className="flex py-2"><span className="text-gray-500 w-24 shrink-0">物流单号</span><span className="text-gray-800">{orderDetail.trackingNumber || '-'}</span></div>
                  </>
                )}
                {orderDetail.deliveryMethod === 'pickup' && (
                  <>
                    <div className="flex py-2"><span className="text-gray-500 w-24 shrink-0">自提门店</span><span className="text-gray-800">{orderDetail.merchantName || '-'}</span></div>
                    <div className="flex py-2"><span className="text-gray-500 w-24 shrink-0">门店地址</span><span className="text-gray-800">{orderDetail.merchantAddress || '-'}</span></div>
                  </>
                )}
                {orderDetail.address && (orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express') && (
                  <div className="flex py-2">
                    <span className="text-gray-500 w-24 shrink-0">收货地址</span>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-4 text-gray-600">
                        <span className="flex items-center gap-1"><User className="h-4 w-4 text-gray-400" /><span className="font-medium text-gray-800">{orderDetail.address.name}</span></span>
                        <span className="flex items-center gap-1"><Phone className="h-4 w-4 text-gray-400" /><span>{orderDetail.address.phone}</span></span>
                      </div>
                      <div className="flex items-start gap-1 text-gray-600 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <span>{orderDetail.address.address}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {orderDetail.timeline && orderDetail.timeline.length > 0 && (
            <Card className="mb-5">
              <CardHeader className="border-b"><CardTitle className="text-base font-bold">物流跟踪</CardTitle></CardHeader>
              <CardContent className="pt-4">
                <div className="relative">
                  {orderDetail.timeline.map((item, index) => (
                    <div key={index} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full ${index === 0 ? (statusColorMap[status] || 'bg-gray-500') : 'bg-gray-300'}`} />
                        {index < orderDetail.timeline!.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 mt-1" />}
                      </div>
                      <div className="flex-1 pb-1">
                        <div className="font-medium text-gray-800 mb-1">{item.status}</div>
                        <div className="text-sm text-gray-500">{item.description}</div>
                        <div className="text-xs text-gray-400 mt-1">{item.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-3 py-5">
            {canPay && <Button size="lg" onClick={handlePay}>去支付</Button>}
            {canConfirm && <Button size="lg" className="bg-green-500 hover:bg-green-600" onClick={() => setConfirmDialogVisible(true)}>确认收货</Button>}
            {canCancel && <Button variant="destructive" size="lg" onClick={() => setCancelDialogVisible(true)}>取消订单</Button>}
            {canRefund && <Button variant="outline" size="lg" className="text-yellow-600 border-yellow-300 hover:bg-yellow-50" onClick={() => setRefundDialogVisible(true)}>申请退款</Button>}
          </div>
        </>
      )}

      <Dialog open={cancelDialogVisible} onOpenChange={setCancelDialogVisible}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>确认取消订单</DialogTitle></DialogHeader>
          <DialogDescription>确定要取消该订单吗？此操作不可恢复。</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogVisible(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmCancel}>确认取消</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={refundDialogVisible} onOpenChange={setRefundDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>申请退款</DialogTitle></DialogHeader>
          <DialogDescription>请填写退款原因后提交申请。</DialogDescription>
          <div className="py-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">退款原因 <span className="text-red-500">*</span></label>
            <textarea
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="w-full h-24 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              placeholder="请输入退款原因"
              maxLength={200}
            />
            <div className="text-right text-xs text-gray-400 mt-1">{refundReason.length}/200</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundDialogVisible(false)}>取消</Button>
            <Button onClick={confirmRefund}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDialogVisible} onOpenChange={setConfirmDialogVisible}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>确认收货</DialogTitle></DialogHeader>
          <DialogDescription>确认已收到商品吗？确认后订单将完成。</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialogVisible(false)}>取消</Button>
            <Button className="bg-green-500 hover:bg-green-600" onClick={confirmReceive}>确认收货</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={qrCodeDialogVisible} onOpenChange={setQrCodeDialogVisible}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>核销码</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">出示核销二维码供商家扫码核销</DialogDescription>
          <div className="text-center">
            <div className="flex justify-center my-5 p-4 bg-gray-50 rounded-lg">
              <QRCode value={JSON.stringify({ orderId: orderDetail?.id, type: 'verification' })} size={260} level="H" options={QR_OPTIONS} />
            </div>
            <Alert className="text-left">
              <AlertTitle>使用说明</AlertTitle>
              <AlertDescription>
                <p className="my-2 text-sm leading-relaxed">请向商家出示此二维码，商家扫码后即可完成核销。</p>
                <p className="my-2 text-sm leading-relaxed">核销地点：{orderDetail?.merchantName || '门店'}</p>
                {orderDetail?.merchantAddress && <p className="my-2 text-sm leading-relaxed">地址：{orderDetail.merchantAddress}</p>}
              </AlertDescription>
            </Alert>
            <div className="mt-5">
              <div className="border-t border-gray-100 pt-4">
                <span className="text-sm text-gray-500">核销码</span>
                <div className="mt-3"><Badge className="text-lg px-6 py-3 tracking-wider">{orderDetail?.verificationCode || `NO-${orderDetail?.id}`}</Badge></div>
              </div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setQrCodeDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={prescriptionImageVisible} onOpenChange={setPrescriptionImageVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader><DialogTitle>处方图片</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">查看处方图片</DialogDescription>
          <div className="flex justify-center items-center min-h-[400px] bg-gray-50 rounded-lg">
            <img src={currentPrescriptionImage} className="max-w-full max-h-[500px] object-contain" alt="处方图片" />
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setPrescriptionImageVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
