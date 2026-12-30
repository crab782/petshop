// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/pay/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { DollarSign, Timer, CreditCard, Check, X, Loader2, Image as ImageIcon, Truck } from '@/migration/compat/icons'
import { payOrder, getOrderById, type OrderDetail } from '@/api/user'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-edfqk9 max-w-[700px] mx-auto p-5"}><Card className={"rounded-xl shadow-lg"}><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><span className={"text-xl font-bold text-gray-800"}>订单支付</span>
<Badge className={cn("flex items-center gap-1 px-3 py-1", currentStatus.value?.bgColor)}><DynamicComponent is={currentStatus.value?.icon} className={cn("w-4 h-4", { 'animate-spin': payStatus.value === 'paying' })} />
 
{currentStatus.value?.text}</Badge></div></CardHeader>
<CardContent className={"p-0"}>{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<><div className={"p-5"}><div className={"flex items-start gap-3 p-4 mb-5 bg-blue-50 border border-blue-200 rounded-lg text-blue-700"}><div className={"w-5 h-5 mt-0.5 flex-shrink-0"}><svg xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}><circle cx={"12"} cy={"12"} r={"10"} />
<path d={"M12 16v-4"} />
<path d={"M12 8h.01"} /></svg></div>
<div className={"flex-1"}><div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>订单编号：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.orderNo}</span></div>
<div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>下单时间：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.createTime}</span></div>
<div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>收货地址：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.address.name}
 
{order.value?.address.phone}
 
