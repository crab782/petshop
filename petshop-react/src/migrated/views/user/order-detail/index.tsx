// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/order-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { CircleCheck, Clock, X, Info, Truck, MapPin, Phone, User, Venus, Mars, Calendar, Scale, Ticket, Eye, RefreshCw, AlertTriangle, CheckCircle } from '@/migration/compat/icons'
import { QRCode } from 'qrcode'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { ImageGallery } from '@/components/business/ImageGallery'
import { VideoPlayer } from '@/components/business/VideoPlayer'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Alert } from '@/components/ui/alert'
import { AlertTitle } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert'
import {
  getOrderById,
  cancelOrder,
  refundOrder,
  confirmReceiveOrder,
  type OrderDetail
} from '@/api/user'
import { DynamicComponent } from '@/migration/compat/jsx'
import { QRCode } from '@/components/business/QRCode'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const orderDetail = ref<OrderDetail | null>(null)
const cancelDialogVisible = ref(false)
const refundDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const refundReason = ref('')
const qrCodeDialogVisible = ref(false)
const prescriptionImageVisible = ref(false)
const currentPrescriptionImage = ref('')
const countdownTimer = ref<number | null>(null)
const auctionCountdown = ref('')

const isLivePetOrder = computed(() => {
  return orderDetail.value?.orderType === 'live_pet'
})

const isRegularOrder = computed(() => {
  return orderDetail.value?.orderType === 'regular' || !orderDetail.value?.orderType
})

const deliveryMethodText = computed(() => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[orderDetail.value?.deliveryMethod || ''] || orderDetail.value?.deliveryMethod || '-'
})

const petGenderIcon = computed(() => {
  return orderDetail.value?.petGender === 'female' ? Venus : Mars
})

const petGenderColor = computed(() => {
  return orderDetail.value?.petGender === 'female' ? 'text-red-500' : 'text-blue-500'
})

const petGenderText = computed(() => {
  return orderDetail.value?.petGender === 'female' ? '母' : orderDetail.value?.petGender === 'male' ? '公' : '-'
})

const categoryText = computed(() => {
  const map: Record<string, string> = {
    'food': '宠物食品',
    'supplies': '宠物用品',
    'medical': '宠物医疗',
    'service': '宠物服务',
    'toy': '宠物玩具',
    'clothing': '宠物服饰',
    'cleaning': '宠物清洁'
  }
  return map[orderDetail.value?.category || ''] || orderDetail.value?.category || '未分类'
})

const tradeModeText = computed(() => {
  const map: Record<string, string> = {
    'retail': '零售',
    'wholesale': '批发',
    'auction': '拍卖',
    'crowdfunding': '众筹'
  }
  return map[orderDetail.value?.tradeMode || 'retail'] || '零售'
})

const prescriptionStatusText = computed(() => {
  const map: Record<string, string> = {
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝'
  }
  return map[orderDetail.value?.prescriptionStatus || ''] || '-'
})

const prescriptionStatusBadgeVariant = computed((): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'pending': 'outline',
    'approved': 'secondary',
    'rejected': 'destructive'
  }
  return map[orderDetail.value?.prescriptionStatus || ''] || 'outline'
})

const isAuctionOrder = computed(() => {
  return orderDetail.value?.tradeMode === 'auction'
})

const isCrowdfundingOrder = computed(() => {
  return orderDetail.value?.tradeMode === 'crowdfunding'
})

const crowdfundingProgress = computed(() => {
  if (!orderDetail.value?.crowdfundingConfig) return 0
  try {
    const config = JSON.parse(orderDetail.value.crowdfundingConfig)
    return Math.min(100, Math.round((config.currentAmount / config.targetAmount) * 100))
  } catch {
    return 0
  }
})

const crowdfundingEndTime = computed(() => {
  if (!orderDetail.value?.crowdfundingConfig) return null
  try {
    const config = JSON.parse(orderDetail.value.crowdfundingConfig)
    return config.endTime
  } catch {
    return null
  }
})

