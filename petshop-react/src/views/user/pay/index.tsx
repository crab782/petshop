import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, CreditCard, Loader2, Wallet, ShieldCheck } from 'lucide-react'
import { payOrder, getOrderById, type OrderDetail } from '@/api/order'
import { getAppointmentById, type AppointmentDetail } from '@/api/user'
import { payAppointment } from '@/api/appointment'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate } from '@/utils/format'

const PAY_METHODS = [
  { value: 'wechat', label: '微信支付', desc: '推荐使用微信扫码支付' },
  { value: 'alipay', label: '支付宝', desc: '支持支付宝账户支付' },
  { value: 'card', label: '银行卡', desc: '支持储蓄卡/信用卡' },
]

export default function PayPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type') || 'order'
  const orderId = Number(searchParams.get('orderId') || 0)
  const appointmentId = Number(searchParams.get('appointmentId') || 0)

  const [loading, setLoading] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payMethod, setPayMethod] = useState(searchParams.get('payMethod') || 'wechat')
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [appointment, setAppointment] = useState<AppointmentDetail | null>(null)
  const [paid, setPaid] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        if (type === 'appointment') {
          if (!appointmentId) {
            toast.error('缺少预约编号')
            return
          }
          const res = await getAppointmentById(appointmentId)
          setAppointment(res || null)
          if (res && !['pending_payment'].includes(res.status)) {
            setPaid(true)
          }
        } else {
          if (!orderId) {
            toast.error('缺少订单编号')
            return
          }
          const res = await getOrderById(orderId)
          setOrder(res || null)
          if (res && res.status && res.status !== 'pending') {
            setPaid(['paid', 'shipped', 'completed', 'delivered'].includes(res.status))
          }
        }
      } catch {
        toast.error('支付信息加载失败')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [type, orderId, appointmentId])

  const amount = type === 'appointment' ? Number(appointment?.totalPrice ?? appointment?.servicePrice) || 0 : Number(order?.totalPrice) || 0
  const title =
    type === 'appointment'
      ? appointment?.serviceName || '服务预约'
      : order?.items?.[0]?.productName || order?.orderNo || '商品订单'
  const validId = type === 'appointment' ? appointmentId : orderId

  const handlePay = async () => {
    if (!validId) return
    setPaying(true)
    try {
      if (type === 'appointment') {
        await payAppointment(validId, payMethod)
      } else {
        await payOrder(validId, payMethod)
      }
      toast.success('支付成功')
      setPaid(true)
    } catch {
      toast.error('支付失败，请稍后重试')
    } finally {
      setPaying(false)
    }
  }

  const handleBack = () => {
    if (type === 'appointment') {
      navigate('/user/appointments')
    } else {
      navigate(orderId ? `/user/orders/detail/${orderId}` : '/user/orders')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!validId) {
    return (
      <div className="max-w-[600px] mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Wallet className="w-12 h-12 mb-3 opacity-40" />
            <div>缺少支付单号</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/orders')}>
              返回我的订单
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (paid) {
    return (
      <div className="max-w-[600px] mx-auto space-y-4">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h2 className="text-xl font-bold text-gray-800 m-0">支付成功</h2>
            <p className="text-sm text-gray-500 mt-2">
              {type === 'appointment' ? '预约已支付，请在预约时间到店签到' : '订单已支付，商家将尽快为您处理'}
            </p>
            <div className="text-2xl font-bold text-red-500 mt-4">{formatCurrency(amount)}</div>
            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={handleBack}>
                查看详情
              </Button>
              <Button
                onClick={() =>
                  navigate(type === 'appointment' ? '/user/appointments' : '/user/orders')
                }
              >
                {type === 'appointment' ? '我的预约' : '我的订单'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[680px] mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={handleBack}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回
      </Button>

      <Card>
        <CardHeader className="border-b">
          <span className="font-bold text-gray-800">订单支付</span>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">支付项目</span>
              <span className="text-gray-800 text-right">{title}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">{type === 'appointment' ? '预约时间' : '订单号'}</span>
              <span className="text-gray-800 text-right">
                {type === 'appointment'
                  ? formatDate(appointment?.appointmentTime || '', 'YYYY-MM-DD HH:mm') || '-'
                  : order?.orderNo || '-'}
              </span>
            </div>
            {type === 'order' && order?.items?.length ? (
              <div className="border-t pt-2 space-y-1">
                {order.items.map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="flex justify-between text-gray-600">
                    <span className="truncate max-w-[320px]">
                      {item.productName} × {item.quantity}
                    </span>
                    <span>{formatCurrency(Number(item.subtotal ?? (item.price || 0) * (item.quantity || 0)) || 0)}</span>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="border-t pt-2 flex justify-between items-center">
              <span className="text-gray-500">应付金额</span>
              <span className="text-2xl font-bold text-red-500">{formatCurrency(amount)}</span>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">选择支付方式</div>
            <div className="space-y-2">
              {PAY_METHODS.map((method) => (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setPayMethod(method.value)}
                  className={`w-full flex items-center justify-between border rounded-lg px-4 py-3 text-left transition-colors ${
                    payMethod === method.value ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className={`w-5 h-5 ${payMethod === method.value ? 'text-primary' : 'text-gray-400'}`} />
                    <div>
                      <div className="text-sm font-medium text-gray-800">{method.label}</div>
                      <div className="text-xs text-gray-400">{method.desc}</div>
                    </div>
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full border-2 ${
                      payMethod === method.value ? 'border-primary bg-primary' : 'border-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4" />支付过程安全加密，请放心付款
          </div>

          <Button className="w-full h-11" onClick={handlePay} disabled={paying || !validId}>
            {paying ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />支付中...
              </>
            ) : (
              `确认支付 ${formatCurrency(amount)}`
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
