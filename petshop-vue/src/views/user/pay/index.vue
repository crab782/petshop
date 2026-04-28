<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { DollarSign, Timer, CreditCard, Check, X, Loader2, Image as ImageIcon, Truck } from 'lucide-vue-next'
import { payOrder, getOrderById, type OrderDetail } from '@/api/user'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import { Badge } from '@/components/ui/badge'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const paying = ref(false)
const order = ref<OrderDetail | null>(null)
const payMethod = ref('wechat')
const payStatus = ref<'pending' | 'paying' | 'success' | 'failed'>('pending')
const showQRCode = ref(false)
const countdown = ref(0)
const countdownTimer = ref<ReturnType<typeof setInterval> | null>(null)
const payTimer = ref<ReturnType<typeof setInterval> | null>(null)

const payMethodOptions = [
  {
    label: '微信支付',
    value: 'wechat',
    icon: 'Wechat',
    color: '#07c160',
    description: '使用微信扫码支付'
  },
  {
    label: '支付宝',
    value: 'alipay',
    icon: 'AliPay',
    color: '#1677ff',
    description: '使用支付宝扫码支付'
  },
  {
    label: '银行卡支付',
    value: 'bank',
    icon: 'CreditCard',
    color: '#ff6b6b',
    description: '使用银行卡在线支付'
  }
]

const statusConfig = {
  pending: {
    text: '待支付',
    type: 'warning',
    icon: Timer,
    color: '#e6a23c',
    bgColor: 'bg-amber-100 text-amber-700'
  },
  paying: {
    text: '支付中',
    type: 'primary',
    icon: Loader2,
    color: '#409eff',
    bgColor: 'bg-blue-100 text-blue-700'
  },
  success: {
    text: '支付成功',
    type: 'success',
    icon: Check,
    color: '#67c23a',
    bgColor: 'bg-green-100 text-green-700'
  },
  failed: {
    text: '支付失败',
    type: 'danger',
    icon: X,
    color: '#f56c6c',
    bgColor: 'bg-red-100 text-red-700'
  }
}

const currentStatus = computed(() => statusConfig[payStatus.value])

const formatCountdown = computed(() => {
  const minutes = Math.floor(countdown.value / 60)
  const seconds = countdown.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

const isExpired = computed(() => countdown.value <= 0)

const fetchOrderInfo = async () => {
  loading.value = true
  try {
    const orderId = Number(route.query.orderId)
    if (!orderId) {
      toast.error('订单参数缺失')
      router.push('/user/orders')
      return
    }

    const data = await getOrderById(orderId)
    order.value = data

    if (order.value.status !== 'pending') {
      toast.warning('该订单已支付或已取消')
      router.push('/user/orders')
      return
    }

    const createTime = new Date(order.value.createTime).getTime()
    const expireTime = createTime + 30 * 60 * 1000
    countdown.value = Math.max(0, Math.floor((expireTime - Date.now()) / 1000))

    if (countdown.value > 0) {
      startCountdown()
    }
  } catch {
    toast.error('获取订单信息失败')
    router.push('/user/orders')
  } finally {
    loading.value = false
  }
}

const startCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }

  countdownTimer.value = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      stopCountdown()
      toast.warning('订单已超时，请重新下单')
      router.push('/user/orders')
    }
  }, 1000)
}

const stopCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
}

const handlePay = async () => {
  if (!order.value || isExpired.value) {
    toast.error('订单已超时，无法支付')
    return
  }

  const selectedMethod = payMethodOptions.find(m => m.value === payMethod.value)

  if (!confirm(`确定使用${selectedMethod?.label}支付 ¥${order.value.totalPrice.toFixed(2)}？`)) {
    return
  }

  if (payMethod.value === 'bank') {
    await handleBankPay()
  } else {
    await handleQRCodePay()
  }
}

const handleQRCodePay = async () => {
  if (!order.value) return

  payStatus.value = 'paying'
  showQRCode.value = true

  try {
    await payOrder(order.value.id, payMethod.value)

    startPayPolling()
  } catch {
    payStatus.value = 'failed'
    showQRCode.value = false
    toast.error('发起支付失败，请稍后重试')
  }
}

const handleBankPay = async () => {
  if (!order.value) return

  payStatus.value = 'paying'

  try {
    await payOrder(order.value.id, payMethod.value)

    await simulatePayment()

    payStatus.value = 'success'
    toast.success('支付成功')

    setTimeout(() => {
      router.push('/user/orders/detail/' + order.value?.id)
    }, 1500)
  } catch {
    payStatus.value = 'failed'
    toast.error('支付失败，请稍后重试')
  }
}