const orderId = computed(() => Number(route.params.id))

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'bg-yellow-500',
    'paid': 'bg-blue-500',
    'shipped': 'bg-gray-500',
    'completed': 'bg-green-500',
    'cancelled': 'bg-red-500',
    'refunding': 'bg-yellow-500',
    'refunded': 'bg-gray-500'
  }
  return map[status] || 'bg-gray-500'
}

const getStatusBorderColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'border-l-yellow-500',
    'paid': 'border-l-blue-500',
    'shipped': 'border-l-gray-500',
    'completed': 'border-l-green-500',
    'cancelled': 'border-l-red-500',
    'refunding': 'border-l-yellow-500',
    'refunded': 'border-l-gray-500'
  }
  return map[status] || 'border-l-gray-500'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunding': '退款中',
    'refunded': '已退款'
  }
  return map[status] || status
}

const getStatusDesc = (status: string) => {
  const map: Record<string, string> = {
    'pending': '请尽快完成支付',
    'paid': '商家将尽快发货',
    'shipped': '商品正在配送中',
    'completed': '感谢您的购买',
    'cancelled': '订单已取消',
    'refunding': '退款申请处理中',
    'refunded': '退款已完成'
  }
  return map[status] || ''
}

const getStatusIcon = (status: string) => {
  const map: Record<string, typeof CircleCheck> = {
    'completed': CircleCheck,
    'pending': Clock,
    'cancelled': X,
    'shipped': Truck
  }
  return map[status] || Info
}

const canCancel = computed(() => {
  return orderDetail.value?.status === 'pending'
})

const canRefund = computed(() => {
  return orderDetail.value?.status === 'paid' || orderDetail.value?.status === 'shipped'
})

const canConfirm = computed(() => {
  return orderDetail.value?.status === 'shipped'
})

const canPay = computed(() => {
  return orderDetail.value?.status === 'pending'
})

