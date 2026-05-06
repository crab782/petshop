import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { message, Card, Button, Radio, Row, Col, Divider, Skeleton, Empty, Statistic, QRCode } from 'antd'
import { ArrowLeft, CreditCard, Wallet, Clock, Shield, CheckCircle, Loader2 } from 'lucide-react'
import { getOrderDetail, getPaymentStatus } from '../../api/user'
import { payOrder } from '../../api/order'

interface OrderInfo {
  id: number
  orderNo: string
  totalAmount: number
  status: string
  createdAt: string
  expireTime: string
  items: {
    id: number
    productName: string
    productImage: string
    price: number
    quantity: number
  }[]
}

const Pay: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')

  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [order, setOrder] = useState<OrderInfo | null>(null)
  const [paymentMethod, setPaymentMethod] = useState('alipay')
  const [showQRCode, setShowQRCode] = useState(false)
  const [qrCodeUrl, setQrCodeUrl] = useState('')

  const paymentMethods = [
    { label: '支付宝', value: 'alipay', icon: <Wallet size={24} />, color: '#1677ff' },
    { label: '微信支付', value: 'wechat', icon: <CreditCard size={24} />, color: '#07c160' },
    { label: '银行卡', value: 'bank', icon: <CreditCard size={24} />, color: '#faad14' }
  ]

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount)
  }

  useEffect(() => {
    if (orderId) {
      loadOrder()
    }
  }, [orderId])

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>
    if (showQRCode && order) {
      timer = setInterval(async () => {
        try {
          const res = await getPaymentStatus(order.id)
          if (res.status === 'paid') {
            clearInterval(timer)
            navigate(`/user/pay-success?orderId=${order.id}`)
          }
        } catch {
          // ignore
        }
      }, 3000)
    }
    return () => {
      if (timer) clearInterval(timer)
    }
  }, [showQRCode, order])

  const loadOrder = async () => {
    setLoading(true)
    try {
      const data = await getOrderDetail(parseInt(orderId!))
      setOrder(data)
    } catch {
      message.error('加载订单失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePay = async () => {
    if (!order) return

    setPaying(true)
    try {
      const res = await payOrder({
        orderId: order.id,
        paymentMethod
      })
      if (res.data.qrCode) {
        setQrCodeUrl(res.data.qrCode)
        setShowQRCode(true)
      } else if (res.data.redirectUrl) {
        window.location.href = res.data.redirectUrl
      } else {
        navigate(`/user/pay-success?orderId=${order.id}`)
      }
    } catch {
      message.error('支付失败')
    } finally {
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Skeleton active />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Empty description="订单不存在" />
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>订单支付</h2>
        </div>

        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ color: '#6b7280' }}>订单编号</span>
            <span style={{ fontWeight: 500 }}>{order.orderNo}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ color: '#6b7280' }}>创建时间</span>
            <span>{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
          </div>
          {order.expireTime && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#6b7280' }}>支付剩余时间</span>
              <Statistic.Countdown
                value={new Date(order.expireTime).getTime()}
                format="mm:ss"
                valueStyle={{ color: '#ef4444', fontSize: 16 }}
              />
            </div>
          )}
        </Card>

        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>商品信息</h3>
          {order.items.map(item => (
            <div
              key={item.id}
              style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}
            >
              <img
                src={item.productImage}
                alt={item.productName}
                style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 4 }}
              />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 500, margin: 0 }}>{item.productName}</p>
                <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>x{item.quantity}</p>
              </div>
              <span style={{ fontWeight: 500 }}>{formatMoney(item.price)}</span>
            </div>
          ))}
          <Divider />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600 }}>应付金额</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>
              {formatMoney(order.totalAmount)}
            </span>
          </div>
        </Card>

        {showQRCode ? (
          <Card>
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <h3 style={{ fontWeight: 600, marginBottom: 24 }}>请使用{paymentMethod === 'alipay' ? '支付宝' : paymentMethod === 'wechat' ? '微信' : '银行APP'}扫码支付</h3>
              <QRCode value={qrCodeUrl || 'https://example.com/pay'} size={200} />
              <p style={{ color: '#6b7280', marginTop: 24 }}>
                <Clock size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                请在30分钟内完成支付
              </p>
              <Button
                type="link"
                onClick={() => setShowQRCode(false)}
              >
                选择其他支付方式
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <h3 style={{ fontWeight: 600, marginBottom: 16 }}>选择支付方式</h3>
            <Radio.Group
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
              style={{ width: '100%' }}
            >
              <Row gutter={[16, 16]}>
                {paymentMethods.map(method => (
                  <Col key={method.value} xs={24} sm={8}>
                    <div
                      style={{
                        border: paymentMethod === method.value ? `2px solid ${method.color}` : '1px solid #e5e7eb',
                        borderRadius: 8,
                        padding: 16,
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => setPaymentMethod(method.value)}
                    >
                      <Radio value={method.value} style={{ marginBottom: 8 }}>
                        <span></span>
                      </Radio>
                      <div style={{ color: method.color, marginBottom: 8 }}>{method.icon}</div>
                      <span style={{ fontWeight: 500 }}>{method.label}</span>
                    </div>
                  </Col>
                ))}
              </Row>
            </Radio.Group>

            <Divider />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#22c55e' }}>
                <Shield size={16} />
                <span style={{ fontSize: 12 }}>安全支付保障</span>
              </div>
              <Button
                type="primary"
                size="large"
                loading={paying}
                onClick={handlePay}
                style={{ minWidth: 120 }}
              >
                立即支付
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

export default Pay