const startPayPolling = () => {
  let pollCount = 0
  const maxPolls = 60

  payTimer.value = setInterval(async () => {
    pollCount++

    if (pollCount >= maxPolls) {
      stopPayPolling()
      payStatus.value = 'failed'
      showQRCode.value = false
      toast.error('支付超时，请重新支付')
      return
    }

    if (Math.random() > 0.7) {
      await simulatePayment()
      stopPayPolling()
      payStatus.value = 'success'
      showQRCode.value = false
      toast.success('支付成功')

      setTimeout(() => {
        router.push('/user/orders/detail/' + order.value?.id)
      }, 1500)
    }
  }, 2000)
}

const stopPayPolling = () => {
  if (payTimer.value) {
    clearInterval(payTimer.value)
    payTimer.value = null
  }
}

const simulatePayment = () => {
  return new Promise((resolve) => {
    setTimeout(resolve, 1500)
  })
}

const handleCancelPay = () => {
  stopPayPolling()
  showQRCode.value = false
  payStatus.value = 'pending'
}

const handleRetry = () => {
  payStatus.value = 'pending'
  showQRCode.value = false
}

const handleBack = () => {
  router.push('/user/orders')
}

const hasLivePetOrder = computed(() => {
  if (!order.value) return false
  return order.value.items.some((item: any) => item.productType === 'live_pet')
})

const hasPrescriptionItems = computed(() => {
  if (!order.value) return false
  return order.value.items.some((item: any) => item.prescriptionRequired)
})

const hasColdChainItems = computed(() => {
  if (!order.value) return false
  return order.value.items.some((item: any) => item.coldChain)
})

const hasNearExpiryItems = computed(() => {
  if (!order.value) return false
  return order.value.items.some((item: any) => item.isNearExpiry)
})

const prescriptionAuditStatus = ref<'pending' | 'approved' | 'rejected'>('pending')

const generateQRCodeURL = () => {
  const baseURL = 'https://api.qrserver.com/v1/create-qr-code/'
  const size = '200x200'
  const data = `petshop://pay?orderId=${order.value?.id}&amount=${order.value?.totalPrice}&method=${payMethod.value}`
  return `${baseURL}?size=${size}&data=${encodeURIComponent(data)}`
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const placeholder = target.nextElementSibling as HTMLElement
  if (placeholder) {
    placeholder.style.display = 'flex'
  }
}

onMounted(() => {
  fetchOrderInfo()
})

onUnmounted(() => {
  stopCountdown()
  stopPayPolling()
})
</script>