{order.value?.address.address}</span></div></div></div>
{hasLivePetOrder.value ? (<div className={"flex items-center gap-2 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700"}><Truck className={"w-5 h-5 flex-shrink-0"} />
<span className={"text-sm font-medium"}>该订单包含活体宠物商品，将使用专用物流配送</span></div>) : null}
{hasPrescriptionItems.value ? (<div className={cn("flex items-center gap-2 p-4 mb-4 rounded-lg text-sm font-medium", {
                'bg-blue-50 border border-blue-200 text-blue-700': prescriptionAuditStatus.value === 'pending',
                'bg-green-50 border border-green-200 text-green-700': prescriptionAuditStatus.value === 'approved',
                'bg-red-50 border border-red-200 text-red-700': prescriptionAuditStatus.value === 'rejected'
              })}>{prescriptionAuditStatus.value === 'pending' ? (<Timer className={"w-5 h-5 flex-shrink-0"} />) : ((prescriptionAuditStatus.value === 'approved' ? (<Check className={"w-5 h-5 flex-shrink-0"} />) : (<X className={"w-5 h-5 flex-shrink-0"} />)))}
{prescriptionAuditStatus.value === 'approved' ? (<Check className={"w-5 h-5 flex-shrink-0"} />) : (<X className={"w-5 h-5 flex-shrink-0"} />)}
null
<span >{prescriptionAuditStatus.value === 'pending' ? '处方待审核，审核通过后方可发货' : prescriptionAuditStatus.value === 'approved' ? '处方已审核通过，可以正常发货' : '处方审核未通过，请联系客服'}</span></div>) : null}
{hasColdChainItems.value || hasNearExpiryItems.value ? (<div className={"flex flex-col gap-1.5 p-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-[13px]"}>{hasColdChainItems.value ? (<span className={"flex items-center gap-1.5"}><Truck className={"w-4 h-4"} />
<span >该订单包含冷链商品，将使用冷链物流配送</span></span>) : null}
{hasNearExpiryItems.value ? (<span className={"flex items-center gap-1.5"}><Timer className={"w-4 h-4"} />
<span >该订单包含临期商品，请注意及时使用</span></span>) : null}</div>) : null}
{!isExpired.value && payStatus.value === 'pending' ? (<div className={"flex items-center justify-center p-5 mb-5 bg-gradient-to-br from-red-50 to-white rounded-lg"}><Timer className={"w-5 h-5 text-red-500 mr-2"} />
<span className={"text-gray-600 mr-2"}>支付剩余时间：</span>
<span className={"text-2xl font-bold text-red-500 font-mono"}>{formatCountdown.value}</span></div>) : null}
{isExpired.value ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4"}><svg className={"w-8 h-8 text-amber-500"} xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}><path d={"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"} />
<line x1={"12"} y1={"9"} x2={"12"} y2={"13"} />
<line x1={"12"} y1={"17"} x2={"12.01"} y2={"17"} /></svg></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>订单已超时</h3>
<p className={"text-sm text-gray-400 mb-4"}>该订单已超过支付时限，请重新下单</p>
<Button onClick={handleBack}>返回订单列表</Button></div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"mb-5"}><h3 className={"text-base font-semibold text-gray-800 mb-4"}>商品清单</h3>
<div className={"flex flex-col gap-3"}>{(order.value?.items)?.map((item) => (<div className={"flex items-center p-3 bg-gray-50 rounded-lg"} key={item.id}><div className={"relative w-15 h-15 rounded-md overflow-hidden mr-3 bg-gray-100"}><img className={"w-full h-full object-cover"} src={item.productImage || 'https://via.placeholder.com/60'} alt={item.productName} onError={handleImageError} />
<div className={"absolute inset-0 hidden items-center justify-center bg-gray-200 text-gray-400"}><ImageIcon className={"w-6 h-6"} /></div></div>
<div className={"flex-1"}><div className={"text-sm text-gray-800 mb-1"}>{item.productName}</div>
<div className={"flex gap-3 text-xs text-gray-400"}><span >¥
{item.price.toFixed(2)}</span>
<span >x
{item.quantity}</span></div></div>
<div className={"text-base font-semibold text-gray-800"}> ¥
{item.subtotal.toFixed(2)}</div></div>))}</div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<hr className={"border-gray-200 my-5"} />) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"py-2"}><div className={"flex justify-between items-center py-2 text-gray-600"}><span >商品总额：</span>
<span >¥
{order.value?.totalPrice.toFixed(2)}</span></div>
<div className={"flex justify-between items-center py-2 text-gray-600"}><span >运费：</span>
<span >¥
{order.value?.freight.toFixed(2)}</span></div>
<hr className={"border-gray-200 my-3"} />
<div className={"flex justify-between items-center pt-4"}><span className={"text-gray-800"}>应付金额：</span>
<span className={"text-red-500"}><span className={"text-lg align-top"}>¥</span>
<span className={"text-[28px] font-bold"}>{(order.value?.totalPrice + order.value?.freight).toFixed(2)}</span></span></div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<hr className={"border-gray-200 my-5"} />) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"py-2"}><h3 className={"text-base font-semibold text-gray-800 mb-4"}>选择支付方式</h3>
<div className={"flex flex-col gap-3"}>{(payMethodOptions)?.map((method) => (<label key={method.value} className={cn("", [
                    'flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all',
                    payMethod.value === method.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ])}><input className={"sr-only"} type={"radio"} value={method.value} checked={payMethod.value === method.value} onChange={(e) => { payMethod.value = method.value }} />
<div className={cn("", [
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0',
                    payMethod.value === method.value
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ])}>{payMethod.value === method.value ? (<div className={"w-1.5 h-1.5 rounded-full bg-white"} />) : null}</div>
<div className={"w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold text-white flex-shrink-0 mr-4"} style={[{ backgroundColor: method.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{method.icon === 'CreditCard' ? (<CreditCard className={"w-6 h-6"} />) : (<span >{method.label.charAt(0)}</span>)}
null</div>
<div className={"flex-1"}><div className={"text-base font-semibold text-gray-800 mb-1"}>{method.label}</div>
<div className={"text-xs text-gray-400"}>{method.description}</div></div></label>))}</div></div>) : null}
{showQRCode.value && payStatus.value === 'paying' ? (<div className={"text-center py-8"}><div className={"mb-6"}><h3 className={"text-xl text-gray-800 mb-2"}>{payMethodOptions.find(m => m.value === payMethod.value)?.label}
扫码支付</h3>
<p className={"text-gray-400"}>请使用
{payMethodOptions.find(m => m.value === payMethod.value)?.label}
扫描下方二维码完成支付</p></div>
<div className={"inline-block p-5 bg-white border-2 border-gray-200 rounded-xl mb-5"}><img className={"w-[200px] h-[200px]"} src={generateQRCodeURL()} alt={"支付二维码"} /></div>
<div className={"text-base text-gray-600 mb-5"}> 支付金额： 
<span className={"text-2xl font-bold text-red-500"}>¥
{order.value?.totalPrice.toFixed(2)}</span></div>
<div className={"flex items-center justify-center gap-2 text-blue-500 mb-4"}><Loader2 className={"w-5 h-5 animate-spin"} />
<span >等待支付中...</span></div>
<Button className={"text-gray-400"} variant={"ghost"} onClick={handleCancelPay}> 取消支付 </Button></div>) : null}
{payStatus.value === 'success' ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4"}><Check className={"w-8 h-8 text-green-500"} /></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>支付成功</h3>
<p className={"text-sm text-gray-400"}>您的订单已支付成功，即将跳转到订单列表</p></div></div>) : null}
{payStatus.value === 'failed' ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4"}><X className={"w-8 h-8 text-red-500"} /></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>支付失败</h3>
<p className={"text-sm text-gray-400 mb-4"}>支付过程中出现问题，请重试或选择其他支付方式</p>
<div className={"flex gap-3"}><Button onClick={handleRetry}>重新支付</Button>
<Button variant={"outline"} onClick={handleBack}>返回订单</Button></div></div></div>) : null}
{!isExpired.value && !showQRCode.value && payStatus.value === 'pending' ? (<div className={"flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200"}><Button size={"lg"} variant={"outline"} onClick={handleBack}> 返回订单 </Button>
<Button className={"min-w-[200px] h-12 text-base font-semibold"} size={"lg"} loading={paying.value} onClick={handlePay}> 立即支付 ¥
{(order.value?.totalPrice + order.value?.freight).toFixed(2)}</Button></div>) : null}</div></>)}
<><div className={"p-5"}><div className={"flex items-start gap-3 p-4 mb-5 bg-blue-50 border border-blue-200 rounded-lg text-blue-700"}><div className={"w-5 h-5 mt-0.5 flex-shrink-0"}><svg xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}><circle cx={"12"} cy={"12"} r={"10"} />
<path d={"M12 16v-4"} />
<path d={"M12 8h.01"} /></svg></div>
<div className={"flex-1"}><div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>订单编号：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.orderNo}</span></div>
<div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>下单时间：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.createTime}</span></div>
<div className={"flex items-center py-2"}><span className={"text-gray-400 w-[80px] flex-shrink-0"}>收货地址：</span>
<span className={"text-gray-800 font-medium"}>{order.value?.address.name}
 
