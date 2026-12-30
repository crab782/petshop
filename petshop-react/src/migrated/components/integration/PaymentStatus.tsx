// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/PaymentStatus.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { CheckCircle, XCircle, Clock, AlertCircle } from '@/migration/compat/icons'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useRouter } from '@/migration/compat/router'
import { defineProps, defineEmits } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'

const paymentInfo: any = undefined




export const PaymentStatus = PaymentStatusPage
export default function PaymentStatusPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-7s6yjn p-5 max-w-lg mx-auto"}><Card ><CardContent className={"flex flex-col items-center py-10 px-6"}><div className={"mb-6"}><DynamicComponent is={statusConfig.value?.icon} className={cn("", cn('h-16 w-16', statusConfig.value?.iconClass))} /></div>
<div className={"text-center mb-8"}><h2 className={"text-2xl font-bold text-foreground mb-2"}>{statusConfig.value?.text}</h2>
<p className={"text-sm text-muted-foreground"}>{statusConfig.value?.desc}</p></div>
{paymentInfo ? (<div className={"w-full mb-8 border rounded-lg overflow-hidden"}><div className={"flex justify-between py-3 px-4 border-b bg-muted/30 text-sm"}><span className={"text-muted-foreground"}>订单号</span>
<span className={"text-foreground"}>{paymentInfo.orderId}</span></div>
{paymentInfo.transactionId ? (<div className={"flex justify-between py-3 px-4 border-b bg-muted/30 text-sm"}><span className={"text-muted-foreground"}>交易号</span>
<span className={"text-foreground"}>{paymentInfo.transactionId}</span></div>) : null}
<div className={"flex justify-between py-3 px-4 border-b bg-muted/30 text-sm"}><span className={"text-muted-foreground"}>支付金额</span>
<span className={"text-foreground font-medium"}>¥
{paymentInfo.amount.toFixed(2)}</span></div>
<div className={"flex justify-between py-3 px-4 border-b bg-muted/30 text-sm"}><span className={"text-muted-foreground"}>支付方式</span>
<span className={"text-foreground"}>{paymentInfo.paymentMethod}</span></div>
{paymentInfo.payTime ? (<div className={"flex justify-between py-3 px-4 bg-muted/30 text-sm"}><span className={"text-muted-foreground"}>支付时间</span>
<span className={"text-foreground"}>{formatPayTime(paymentInfo.payTime)}</span></div>) : null}</div>) : null}
<div className={"flex gap-3"}>{status === 'success' ? (<Button size={"lg"} onClick={handleViewOrder}> 查看订单 </Button>) : null}
{status === 'failed' || status === 'cancelled' ? (<Button size={"lg"} onClick={handleRetry}> 重新支付 </Button>) : null}
{status === 'pending' ? (<Button variant={"outline"} size={"lg"} loading={querying.value} onClick={handleQueryStatus}> 查询支付状态 </Button>) : null}
<Button variant={"outline"} size={"lg"} onClick={handleBackHome}> 返回首页 </Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
