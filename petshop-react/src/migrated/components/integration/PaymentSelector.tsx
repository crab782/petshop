// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/PaymentSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Wallet, CreditCard, Smartphone, Monitor, Check } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { PaymentMethod, PaymentType } from '@/api/payment'
import { defineProps, defineEmits } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'




export const PaymentSelector = PaymentSelectorPage
export default function PaymentSelectorPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-jvijxs p-5"}><Card className={"max-w-xl mx-auto"}><CardHeader ><CardTitle className={"text-lg"}>选择支付方式</CardTitle></CardHeader>
<CardContent className={"space-y-4"}><div className={"flex flex-col gap-3"}>{(enabledPaymentMethods.value)?.map((method) => (<div key={method.code} onClick={(e) => { selectPaymentMethod(method.code) }} className={cn("", cn(
              'flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-300',
              selectedMethod.value === method.code 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            ))}><div className={"mr-4 text-primary"}><DynamicComponent className={"h-8 w-8"} is={getPaymentIcon(method.code)} /></div>
<div className={"flex-1"}><div className={"text-base font-medium"}>{method.name}</div>
<div className={"text-sm text-muted-foreground"}>{method.description}</div></div>
{selectedMethod.value === method.code ? (<div className={"ml-3"}><Check className={"h-6 w-6 text-green-500"} /></div>) : null}</div>))}</div>
{selectedMethod.value ? (<div className={"pt-4 border-t"}><p className={"text-sm font-medium mb-3"}>支付类型</p>
<div className={"flex flex-wrap gap-2"}>{(supportedPaymentTypes.value)?.map((type) => (<Button key={type.code} variant={selectedType.value === type.code ? 'default' : 'outline'} size={"sm"} onClick={(e) => { selectedType.value = type.code }}>{type.name}</Button>))}</div></div>) : null}
<div className={"pt-6 text-center"}><Button className={"w-48"} size={"lg"} disabled={!selectedMethod.value} loading={loading.value} onClick={handleConfirm}> 确认支付 </Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