{order.value?.address.phone}
 
{order.value?.address.address}</span></div></div></div>
{hasLivePetOrder.value ? (<div className={"flex items-center gap-2 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700"}><Truck className={"w-5 h-5 flex-shrink-0"} />
<span className={"text-sm font-medium"}>该订单包含活体宠物商品，将使用专用物流配送</span></div>) : null}
{hasPrescriptionItems.value ? (<div className={cn("flex items-center gap-2 p-4 mb-4 rounded-lg text-sm font-medium", {
                'bg-blue-50 border border-blue-200 text-blue-700': prescriptionAuditStatus.value === 'pending',
                'bg-green-50 border border-green-200 text-green-700': prescriptionAuditStatus.value === 'approved',
                'bg-red-50 border border-red-200 text-red-700': prescriptionAuditStatus.value === 'rejected'
              })}>{prescriptionAuditStatus.value === 'pending' ? (<Timer className={"w-5 h-5 flex-shrink-0"} />) : ((prescriptionAuditStatus.value === 'approved' ? (<Check className={"w-5 h-5 flex-shrink-0"} />) : (<X className={"w-5 h-5 flex-shrink-0"} />)))}
{prescriptionAuditStatus.value === 'approved' ? (<Check className={"w-5 h-5 flex-shrink-0"} />) : (<X className={"w-5 h-5 flex-shrink-0"} />)}
null
<span >{prescriptionAuditStatus.value === 'pending' ? '处方待审核，审核通过后方可发货' : prescriptionAuditStatus.value === 'approved' ? '处方已审核通过，可以正常发货' : '处方审核未通过，请联系客服'}</span></div>) : null}
{hasColdChainItems.value || hasNearExpiryItems.value ? (<div className={"flex flex-col gap-1.5 p-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-[13px]"}>{hasColdChainItems.value ? (<span className={"flex items-center gap-1.5"}><Truck className={"w-4 h-4"} />
<span >该订单包含冷链商品，将使用冷链物流配送</span></span>) : null}
{hasNearExpiryItems.value ? (<span className={"flex items-center gap-1.5"}><Timer className={"w-4 h-4"} />
<span >该订单包含临期商品，请注意及时使用</span></span>) : null}</div>) : null}
{!isExpired.value && payStatus.value === 'pending' ? (<div className={"flex items-center justify-center p-5 mb-5 bg-gradient-to-br from-red-50 to-white rounded-lg"}><Timer className={"w-5 h-5 text-red-500 mr-2"} />
<span className={"text-gray-600 mr-2"}>支付剩余时间：</span>
<span className={"text-2xl font-bold text-red-500 font-mono"}>{formatCountdown.value}</span></div>) : null}
{isExpired.value ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4"}><svg className={"w-8 h-8 text-amber-500"} xmlns={"http://www.w3.org/2000/svg"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"2"} strokeLinecap={"round"} strokeLinejoin={"round"}><path d={"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"} />
<line x1={"12"} y1={"9"} x2={"12"} y2={"13"} />
<line x1={"12"} y1={"17"} x2={"12.01"} y2={"17"} /></svg></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>订单已超时</h3>
<p className={"text-sm text-gray-400 mb-4"}>该订单已超过支付时限，请重新下单</p>
<Button onClick={handleBack}>返回订单列表</Button></div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"mb-5"}><h3 className={"text-base font-semibold text-gray-800 mb-4"}>商品清单</h3>
<div className={"flex flex-col gap-3"}>{(order.value?.items)?.map((item) => (<div className={"flex items-center p-3 bg-gray-50 rounded-lg"} key={item.id}><div className={"relative w-15 h-15 rounded-md overflow-hidden mr-3 bg-gray-100"}><img className={"w-full h-full object-cover"} src={item.productImage || 'https://via.placeholder.com/60'} alt={item.productName} onError={handleImageError} />
<div className={"absolute inset-0 hidden items-center justify-center bg-gray-200 text-gray-400"}><ImageIcon className={"w-6 h-6"} /></div></div>
<div className={"flex-1"}><div className={"text-sm text-gray-800 mb-1"}>{item.productName}</div>
<div className={"flex gap-3 text-xs text-gray-400"}><span >¥
{item.price.toFixed(2)}</span>
<span >x
{item.quantity}</span></div></div>
<div className={"text-base font-semibold text-gray-800"}> ¥
{item.subtotal.toFixed(2)}</div></div>))}</div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<hr className={"border-gray-200 my-5"} />) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"py-2"}><div className={"flex justify-between items-center py-2 text-gray-600"}><span >商品总额：</span>
<span >¥
{order.value?.totalPrice.toFixed(2)}</span></div>
<div className={"flex justify-between items-center py-2 text-gray-600"}><span >运费：</span>
<span >¥
{order.value?.freight.toFixed(2)}</span></div>
<hr className={"border-gray-200 my-3"} />
<div className={"flex justify-between items-center pt-4"}><span className={"text-gray-800"}>应付金额：</span>
<span className={"text-red-500"}><span className={"text-lg align-top"}>¥</span>
<span className={"text-[28px] font-bold"}>{(order.value?.totalPrice + order.value?.freight).toFixed(2)}</span></span></div></div>) : null}
{!isExpired.value && !showQRCode.value ? (<hr className={"border-gray-200 my-5"} />) : null}
{!isExpired.value && !showQRCode.value ? (<div className={"py-2"}><h3 className={"text-base font-semibold text-gray-800 mb-4"}>选择支付方式</h3>
<div className={"flex flex-col gap-3"}>{(payMethodOptions)?.map((method) => (<label key={method.value} className={cn("", [
                    'flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all',
                    payMethod.value === method.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ])}><input className={"sr-only"} type={"radio"} value={method.value} checked={payMethod.value === method.value} onChange={(e) => { payMethod.value = method.value }} />
<div className={cn("", [
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0',
                    payMethod.value === method.value
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ])}>{payMethod.value === method.value ? (<div className={"w-1.5 h-1.5 rounded-full bg-white"} />) : null}</div>
<div className={"w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold text-white flex-shrink-0 mr-4"} style={[{ backgroundColor: method.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{method.icon === 'CreditCard' ? (<CreditCard className={"w-6 h-6"} />) : (<span >{method.label.charAt(0)}</span>)}
null</div>
<div className={"flex-1"}><div className={"text-base font-semibold text-gray-800 mb-1"}>{method.label}</div>
<div className={"text-xs text-gray-400"}>{method.description}</div></div></label>))}</div></div>) : null}
{showQRCode.value && payStatus.value === 'paying' ? (<div className={"text-center py-8"}><div className={"mb-6"}><h3 className={"text-xl text-gray-800 mb-2"}>{payMethodOptions.find(m => m.value === payMethod.value)?.label}
扫码支付</h3>
<p className={"text-gray-400"}>请使用
{payMethodOptions.find(m => m.value === payMethod.value)?.label}
扫描下方二维码完成支付</p></div>
<div className={"inline-block p-5 bg-white border-2 border-gray-200 rounded-xl mb-5"}><img className={"w-[200px] h-[200px]"} src={generateQRCodeURL()} alt={"支付二维码"} /></div>
<div className={"text-base text-gray-600 mb-5"}> 支付金额： 
<span className={"text-2xl font-bold text-red-500"}>¥
{order.value?.totalPrice.toFixed(2)}</span></div>
<div className={"flex items-center justify-center gap-2 text-blue-500 mb-4"}><Loader2 className={"w-5 h-5 animate-spin"} />
<span >等待支付中...</span></div>
<Button className={"text-gray-400"} variant={"ghost"} onClick={handleCancelPay}> 取消支付 </Button></div>) : null}
{payStatus.value === 'success' ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4"}><Check className={"w-8 h-8 text-green-500"} /></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>支付成功</h3>
<p className={"text-sm text-gray-400"}>您的订单已支付成功，即将跳转到订单列表</p></div></div>) : null}
{payStatus.value === 'failed' ? (<div className={"py-5"}><div className={"flex flex-col items-center justify-center py-8"}><div className={"w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4"}><X className={"w-8 h-8 text-red-500"} /></div>
<h3 className={"text-lg font-bold text-gray-800 mb-2"}>支付失败</h3>
<p className={"text-sm text-gray-400 mb-4"}>支付过程中出现问题，请重试或选择其他支付方式</p>
<div className={"flex gap-3"}><Button onClick={handleRetry}>重新支付</Button>
<Button variant={"outline"} onClick={handleBack}>返回订单</Button></div></div></div>) : null}
{!isExpired.value && !showQRCode.value && payStatus.value === 'pending' ? (<div className={"flex justify-center gap-5 mt-8 pt-5 border-t border-gray-200"}><Button size={"lg"} variant={"outline"} onClick={handleBack}> 返回订单 </Button>
<Button className={"min-w-[200px] h-12 text-base font-semibold"} size={"lg"} loading={paying.value} onClick={handlePay}> 立即支付 ¥
{(order.value?.totalPrice + order.value?.freight).toFixed(2)}</Button></div>) : null}</div></>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
