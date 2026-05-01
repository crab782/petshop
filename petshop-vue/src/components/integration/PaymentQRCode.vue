<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { RefreshCw, Clock, CheckCircle, ScanLine } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import QRCode from 'qrcode'

interface Props {
  qrCode: string
  orderId: string
  amount: number
  subject: string
  expireTime?: Date
  title?: string
}

interface Emits {
  (e: 'refresh'): void
  (e: 'cancel'): void
  (e: 'success'): void
  (e: 'failed'): void
}

const props = withDefaults(defineProps<Props>(), {
  title: '扫码支付'
})

const emit = defineEmits<Emits>()

const qrcodeCanvas = ref<HTMLCanvasElement>()
const querying = ref(false)
const statusStep = ref(0)
const paymentStatus = ref('pending')
let statusTimer: NodeJS.Timeout | null = null

const formatExpireTime = computed(() => {
  if (!props.expireTime) return ''
  const now = new Date()
  const diff = props.expireTime.getTime() - now.getTime()
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes}分${seconds}秒`
})

const generateQRCode = async () => {
  if (!qrcodeCanvas.value || !props.qrCode) return
  
  try {
    await QRCode.toCanvas(qrcodeCanvas.value, props.qrCode, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (error) {
    toast.error('二维码生成失败')
  }
}

const handleRefresh = () => {
  emit('refresh')
}

const handleQueryStatus = async () => {
  querying.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (paymentStatus.value === 'success') {
      statusStep.value = 3
      emit('success')
    } else if (paymentStatus.value === 'failed') {
      emit('failed')
    }
  } catch (error) {
    toast.error('查询支付状态失败')
  } finally {
    querying.value = false
  }
}

const handleCancel = () => {
  if (statusTimer) {
    clearInterval(statusTimer)
  }
  emit('cancel')
}

const startStatusPolling = () => {
  statusTimer = setInterval(() => {
    handleQueryStatus()
  }, 5000)
}

onMounted(() => {
  generateQRCode()
  startStatusPolling()
})

onUnmounted(() => {
  if (statusTimer) {
    clearInterval(statusTimer)
  }
})
</script>

<template>
  <div class="p-5">
    <Card class="max-w-md mx-auto">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>{{ title }}</CardTitle>
        <Button variant="ghost" size="sm" @click="handleRefresh">
          <RefreshCw class="h-4 w-4 mr-1" />
          刷新
        </Button>
      </CardHeader>

      <CardContent class="flex flex-col items-center space-y-6">
        <div class="p-4 border rounded-lg bg-white">
          <canvas ref="qrcodeCanvas"></canvas>
        </div>
        
        <div class="w-full max-w-sm space-y-4">
          <div class="text-center">
            <span class="text-sm text-muted-foreground">支付金额：</span>
            <span class="text-3xl font-bold text-red-500">¥{{ amount.toFixed(2) }}</span>
          </div>
          
          <div class="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">订单号：</span>
              <span class="text-foreground">{{ orderId }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">商品名称：</span>
              <span class="text-foreground">{{ subject }}</span>
            </div>
          </div>

          <div v-if="expireTime" class="flex items-center justify-center gap-2 p-3 bg-red-50 rounded-lg text-red-500 text-sm">
            <Clock class="h-4 w-4" />
            <span>请在 {{ formatExpireTime }} 内完成支付</span>
          </div>
        </div>

        <div class="w-full max-w-sm">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <div :class="['w-8 h-8 rounded-full flex items-center justify-center text-white text-xs', statusStep >= 0 ? 'bg-primary' : 'bg-muted']">
                <ScanLine class="h-4 w-4" />
              </div>
              <span class="text-xs">扫码</span>
            </div>
            <div class="flex-1 h-0.5 mx-2" :class="statusStep >= 1 ? 'bg-primary' : 'bg-muted'"></div>
            <div class="flex items-center gap-2">
              <div :class="['w-8 h-8 rounded-full flex items-center justify-center text-white text-xs', statusStep >= 1 ? 'bg-primary' : 'bg-muted']">
                2
              </div>
              <span class="text-xs">支付</span>
            </div>
            <div class="flex-1 h-0.5 mx-2" :class="statusStep >= 2 ? 'bg-primary' : 'bg-muted'"></div>
            <div class="flex items-center gap-2">
              <div :class="['w-8 h-8 rounded-full flex items-center justify-center text-white text-xs', statusStep >= 2 ? 'bg-green-500' : 'bg-muted']">
                <CheckCircle class="h-4 w-4" />
              </div>
              <span class="text-xs">完成</span>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <Button variant="outline" :loading="querying" @click="handleQueryStatus">
            查询支付状态
          </Button>
          <Button @click="handleCancel">
            取消支付
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