<template>
  <div class="max-w-[700px] mx-auto p-5">
    <Card class="rounded-xl shadow-lg">
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <span class="text-xl font-bold text-gray-800">订单支付</span>
          <Badge :class="currentStatus.bgColor" class="flex items-center gap-1 px-3 py-1">
            <component :is="currentStatus.icon" class="w-4 h-4" :class="{ 'animate-spin': payStatus === 'paying' }" />
            {{ currentStatus.text }}
          </Badge>
        </div>
      </CardHeader>

      <CardContent class="p-0">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <template v-else-if="order">
          <div class="p-5">
            <div class="flex items-start gap-3 p-4 mb-5 bg-blue-50 border border-blue-200 rounded-lg text-blue-700">
              <div class="w-5 h-5 mt-0.5 flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              </div>
              <div class="flex-1">
                <div class="flex items-center py-2">
                  <span class="text-gray-400 w-[80px] flex-shrink-0">订单编号：</span>
                  <span class="text-gray-800 font-medium">{{ order.orderNo }}</span>
                </div>
                <div class="flex items-center py-2">
                  <span class="text-gray-400 w-[80px] flex-shrink-0">下单时间：</span>
                  <span class="text-gray-800 font-medium">{{ order.createTime }}</span>
                </div>
                <div class="flex items-center py-2">
                  <span class="text-gray-400 w-[80px] flex-shrink-0">收货地址：</span>
                  <span class="text-gray-800 font-medium">{{ order.address.name }} {{ order.address.phone }} {{ order.address.address }}</span>
                </div>
              </div>
            </div>

            <div v-if="hasLivePetOrder" class="flex items-center gap-2 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
              <Truck class="w-5 h-5 flex-shrink-0" />
              <span class="text-sm font-medium">该订单包含活体宠物商品，将使用专用物流配送</span>
            </div>

            <div v-if="hasPrescriptionItems" class="flex items-center gap-2 p-4 mb-4 rounded-lg text-sm font-medium"
              :class="{
                'bg-blue-50 border border-blue-200 text-blue-700': prescriptionAuditStatus === 'pending',
                'bg-green-50 border border-green-200 text-green-700': prescriptionAuditStatus === 'approved',
                'bg-red-50 border border-red-200 text-red-700': prescriptionAuditStatus === 'rejected'
              }">
              <Timer v-if="prescriptionAuditStatus === 'pending'" class="w-5 h-5 flex-shrink-0" />
              <Check v-else-if="prescriptionAuditStatus === 'approved'" class="w-5 h-5 flex-shrink-0" />
              <X v-else class="w-5 h-5 flex-shrink-0" />
              <span>
                {{ prescriptionAuditStatus === 'pending' ? '处方待审核，审核通过后方可发货' : prescriptionAuditStatus === 'approved' ? '处方已审核通过，可以正常发货' : '处方审核未通过，请联系客服' }}
              </span>
            </div>

            <div v-if="hasColdChainItems || hasNearExpiryItems" class="flex flex-col gap-1.5 p-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-[13px]">
              <span v-if="hasColdChainItems" class="flex items-center gap-1.5">
                <Truck class="w-4 h-4" />
                <span>该订单包含冷链商品，将使用冷链物流配送</span>
              </span>
              <span v-if="hasNearExpiryItems" class="flex items-center gap-1.5">
                <Timer class="w-4 h-4" />
                <span>该订单包含临期商品，请注意及时使用</span>
              </span>
            </div>

            <div v-if="!isExpired && payStatus === 'pending'" class="flex items-center justify-center p-5 mb-5 bg-gradient-to-br from-red-50 to-white rounded-lg">
              <Timer class="w-5 h-5 text-red-500 mr-2" />
              <span class="text-gray-600 mr-2">支付剩余时间：</span>
              <span class="text-2xl font-bold text-red-500 font-mono">{{ formatCountdown }}</span>
            </div>

            <div v-if="isExpired" class="py-5">
              <div class="flex flex-col items-center justify-center py-8">
                <div class="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <h3 class="text-lg font-bold text-gray-800 mb-2">订单已超时</h3>
                <p class="text-sm text-gray-400 mb-4">该订单已超过支付时限，请重新下单</p>
                <Button @click="handleBack">返回订单列表</Button>
              </div>
            </div>

            <div v-if="!isExpired && !showQRCode" class="mb-5">
              <h3 class="text-base font-semibold text-gray-800 mb-4">商品清单</h3>
              <div class="flex flex-col gap-3">
                <div
                  v-for="item in order.items"
                  :key="item.id"
                  class="flex items-center p-3 bg-gray-50 rounded-lg"
                >
                  <div class="relative w-15 h-15 rounded-md overflow-hidden mr-3 bg-gray-100">
                    <img
                      :src="item.productImage || 'https://via.placeholder.com/60'"
                      :alt="item.productName"
                      class="w-full h-full object-cover"
                      @error="handleImageError"
                    />
                    <div class="absolute inset-0 hidden items-center justify-center bg-gray-200 text-gray-400">
                      <ImageIcon class="w-6 h-6" />
                    </div>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm text-gray-800 mb-1">{{ item.productName }}</div>
                    <div class="flex gap-3 text-xs text-gray-400">
                      <span>¥{{ item.price.toFixed(2) }}</span>
                      <span>x{{ item.quantity }}</span>
                    </div>
                  </div>
                  <div class="text-base font-semibold text-gray-800">
                    ¥{{ item.subtotal.toFixed(2) }}
                  </div>
                </div>
              </div>
            </div>

            <hr v-if="!isExpired && !showQRCode" class="border-gray-200 my-5" />

            <div v-if="!isExpired && !showQRCode" class="py-2">
              <div class="flex justify-between items-center py-2 text-gray-600">
                <span>商品总额：</span>
                <span>¥{{ order.totalPrice.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between items-center py-2 text-gray-600">
                <span>运费：</span>
                <span>¥{{ order.freight.toFixed(2) }}</span>
              </div>
              <hr class="border-gray-200 my-3" />
              <div class="flex justify-between items-center pt-4">
                <span class="text-gray-800">应付金额：</span>
                <span class="text-red-500">
                  <span class="text-lg align-top">¥</span>
                  <span class="text-[28px] font-bold">{{ (order.totalPrice + order.freight).toFixed(2) }}</span>
                </span>
              </div>
            </div>

            <hr v-if="!isExpired && !showQRCode" class="border-gray-200 my-5" />

            <div v-if="!isExpired && !showQRCode" class="py-2">
              <h3 class="text-base font-semibold text-gray-800 mb-4">选择支付方式</h3>
              <div class="flex flex-col gap-3">
                <label
                  v-for="method in payMethodOptions"
                  :key="method.value"
                  :class="[
                    'flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all',
                    payMethod === method.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <input
                    type="radio"
                    :value="method.value"
                    :checked="payMethod === method.value"
                    class="sr-only"
                    @change="payMethod = method.value"
                  />
                  <div :class="[
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0',
                    payMethod === method.value
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ]">
                    <div v-if="payMethod === method.value" class="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <div
                    class="w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold text-white flex-shrink-0 mr-4"
                    :style="{ backgroundColor: method.color }"
                  >
                    <CreditCard v-if="method.icon === 'CreditCard'" class="w-6 h-6" />
                    <span v-else>{{ method.label.charAt(0) }}</span>
                  </div>
                  <div class="flex-1">
                    <div class="text-base font-semibold text-gray-800 mb-1">{{ method.label }}</div>
                    <div class="text-xs text-gray-400">{{ method.description }}</div>
                  </div>
                </label>
              </div>
            </div>

            <div v-if="showQRCode && payStatus === 'paying'" class="text-center py-8">
              <div class="mb-6">
                <h3 class="text-xl text-gray-800 mb-2">{{ payMethodOptions.find(m => m.value === payMethod)?.label }}扫码支付</h3>
                <p class="text-gray-400">请使用{{ payMethodOptions.find(m => m.value === payMethod)?.label }}扫描下方二维码完成支付</p>
              </div>

              <div class="inline-block p-5 bg-white border-2 border-gray-200 rounded-xl mb-5">
                <img :src="generateQRCodeURL()" alt="支付二维码" class="w-[200px] h-[200px]" />
              </div>

              <div class="text-base text-gray-600 mb-5">
                支付金额：
                <span class="text-2xl font-bold text-red-500">¥{{ order.totalPrice.toFixed(2) }}</span>
              </div>

              <div class="flex items-center justify-center gap-2 text-blue-500 mb-4">
                <Loader2 class="w-5 h-5 animate-spin" />
                <span>等待支付中...</span>
              </div>

              <Button variant="ghost" class="text-gray-400" @click="handleCancelPay">
                取消支付
              </Button>
            </div>

            <div v-if="payStatus === 'success'" class="py-5">
              <div class="flex flex-col items-center justify-center py-8">
                <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <Check class="w-8 h-8 text-green-500" />
                </div>
                <h3 class="text-lg font-bold text-gray-800 mb-2">支付成功</h3>
                <p class="text-sm text-gray-400">您的订单已支付成功，即将跳转到订单列表</p>
              </div>
            </div>

            <div v-if="payStatus === 'failed'" class="py-5">
              <div class="flex flex-col items-center justify-center py-8">
                <div class="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                  <X class="w-8 h-8 text-red-500" />
                </div>
                <h3 class="text-lg font-bold text-gray-800 mb-2">支付失败</h3>
                <p class="text-sm text-gray-400 mb-4">支付过程中出现问题，请重试或选择其他支付方式</p>
                <div class="flex gap-3">
                  <Button @click="handleRetry">重新支付</Button>
                  <Button variant="outline" @click="handleBack">返回订单</Button>
                </div>
              </div>
            </div>

            <div v-if="!isExpired && !showQRCode && payStatus === 'pending'" class="flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200">
              <Button size="lg" variant="outline" @click="handleBack">
                返回订单
              </Button>
              <Button
                size="lg"
                :loading="paying"
                class="min-w-[200px] h-12 text-base font-semibold"
                @click="handlePay"
              >
                立即支付 ¥{{ (order.totalPrice + order.freight).toFixed(2) }}
              </Button>
            </div>
          </div>
        </template>

        <div v-else class="flex flex-col items-center justify-center py-20 text-gray-400">
          <div class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><path d="M9 9h.01"/><path d="M15 9h.01"/></svg>
          </div>
          <p class="text-sm">订单信息不存在</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .max-w-\\[700px\\] {
    padding: 10px;
  }
}
</style>
