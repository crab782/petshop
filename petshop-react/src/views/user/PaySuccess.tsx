import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, Button, Result, Descriptions, Skeleton } from 'antd'
import { CheckCircle, Home, FileText, ShoppingBag } from 'lucide-react'
import { getOrderDetail } from '../../api/user'

interface OrderInfo {
  id: number
  orderNo: string
  totalAmount: number
  paymentMethod: string
  paidAt: string
  items: {
    id: number
    productName: string
    quantity: number
  }[]
}

const PaySuccess: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')

  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState<OrderInfo | null>(null)

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  const paymentMethodMap: Record<string, string> = {
    alipay: '支付宝',
    wechat: '微信支付',
    bank: '银行卡'
  }

  useEffect(() => {
    if (orderId) {
      loadOrder()
    }
  }, [orderId])

  const loadOrder = async () => {
    setLoading(true)
    try {
      const data = await getOrderDetail(parseInt(orderId!))
      setOrder(data.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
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

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <Card>
          <Result
            icon={<CheckCircle size={64} style={{ color: '#22c55e' }} />}
            status="success"
            title="支付成功"
            subTitle="您的订单已支付成功，感谢您的购买！"
            extra={[
              <Button
                type="primary"
                key="home"
                icon={<Home size={16} />}
                onClick={() => navigate('/')}
              >
                返回首页
              </Button>,
              <Button
                key="order"
                icon={<FileText size={16} />}
                onClick={() => navigate(`/user/orders/${orderId}`)}
              >
                查看订单
              </Button>,
              <Button
                key="orders"
                icon={<ShoppingBag size={16} />}
                onClick={() => navigate('/user/orders')}
              >
                我的订单
              </Button>
            ]}
          />
        </Card>

        {order && (
          <Card style={{ marginTop: 16 }}>
            <Descriptions title="订单信息" column={2} bordered>
              <Descriptions.Item label="订单编号">{order.orderNo}</Descriptions.Item>
              <Descriptions.Item label="支付方式">
                {paymentMethodMap[order.paymentMethod] || order.paymentMethod}
              </Descriptions.Item>
              <Descriptions.Item label="支付时间">{formatDate(order.paidAt)}</Descriptions.Item>
              <Descriptions.Item label="支付金额">
                <span style={{ color: '#ef4444', fontWeight: 600 }}>
                  {formatMoney(order.totalAmount)}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="商品信息" span={2}>
                {order.items.map(item => (
                  <span key={item.id}>
                    {item.productName} x{item.quantity}
                    {item !== order.items[order.items.length - 1] && '、'}
                  </span>
                ))}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        <Card style={{ marginTop: 16 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>温馨提示</h3>
          <ul style={{ color: '#6b7280', paddingLeft: 20, margin: 0 }}>
            <li>请妥善保管您的订单信息</li>
            <li>如有问题请联系客服</li>
            <li>您可以在"我的订单"中查看订单详情和物流信息</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}

export default PaySuccess
