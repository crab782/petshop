<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'sonner'
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-vue-next'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useRouter } from 'vue-router'

interface PaymentInfo {
  orderId: string
  transactionId?: string
  amount: number
  paymentMethod: string
  payTime?: Date
}

interface Props {
  status: 'pending' | 'success' | 'failed' | 'cancelled'
  paymentInfo?: PaymentInfo
  orderId: string
}

interface Emits {
  (e: 'retry'): void
  (e: 'query'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const router = useRouter()
const querying = ref(false)

const statusConfig = computed(() => {
  const configs = {
    pending: {
      icon: Clock,
      iconClass: 'text-amber-500',
      text: '支付处理中',
      desc: '请稍候，正在查询支付结果...'
    },
    success: {
      icon: CheckCircle,
      iconClass: 'text-green-500',
      text: '支付成功',
      desc: '您的订单已支付成功，感谢您的购买！'
    },
    failed: {
      icon: XCircle,
      iconClass: 'text-red-500',
      text: '支付失败',
      desc: '支付失败，请检查支付信息后重试'
    },
    cancelled: {
      icon: AlertCircle,
      iconClass: 'text-gray-400',
      text: '支付已取消',
      desc: '支付已取消，您可以重新发起支付'
    }
  }
  return configs[props.status]
})

const formatPayTime = (time: Date) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleViewOrder = () => {
  router.push(`/orders/${props.orderId}`)
}

const handleRetry = () => {
  emit('retry')
}

const handleQueryStatus = async () => {
  querying.value = true
  try {
    emit('query')
  } catch (error) {
    toast.error('查询支付状态失败')
  } finally {
    querying.value = false
  }
}

const handleBackHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="p-5 max-w-lg mx-auto">
    <Card>
      <CardContent class="flex flex-col items-center py-10 px-6">
        <div class="mb-6">
          <component 
            :is="statusConfig.icon" 
            :class="cn('h-16 w-16', statusConfig.iconClass)" 
          />
        </div>

        <div class="text-center mb-8">
          <h2 class="text-2xl font-bold text-foreground mb-2">{{ statusConfig.text }}</h2>
          <p class="text-sm text-muted-foreground">{{ statusConfig.desc }}</p>
        </div>

        <div v-if="paymentInfo" class="w-full mb-8 border rounded-lg overflow-hidden">
          <div class="flex justify-between py-3 px-4 border-b bg-muted/30 text-sm">
            <span class="text-muted-foreground">订单号</span>
            <span class="text-foreground">{{ paymentInfo.orderId }}</span>
          </div>
          <div v-if="paymentInfo.transactionId" class="flex justify-between py-3 px-4 border-b bg-muted/30 text-sm">
            <span class="text-muted-foreground">交易号</span>
            <span class="text-foreground">{{ paymentInfo.transactionId }}</span>
          </div>
          <div class="flex justify-between py-3 px-4 border-b bg-muted/30 text-sm">
            <span class="text-muted-foreground">支付金额</span>
            <span class="text-foreground font-medium">¥{{ paymentInfo.amount.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between py-3 px-4 border-b bg-muted/30 text-sm">
            <span class="text-muted-foreground">支付方式</span>
            <span class="text-foreground">{{ paymentInfo.paymentMethod }}</span>
          </div>
          <div v-if="paymentInfo.payTime" class="flex justify-between py-3 px-4 bg-muted/30 text-sm">
            <span class="text-muted-foreground">支付时间</span>
            <span class="text-foreground">{{ formatPayTime(paymentInfo.payTime) }}</span>
          </div>
        </div>

        <div class="flex gap-3">
          <Button 
            v-if="status === 'success'" 
            size="lg"
            @click="handleViewOrder"
          >
            查看订单
          </Button>
          <Button 
            v-if="status === 'failed' || status === 'cancelled'" 
            size="lg"
            @click="handleRetry"
          >
            重新支付
          </Button>
          <Button 
            v-if="status === 'pending'" 
            variant="outline"
            size="lg"
            :loading="querying"
            @click="handleQueryStatus"
          >
            查询支付状态
          </Button>
          <Button 
            variant="outline"
            size="lg"
            @click="handleBackHome"
          >
            返回首页
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