const fetchOrderDetail = async () => {
  loading.value = true
  try {
    if (!orderId.value) {
      toast.error('订单ID不存在')
      loading.value = false
      return
    }
    
    const res = await getOrderById(orderId.value)
    orderDetail.value = res
  } catch (error) {
    console.error('Error fetching order detail:', error)
    toast.error('获取订单详情失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  try {
    await cancelOrder(orderId.value)
    toast.success('订单已取消')
    cancelDialogVisible.value = false
    fetchOrderDetail()
  } catch {
    toast.error('取消订单失败')
  }
}

const handleRefund = () => {
  refundDialogVisible.value = true
}

const confirmRefund = async () => {
  if (!refundReason.value.trim()) {
    toast.warning('请输入退款原因')
    return
  }
  try {
    await refundOrder(orderId.value, refundReason.value)
    toast.success('退款申请已提交')
    refundDialogVisible.value = false
    refundReason.value = ''
    fetchOrderDetail()
  } catch {
    toast.error('退款申请失败')
  }
}

const handleConfirm = () => {
  confirmDialogVisible.value = true
}

const confirmReceive = async () => {
  try {
    await confirmReceiveOrder(orderId.value)
    toast.success('已确认收货')
    confirmDialogVisible.value = false
    fetchOrderDetail()
  } catch {
    toast.error('确认收货失败')
  }
}

const handlePay = () => {
  router.push({ path: '/user/pay', query: { orderId: orderId.value } })
}

const handleViewQrCode = () => {
  qrCodeDialogVisible.value = true
}

const handleViewPrescription = (imageUrl: string) => {
  currentPrescriptionImage.value = imageUrl
  prescriptionImageVisible.value = true
}

const startAuctionCountdown = () => {
  if (!orderDetail.value?.auctionConfig) return
  
  try {
    const config = JSON.parse(orderDetail.value.auctionConfig)
    const endTime = new Date(config.endTime).getTime()
    
    if (countdownTimer.value) {
      clearInterval(countdownTimer.value)
    }
    
    countdownTimer.value = window.setInterval(() => {
      const now = new Date().getTime()
      const diff = endTime - now
      
      if (diff <= 0) {
        auctionCountdown.value = '已结束'
        if (countdownTimer.value) {
          clearInterval(countdownTimer.value)
        }
        return
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      auctionCountdown.value = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }, 1000)
  } catch (error) {
    console.error('解析拍卖配置失败:', error)
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchOrderDetail()
  if (isAuctionOrder.value) {
    startAuctionCountdown()
  }
})

    return { __jsx: () => (
<div className={"vs-5qk8jr order-detail max-w-[900px] mx-auto p-5"}><Card className={"p-12"}><div className={"flex items-center justify-center gap-2"}><div className={"animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"} />
 加载中... </div></Card>
null
<><Card className={"mb-5"}><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><span className={"text-lg font-bold"}>订单详情</span>
<Button variant={"outline"} onClick={(e) => { router.back() }}>返回</Button></div></CardHeader></Card>
<Card className={cn("", ['mb-5 border-l-4', getStatusBorderColor(orderDetail.value?.status)])}><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={cn("", ['w-14 h-14 rounded-full flex items-center justify-center text-white', getStatusColor(orderDetail.value?.status)])}><DynamicComponent className={"h-8 w-8"} is={getStatusIcon(orderDetail.value?.status)} /></div>
<div className={"flex-1"}><div className={"mb-2"}><ProductTypeTag type={orderDetail.value?.orderType || 'regular'} /></div>
<div className={"text-xl font-bold text-gray-800 mb-1"}>{getStatusText(orderDetail.value?.status)}</div>
<div className={"text-sm text-gray-500"}>{getStatusDesc(orderDetail.value?.status)}</div></div></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>订单信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>订单编号</span>
<span className={"text-gray-800"}>{orderDetail.value?.orderNo}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>下单时间</span>
<span className={"text-gray-800"}>{formatDate(orderDetail.value?.createTime)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>订单类型</span>
<span ><ProductTypeTag type={orderDetail.value?.orderType || 'regular'} /></span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>商品分类</span>
<Badge variant={"outline"}>{categoryText.value}</Badge></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>交易模式</span>
<Badge variant={tradeModeText.value === '拍卖' ? 'outline' : 'default'}>{tradeModeText.value}</Badge></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>配送方式</span>
<span className={"text-gray-800"}>{deliveryMethodText.value}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>支付方式</span>
<span className={"text-gray-800"}>{orderDetail.value?.payMethod || '-'}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>订单备注</span>
<span className={"text-gray-800"}>{orderDetail.value?.remark || '-'}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>处方审核</span>
<Badge variant={prescriptionStatusBadgeVariant.value}>{prescriptionStatusText.value}</Badge></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>处方图片</span>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewPrescription(orderDetail.value?.prescriptionImage) }}><Eye className={"h-4 w-4 mr-1"} />
 查看处方 </Button></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>支付时间</span>
<span className={"text-gray-800"}>{formatDate(orderDetail.value?.payTime)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>发货时间</span>
<span className={"text-gray-800"}>{formatDate(orderDetail.value?.shipTime)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>完成时间</span>
<span className={"text-gray-800"}>{formatDate(orderDetail.value?.completeTime)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>取消时间</span>
<span className={"text-gray-800"}>{formatDate(orderDetail.value?.cancelTime)}</span></div></div></CardContent></Card>
<Card className={"mb-5 border-l-4 border-l-yellow-500"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>拍卖信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"flex items-center justify-center gap-2 text-lg font-bold text-red-500 py-4"}><Clock className={"h-5 w-5"} />
<span className={"text-gray-600 text-base"}>距离结束:</span>
<span className={"font-mono"}>{auctionCountdown.value}</span></div>
<div className={"border-t border-gray-100 pt-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>当前出价</span>
<span className={"text-lg font-bold text-red-500"}>¥
{orderDetail.value?.auctionCurrentPrice?.toFixed(2) || '0.00'}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>出价次数</span>
<span className={"text-lg font-bold text-gray-800"}>{orderDetail.value?.auctionBidCount || 0}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>起拍价</span>
<span className={"text-lg font-bold text-gray-800"}>¥
{orderDetail.value?.auctionStartPrice?.toFixed(2) || '0.00'}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>保证金</span>
<span className={"text-lg font-bold text-gray-800"}>¥
{orderDetail.value?.auctionDeposit?.toFixed(2) || '0.00'}</span></div></div></div></CardContent></Card>
<Card className={"mb-5 border-l-4 border-l-blue-500"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>众筹信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"py-5"}><div className={"w-full bg-gray-200 rounded-full h-5 overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full transition-all duration-300 flex items-center justify-end pr-2"} style={[{ width: `${crowdfundingProgress}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><span className={"text-xs text-white font-medium"}>{crowdfundingProgress.value}
%</span></div></div>
<span className={"text-xs text-gray-600 mt-1"}>{crowdfundingProgress.value}
%</span></div>
<div className={"border-t border-gray-100 pt-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>已筹金额</span>
<span className={"text-lg font-bold text-red-500"}>¥
{orderDetail.value?.crowdfundingCurrentAmount?.toFixed(2) || '0.00'}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>目标金额</span>
<span className={"text-lg font-bold text-gray-800"}>¥
{orderDetail.value?.crowdfundingTargetAmount?.toFixed(2) || '0.00'}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>支持人数</span>
<span className={"text-lg font-bold text-gray-800"}>{orderDetail.value?.crowdfundingBackerCount || 0}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-gray-500"}>剩余时间</span>
<span className={"text-lg font-bold text-gray-800"}>{crowdfundingEndTime.value ? formatDate(crowdfundingEndTime.value) : '-'}</span></div></div></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>活体宠物信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"grid grid-cols-2 gap-4 mb-4"}><div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>品种名称</span>
<span className={"text-gray-800"}>{orderDetail.value?.breedName || '-'}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>宠物性别</span>
<span className={"flex items-center gap-1"}><DynamicComponent is={petGenderIcon.value} className={cn("", ['h-4 w-4', petGenderColor.value])} />
 
{petGenderText.value}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>出生日期</span>
<span className={"text-gray-800"}>{orderDetail.value?.petBirthDate ? formatDate(orderDetail.value?.petBirthDate) : '-'}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"text-gray-500 w-24 shrink-0"}>体重</span>
<span className={"text-gray-800"}>{orderDetail.value?.petWeight ? orderDetail.value?.petWeight + 'kg' : '-'}</span></div></div>
<div className={"border-t border-gray-100 pt-4"}><h4 className={"font-semibold text-blue-500 mb-3"}>宠物照片</h4>
<ImageGallery images={orderDetail.value?.actualPhotos || []} /></div>
<div className={"border-t border-gray-100 pt-4 mt-4"}><h4 className={"font-semibold text-blue-500 mb-3"}>宠物视频</h4>
<VideoPlayer videoUrl={orderDetail.value?.petVideo || ''} /></div>
<div className={"border-t border-gray-100 pt-4 mt-4"}><h4 className={"font-semibold text-blue-500 mb-3"}>健康档案</h4>
<div className={"flex flex-col gap-3"}>{((orderDetail.value as any).healthRecords)?.map((record, index) => (<Alert className={"border-green-200 bg-green-50"} key={index}><CheckCircle className={"h-4 w-4 text-green-500"} />
<AlertTitle className={"text-green-700"}>{record.title || '健康记录'}</AlertTitle>
<AlertDescription className={"text-green-600"}>{record.content}</AlertDescription></Alert>))}</div></div>
<div className={"border-t border-gray-100 pt-4 mt-4"}><h4 className={"font-semibold text-blue-500 mb-3"}>特殊说明</h4>
<Alert className={"border-yellow-200 bg-yellow-50"}><AlertTriangle className={"h-4 w-4 text-yellow-500"} />
<AlertTitle className={"text-yellow-700"}>活体宠物配送注意事项</AlertTitle>
<AlertDescription className={"text-yellow-600"}>{(orderDetail.value as any).specialNotes}</AlertDescription></Alert></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>商品信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"flex flex-col gap-4"}>{(orderDetail.value?.items)?.map((item) => (<div className={"flex items-center py-3 border-b border-gray-100 last:border-b-0"} key={item.id}><img className={"w-20 h-20 rounded object-cover flex-shrink-0"} src={item.productImage || 'https://via.placeholder.com/80x80'} alt={true} />
<div className={"flex-1 ml-4"}><div className={"font-medium text-gray-800 mb-1"}>{item.productName}</div>
<div className={"text-sm text-gray-500"}>¥
{item.price.toFixed(2)}
 x 
{item.quantity}</div></div>
<div className={"text-lg font-bold text-red-500"}>¥
{item.subtotal.toFixed(2)}</div></div>))}</div>
<div className={"border-t border-gray-100 mt-4 pt-4"}><div className={"flex justify-between py-2 text-sm text-gray-600"}><span >商品总价</span>
<span >¥
{(orderDetail.value?.totalPrice - orderDetail.value?.freight).toFixed(2)}</span></div>
<div className={"flex justify-between py-2 text-sm text-gray-600"}><span >运费</span>
<span >¥
{orderDetail.value?.freight.toFixed(2)}</span></div>
<div className={"border-t border-gray-100 mt-2 pt-2"}><div className={"flex justify-between py-2 text-base font-bold text-gray-800"}><span >实付金额</span>
<span className={"text-xl text-red-500"}>¥
{orderDetail.value?.totalPrice.toFixed(2)}</span></div></div></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>费用明细</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"flex justify-between py-2 text-sm text-gray-600"}><span >宠物价格</span>
<span >¥
{(orderDetail.value?.totalPrice - orderDetail.value?.freight).toFixed(2)}</span></div>
<div className={"flex justify-between py-2 text-sm text-gray-600"}><span >物流费用</span>
<span >¥
{orderDetail.value?.freight.toFixed(2)}</span></div>
<div className={"border-t border-gray-100 mt-2 pt-2"}><div className={"flex justify-between py-2 text-base font-bold text-gray-800"}><span >实付金额</span>
<span className={"text-xl text-red-500"}>¥
{orderDetail.value?.totalPrice.toFixed(2)}</span></div></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>配送信息</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"flex flex-col gap-3"}><div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>配送方式</span>
<span className={"text-gray-800"}>{deliveryMethodText.value}</span></div>
<div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>物流公司</span>
<span className={"text-gray-800"}>{orderDetail.value?.logisticsCompany || '-'}</span></div>
<div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>物流单号</span>
<span className={"text-gray-800"}>{orderDetail.value?.trackingNumber || '-'}</span></div>
<div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>自提门店</span>
<span className={"text-gray-800"}>{orderDetail.value?.merchantName || '-'}</span></div>
<div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>门店地址</span>
<span className={"text-gray-800"}>{orderDetail.value?.merchantAddress || '-'}</span></div>
<div className={"flex py-2"}><span className={"text-gray-500 w-24 shrink-0"}>收货地址</span>
<div className={"flex flex-col gap-2"}><div className={"flex items-center gap-4 text-gray-600"}><span className={"flex items-center gap-1"}><User className={"h-4 w-4 text-gray-400"} />
<span className={"font-medium text-gray-800"}>{orderDetail.value?.address.name}</span></span>
<span className={"flex items-center gap-1"}><Phone className={"h-4 w-4 text-gray-400"} />
<span >{orderDetail.value?.address.phone}</span></span></div>
<div className={"flex items-start gap-1 text-gray-600 text-sm"}><MapPin className={"h-4 w-4 text-gray-400 mt-0.5"} />
<span >{orderDetail.value?.address.address}</span></div></div></div></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader className={"border-b"}><CardTitle className={"text-base font-bold"}>物流跟踪</CardTitle></CardHeader>
<CardContent className={"pt-4"}><div className={"relative"}>{(orderDetail.value?.timeline)?.map((item, index) => (<div className={"flex gap-4 pb-6 last:pb-0"} key={index}><div className={"flex flex-col items-center"}><div className={cn("", [
                    'w-3 h-3 rounded-full',
                    index === 0 ? getStatusColor(orderDetail.value?.status) : 'bg-gray-300'
                  ])} />
<div className={"w-0.5 flex-1 bg-gray-200 mt-1"} /></div>
<div className={"flex-1 pb-1"}><div className={"font-medium text-gray-800 mb-1"}>{item.status}</div>
<div className={"text-sm text-gray-500"}>{item.description}</div>
<div className={"text-xs text-gray-400 mt-1"}>{item.time}</div></div></div>))}</div></CardContent></Card>
<div className={"flex justify-end gap-3 py-5"}><Button size={"lg"} onClick={handlePay}>去支付</Button>
<Button className={"bg-green-500 hover:bg-green-600"} size={"lg"} onClick={handleConfirm}>确认收货</Button>
<Button variant={"destructive"} size={"lg"} onClick={handleCancel}>取消订单</Button>
<Button className={"text-yellow-600 border-yellow-300 hover:bg-yellow-50"} variant={"outline"} size={"lg"} onClick={handleRefund}>申请退款</Button></div></>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >确认取消订单</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>确定要取消该订单吗？此操作不可恢复。</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { cancelDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmCancel}>确认取消</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >申请退款</DialogTitle></DialogHeader>
<div className={"py-4"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>退款原因 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full h-24 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"} placeholder={"请输入退款原因"} maxLength={"200"} />
<div className={"text-right text-xs text-gray-400 mt-1"}>{refundReason.value?.length}
/200</div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { refundDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmRefund}>提交申请</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >确认收货</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>确认已收到商品吗？确认后订单将完成。</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button className={"bg-green-500 hover:bg-green-600"} onClick={confirmReceive}>确认收货</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >核销码</DialogTitle></DialogHeader>
<div className={"text-center"}><div className={"flex justify-center my-5 p-4 bg-gray-50 rounded-lg"}><QRCode value={JSON.stringify({ orderId: orderDetail.value?.id, type: 'verification' })} size={260} level={"H"} options={{ margin: 1 }} /></div>
<Alert className={"text-left"}><AlertTitle >使用说明</AlertTitle>
<AlertDescription ><p className={"my-2 text-sm leading-relaxed"}>请向商家出示此二维码，商家扫码后即可完成核销。</p>
<p className={"my-2 text-sm leading-relaxed"}>核销地点：
{orderDetail.value?.merchantName || '门店'}</p>
<p className={"my-2 text-sm leading-relaxed"}>地址：
{orderDetail.value?.merchantAddress}</p></AlertDescription></Alert>
<div className={"mt-5"}><div className={"border-t border-gray-100 pt-4"}><span className={"text-sm text-gray-500"}>核销码</span>
<div className={"mt-3"}><Badge className={"text-lg px-6 py-3 tracking-wider"}>{orderDetail.value?.verificationCode || 'NO-' + orderDetail.value?.id}</Badge></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { qrCodeDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >处方图片</DialogTitle></DialogHeader>
<div className={"flex justify-center items-center min-h-[400px] bg-gray-50 rounded-lg"}><img className={"max-w-full max-h-[500px] object-contain"} src={currentPrescriptionImage.value} alt={"处方图片"} /></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { prescriptionImageVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
