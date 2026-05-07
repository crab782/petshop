﻿﻿﻿﻿﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { CircleCheck, Clock, X, Info, Truck, MapPin, Phone, User, Venus, Mars, Calendar, Scale, Ticket, Eye, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-vue-next'
import QRCode from 'qrcode.vue'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import ImageGallery from '@/components/ImageGallery.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Alert from '@/components/ui/alert/Alert.vue'
import AlertTitle from '@/components/ui/alert/AlertTitle.vue'
import AlertDescription from '@/components/ui/alert/AlertDescription.vue'
import {
  getOrderById,
  cancelOrder,
  refundOrder,
  confirmReceiveOrder,
  type OrderDetail
} from '@/api/user'

const route = useRoute()
const router = useRouter()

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
</script>

<template>
  <div class="order-detail max-w-[900px] mx-auto p-5">
    <Card v-if="loading" class="p-12">
      <div class="flex items-center justify-center gap-2">
        <div class="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        加载中...
      </div>
    </Card>

    <Card v-else-if="!orderDetail" class="p-12">
      <div class="flex flex-col items-center gap-2 text-gray-500">
        <Info class="h-12 w-12 text-gray-300" />
        <span>订单不存在</span>
      </div>
    </Card>

    <template v-else>
      <Card class="mb-5">
        <CardHeader class="border-b">
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold">订单详情</span>
            <Button variant="outline" @click="router.back()">返回</Button>
          </div>
        </CardHeader>
      </Card>

      <Card :class="['mb-5 border-l-4', getStatusBorderColor(orderDetail.status)]">
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div :class="['w-14 h-14 rounded-full flex items-center justify-center text-white', getStatusColor(orderDetail.status)]">
              <component :is="getStatusIcon(orderDetail.status)" class="h-8 w-8" />
            </div>
            <div class="flex-1">
              <div class="mb-2">
                <ProductTypeTag :type="orderDetail.orderType || 'regular'" />
              </div>
              <div class="text-xl font-bold text-gray-800 mb-1">{{ getStatusText(orderDetail.status) }}</div>
              <div class="text-sm text-gray-500">{{ getStatusDesc(orderDetail.status) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">订单信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">订单编号</span>
              <span class="text-gray-800">{{ orderDetail.orderNo }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">下单时间</span>
              <span class="text-gray-800">{{ formatDate(orderDetail.createTime) }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">订单类型</span>
              <span><ProductTypeTag :type="orderDetail.orderType || 'regular'" /></span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">商品分类</span>
              <Badge variant="outline">{{ categoryText }}</Badge>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">交易模式</span>
              <Badge :variant="tradeModeText === '拍卖' ? 'outline' : 'default'">{{ tradeModeText }}</Badge>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">配送方式</span>
              <span class="text-gray-800">{{ deliveryMethodText }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">支付方式</span>
              <span class="text-gray-800">{{ orderDetail.payMethod || '-' }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">订单备注</span>
              <span class="text-gray-800">{{ orderDetail.remark || '-' }}</span>
            </div>
            
            <div v-if="orderDetail.prescriptionRequired" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">处方审核</span>
              <Badge :variant="prescriptionStatusBadgeVariant">{{ prescriptionStatusText }}</Badge>
            </div>
            
            <div v-if="orderDetail.prescriptionImage" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">处方图片</span>
              <Button variant="outline" size="sm" @click="handleViewPrescription(orderDetail.prescriptionImage)">
                <Eye class="h-4 w-4 mr-1" />
                查看处方
              </Button>
            </div>
            
            <div v-if="orderDetail.payTime" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">支付时间</span>
              <span class="text-gray-800">{{ formatDate(orderDetail.payTime) }}</span>
            </div>
            <div v-if="orderDetail.shipTime" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">发货时间</span>
              <span class="text-gray-800">{{ formatDate(orderDetail.shipTime) }}</span>
            </div>
            <div v-if="orderDetail.completeTime" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">完成时间</span>
              <span class="text-gray-800">{{ formatDate(orderDetail.completeTime) }}</span>
            </div>
            <div v-if="orderDetail.cancelTime" class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">取消时间</span>
              <span class="text-gray-800">{{ formatDate(orderDetail.cancelTime) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="isAuctionOrder" class="mb-5 border-l-4 border-l-yellow-500">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">拍卖信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="flex items-center justify-center gap-2 text-lg font-bold text-red-500 py-4">
            <Clock class="h-5 w-5" />
            <span class="text-gray-600 text-base">距离结束:</span>
            <span class="font-mono">{{ auctionCountdown }}</span>
          </div>
          <div class="border-t border-gray-100 pt-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">当前出价</span>
                <span class="text-lg font-bold text-red-500">¥{{ orderDetail.auctionCurrentPrice?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">出价次数</span>
                <span class="text-lg font-bold text-gray-800">{{ orderDetail.auctionBidCount || 0 }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">起拍价</span>
                <span class="text-lg font-bold text-gray-800">¥{{ orderDetail.auctionStartPrice?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">保证金</span>
                <span class="text-lg font-bold text-gray-800">¥{{ orderDetail.auctionDeposit?.toFixed(2) || '0.00' }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="isCrowdfundingOrder" class="mb-5 border-l-4 border-l-blue-500">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">众筹信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="py-5">
            <div class="w-full bg-gray-200 rounded-full h-5 overflow-hidden">
              <div 
                class="h-full bg-blue-500 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                :style="{ width: `${crowdfundingProgress}%` }"
              >
                <span v-if="crowdfundingProgress > 20" class="text-xs text-white font-medium">{{ crowdfundingProgress }}%</span>
              </div>
            </div>
            <span v-if="crowdfundingProgress <= 20" class="text-xs text-gray-600 mt-1">{{ crowdfundingProgress }}%</span>
          </div>
          <div class="border-t border-gray-100 pt-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">已筹金额</span>
                <span class="text-lg font-bold text-red-500">¥{{ orderDetail.crowdfundingCurrentAmount?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">目标金额</span>
                <span class="text-lg font-bold text-gray-800">¥{{ orderDetail.crowdfundingTargetAmount?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">支持人数</span>
                <span class="text-lg font-bold text-gray-800">{{ orderDetail.crowdfundingBackerCount || 0 }}</span>
              </div>
              <div class="flex flex-col gap-2">
                <span class="text-sm text-gray-500">剩余时间</span>
                <span class="text-lg font-bold text-gray-800">{{ crowdfundingEndTime ? formatDate(crowdfundingEndTime) : '-' }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="isLivePetOrder" class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">活体宠物信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">品种名称</span>
              <span class="text-gray-800">{{ orderDetail.breedName || '-' }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">宠物性别</span>
              <span class="flex items-center gap-1">
                <component :is="petGenderIcon" :class="['h-4 w-4', petGenderColor]" />
                {{ petGenderText }}
              </span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">出生日期</span>
              <span class="text-gray-800">{{ orderDetail.petBirthDate ? formatDate(orderDetail.petBirthDate) : '-' }}</span>
            </div>
            <div class="flex border-b border-gray-100 py-3">
              <span class="text-gray-500 w-24 shrink-0">体重</span>
              <span class="text-gray-800">{{ orderDetail.petWeight ? orderDetail.petWeight + 'kg' : '-' }}</span>
            </div>
          </div>

          <div class="border-t border-gray-100 pt-4">
            <h4 class="font-semibold text-blue-500 mb-3">宠物照片</h4>
            <ImageGallery :images="orderDetail.actualPhotos || []" />
          </div>

          <div class="border-t border-gray-100 pt-4 mt-4">
            <h4 class="font-semibold text-blue-500 mb-3">宠物视频</h4>
            <VideoPlayer :video-url="orderDetail.petVideo || ''" />
          </div>

          <div v-if="(orderDetail as any).healthRecords && (orderDetail as any).healthRecords.length > 0" class="border-t border-gray-100 pt-4 mt-4">
            <h4 class="font-semibold text-blue-500 mb-3">健康档案</h4>
            <div class="flex flex-col gap-3">
              <Alert
                v-for="(record, index) in (orderDetail as any).healthRecords"
                :key="index"
                class="border-green-200 bg-green-50"
              >
                <CheckCircle class="h-4 w-4 text-green-500" />
                <AlertTitle class="text-green-700">{{ record.title || '健康记录' }}</AlertTitle>
                <AlertDescription class="text-green-600">{{ record.content }}</AlertDescription>
              </Alert>
            </div>
          </div>

          <div v-if="(orderDetail as any).specialNotes" class="border-t border-gray-100 pt-4 mt-4">
            <h4 class="font-semibold text-blue-500 mb-3">特殊说明</h4>
            <Alert class="border-yellow-200 bg-yellow-50">
              <AlertTriangle class="h-4 w-4 text-yellow-500" />
              <AlertTitle class="text-yellow-700">活体宠物配送注意事项</AlertTitle>
              <AlertDescription class="text-yellow-600">{{ (orderDetail as any).specialNotes }}</AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>

      <Card v-if="isRegularOrder" class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">商品信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="flex flex-col gap-4">
            <div v-for="item in orderDetail.items" :key="item.id" class="flex items-center py-3 border-b border-gray-100 last:border-b-0">
              <img
                :src="item.productImage || 'https://via.placeholder.com/80x80'"
                class="w-20 h-20 rounded object-cover flex-shrink-0"
                alt=""
              />
              <div class="flex-1 ml-4">
                <div class="font-medium text-gray-800 mb-1">{{ item.productName }}</div>
                <div class="text-sm text-gray-500">¥{{ item.price.toFixed(2) }} x {{ item.quantity }}</div>
              </div>
              <div class="text-lg font-bold text-red-500">¥{{ item.subtotal.toFixed(2) }}</div>
            </div>
          </div>
          <div class="border-t border-gray-100 mt-4 pt-4">
            <div class="flex justify-between py-2 text-sm text-gray-600">
              <span>商品总价</span>
              <span>¥{{ (orderDetail.totalPrice - orderDetail.freight).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between py-2 text-sm text-gray-600">
              <span>运费</span>
              <span>¥{{ orderDetail.freight.toFixed(2) }}</span>
            </div>
            <div class="border-t border-gray-100 mt-2 pt-2">
              <div class="flex justify-between py-2 text-base font-bold text-gray-800">
                <span>实付金额</span>
                <span class="text-xl text-red-500">¥{{ orderDetail.totalPrice.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="isLivePetOrder" class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">费用明细</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="flex justify-between py-2 text-sm text-gray-600">
            <span>宠物价格</span>
            <span>¥{{ (orderDetail.totalPrice - orderDetail.freight).toFixed(2) }}</span>
          </div>
          <div class="flex justify-between py-2 text-sm text-gray-600">
            <span>物流费用</span>
            <span>¥{{ orderDetail.freight.toFixed(2) }}</span>
          </div>
          <div class="border-t border-gray-100 mt-2 pt-2">
            <div class="flex justify-between py-2 text-base font-bold text-gray-800">
              <span>实付金额</span>
              <span class="text-xl text-red-500">¥{{ orderDetail.totalPrice.toFixed(2) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">配送信息</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="flex flex-col gap-3">
            <div class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">配送方式</span>
              <span class="text-gray-800">{{ deliveryMethodText }}</span>
            </div>
            <div v-if="orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express'" class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">物流公司</span>
              <span class="text-gray-800">{{ orderDetail.logisticsCompany || '-' }}</span>
            </div>
            <div v-if="orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express'" class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">物流单号</span>
              <span class="text-gray-800">{{ orderDetail.trackingNumber || '-' }}</span>
            </div>
            <div v-if="orderDetail.deliveryMethod === 'pickup'" class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">自提门店</span>
              <span class="text-gray-800">{{ orderDetail.merchantName || '-' }}</span>
            </div>
            <div v-if="orderDetail.deliveryMethod === 'pickup'" class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">门店地址</span>
              <span class="text-gray-800">{{ orderDetail.merchantAddress || '-' }}</span>
            </div>
            <div v-if="orderDetail.address && (orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express')" class="flex py-2">
              <span class="text-gray-500 w-24 shrink-0">收货地址</span>
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-4 text-gray-600">
                  <span class="flex items-center gap-1">
                    <User class="h-4 w-4 text-gray-400" />
                    <span class="font-medium text-gray-800">{{ orderDetail.address.name }}</span>
                  </span>
                  <span class="flex items-center gap-1">
                    <Phone class="h-4 w-4 text-gray-400" />
                    <span>{{ orderDetail.address.phone }}</span>
                  </span>
                </div>
                <div class="flex items-start gap-1 text-gray-600 text-sm">
                  <MapPin class="h-4 w-4 text-gray-400 mt-0.5" />
                  <span>{{ orderDetail.address.address }}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="orderDetail.timeline && orderDetail.timeline.length > 0" class="mb-5">
        <CardHeader class="border-b">
          <CardTitle class="text-base font-bold">物流跟踪</CardTitle>
        </CardHeader>
        <CardContent class="pt-4">
          <div class="relative">
            <div v-for="(item, index) in orderDetail.timeline" :key="index" class="flex gap-4 pb-6 last:pb-0">
              <div class="flex flex-col items-center">
                <div 
                  :class="[
                    'w-3 h-3 rounded-full',
                    index === 0 ? getStatusColor(orderDetail.status) : 'bg-gray-300'
                  ]"
                />
                <div v-if="index < orderDetail.timeline!.length - 1" class="w-0.5 flex-1 bg-gray-200 mt-1" />
              </div>
              <div class="flex-1 pb-1">
                <div class="font-medium text-gray-800 mb-1">{{ item.status }}</div>
                <div class="text-sm text-gray-500">{{ item.description }}</div>
                <div class="text-xs text-gray-400 mt-1">{{ item.time }}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="flex justify-end gap-3 py-5">
        <Button v-if="canPay" size="lg" @click="handlePay">去支付</Button>
        <Button v-if="canConfirm" size="lg" class="bg-green-500 hover:bg-green-600" @click="handleConfirm">确认收货</Button>
        <Button v-if="canCancel" variant="destructive" size="lg" @click="handleCancel">取消订单</Button>
        <Button v-if="canRefund" variant="outline" size="lg" class="text-yellow-600 border-yellow-300 hover:bg-yellow-50" @click="handleRefund">申请退款</Button>
      </div>
    </template>

    <Dialog v-model:open="cancelDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>确认取消订单</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">确定要取消该订单吗？此操作不可恢复。</p>
        <DialogFooter>
          <Button variant="outline" @click="cancelDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmCancel">确认取消</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="refundDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>申请退款</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <label class="text-sm font-medium text-gray-700 mb-2 block">退款原因 <span class="text-red-500">*</span></label>
          <textarea
            v-model="refundReason"
            class="w-full h-24 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            placeholder="请输入退款原因"
            maxlength="200"
          />
          <div class="text-right text-xs text-gray-400 mt-1">{{ refundReason.length }}/200</div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="refundDialogVisible = false">取消</Button>
          <Button @click="confirmRefund">提交申请</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>确认收货</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">确认已收到商品吗？确认后订单将完成。</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button class="bg-green-500 hover:bg-green-600" @click="confirmReceive">确认收货</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="qrCodeDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>核销码</DialogTitle>
        </DialogHeader>
        <div class="text-center">
          <div class="flex justify-center my-5 p-4 bg-gray-50 rounded-lg">
            <qrcode
              :value="JSON.stringify({ orderId: orderDetail?.id, type: 'verification' })"
              :size="260"
              level="H"
              :options="{ margin: 1 }"
            />
          </div>
          <Alert class="text-left">
            <AlertTitle>使用说明</AlertTitle>
            <AlertDescription>
              <p class="my-2 text-sm leading-relaxed">请向商家出示此二维码，商家扫码后即可完成核销。</p>
              <p class="my-2 text-sm leading-relaxed">核销地点：{{ orderDetail?.merchantName || '门店' }}</p>
              <p v-if="orderDetail?.merchantAddress" class="my-2 text-sm leading-relaxed">地址：{{ orderDetail.merchantAddress }}</p>
            </AlertDescription>
          </Alert>
          <div class="mt-5">
            <div class="border-t border-gray-100 pt-4">
              <span class="text-sm text-gray-500">核销码</span>
              <div class="mt-3">
                <Badge class="text-lg px-6 py-3 tracking-wider">
                  {{ orderDetail?.verificationCode || 'NO-' + orderDetail?.id }}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="qrCodeDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="prescriptionImageVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>处方图片</DialogTitle>
        </DialogHeader>
        <div class="flex justify-center items-center min-h-[400px] bg-gray-50 rounded-lg">
          <img
            :src="currentPrescriptionImage"
            class="max-w-full max-h-[500px] object-contain"
            alt="处方图片"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" @click="prescriptionImageVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
