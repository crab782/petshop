<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Wallet, CreditCard, Smartphone, Monitor, Check } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { PaymentMethod, PaymentType } from '@/api/payment'

interface Props {
  orderId: string
  amount: number
  subject: string
}

interface Emits {
  (e: 'confirm', data: { method: string; type: string }): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const selectedMethod = ref<string>('')
const selectedType = ref<string>('native')
const loading = ref(false)
const enabledPaymentMethods = ref<PaymentMethod[]>([])
const supportedPaymentTypes = ref<PaymentType[]>([])

const paymentMethods = [
  { code: 'wechat', name: '微信支付', description: '使用微信扫码或APP支付', icon: Wallet },
  { code: 'alipay', name: '支付宝', description: '使用支付宝扫码或APP支付', icon: Wallet },
  { code: 'unionpay', name: '银联支付', description: '使用银联卡支付', icon: CreditCard },
  { code: 'applepay', name: 'Apple Pay', description: '使用Apple Pay支付', icon: Smartphone },
  { code: 'googlepay', name: 'Google Pay', description: '使用Google Pay支付', icon: Monitor }
]

const paymentTypes = [
  { code: 'native', name: '扫码支付' },
  { code: 'h5', name: 'H5支付' },
  { code: 'jsapi', name: '小程序支付' },
  { code: 'app', name: 'APP支付' }
]

const getPaymentIcon = (code: string) => {
  const iconMap: Record<string, any> = {
    wechat: Wallet,
    alipay: Wallet,
    unionpay: CreditCard,
    applepay: Smartphone,
    googlepay: Monitor
  }
  return iconMap[code] || Wallet
}

const selectPaymentMethod = (method: string) => {
  selectedMethod.value = method
  selectedType.value = 'native'
}

const handleConfirm = async () => {
  if (!selectedMethod.value) {
    toast.warning('请选择支付方式')
    return
  }

  loading.value = true
  try {
    emit('confirm', {
      method: selectedMethod.value,
      type: selectedType.value
    })
  } catch (error) {
    toast.error('支付失败，请重试')
  } finally {
    loading.value = false
  }
}

const fetchEnabledPaymentMethods = async () => {
  enabledPaymentMethods.value = paymentMethods
  supportedPaymentTypes.value = paymentTypes
}

onMounted(() => {
  fetchEnabledPaymentMethods()
})
</script>

<template>
  <div class="p-5">
    <Card class="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle class="text-lg">选择支付方式</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <div class="flex flex-col gap-3">
          <div
            v-for="method in enabledPaymentMethods"
            :key="method.code"
            :class="cn(
              'flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-300',
              selectedMethod === method.code 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            )"
            @click="selectPaymentMethod(method.code)"
          >
            <div class="mr-4 text-primary">
              <component :is="getPaymentIcon(method.code)" class="h-8 w-8" />
            </div>
            <div class="flex-1">
              <div class="text-base font-medium">{{ method.name }}</div>
              <div class="text-sm text-muted-foreground">{{ method.description }}</div>
            </div>
            <div v-if="selectedMethod === method.code" class="ml-3">
              <Check class="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>

        <div v-if="selectedMethod" class="pt-4 border-t">
          <p class="text-sm font-medium mb-3">支付类型</p>
          <div class="flex flex-wrap gap-2">
            <Button
              v-for="type in supportedPaymentTypes"
              :key="type.code"
              :variant="selectedType === type.code ? 'default' : 'outline'"
              size="sm"
              @click="selectedType = type.code"
            >
              {{ type.name }}
            </Button>
          </div>
        </div>

        <div class="pt-6 text-center">
          <Button
            size="lg"
            class="w-48"
            :disabled="!selectedMethod"
            :loading="loading"
            @click="handleConfirm"
          >
            确认支付
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
