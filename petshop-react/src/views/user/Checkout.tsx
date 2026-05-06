import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Radio, Input, Row, Col, Divider, List, Image, Skeleton, Empty, Tag, Steps } from 'antd'
import { ArrowLeft, MapPin, CreditCard, Wallet, Truck, Loader2 } from 'lucide-react'
import { getCartList, getAddresses } from '../../api/user'
import { createOrder } from '../../api/order'

const { TextArea } = Input

interface CartItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  skuName: string
  merchantId: number
  merchantName: string
}

interface Address {
  id: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  address: string
  isDefault: boolean
}

const Checkout: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<string>('alipay')
  const [remark, setRemark] = useState('')

  const paymentMethods = [
    { label: '支付宝', value: 'alipay', icon: <Wallet size={20} /> },
    { label: '微信支付', value: 'wechat', icon: <CreditCard size={20} /> },
    { label: '银行卡', value: 'bank', icon: <CreditCard size={20} /> }
  ]

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount)
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [cartRes, addressRes] = await Promise.all([
        getCartList({ page: 1, pageSize: 100 }),
        getAddresses()
      ])
      setCartItems(cartRes.data.records || cartRes.data.list || [])
      const addressList = addressRes.data.records || addressRes.data.list || []
      setAddresses(addressList)
      const defaultAddress = addressList.find((a: Address) => a.isDefault)
      if (defaultAddress) {
        setSelectedAddress(defaultAddress.id)
      } else if (addressList.length > 0) {
        setSelectedAddress(addressList[0].id)
      }
    } catch {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const selectedAddressData = addresses.find(a => a.id === selectedAddress)

  const groupedItems = cartItems.reduce((acc, item) => {
    if (!acc[item.merchantId]) {
      acc[item.merchantId] = {
        merchantName: item.merchantName,
        items: []
      }
    }
    acc[item.merchantId].items.push(item)
    return acc
  }, {} as Record<number, { merchantName: string; items: CartItem[] }>)

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const freight = totalAmount >= 99 ? 0 : 10

  const handleSubmit = async () => {
    if (!selectedAddress) {
      message.warning('请选择收货地址')
      return
    }

    if (cartItems.length === 0) {
      message.warning('购物车为空')
      return
    }

    setSubmitting(true)
    try {
      const orderData = {
        addressId: selectedAddress,
        paymentMethod,
        remark,
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      }
      const res = await createOrder(orderData)
      message.success('订单创建成功')
      navigate(`/user/pay?orderId=${res.orderId || res.id}`)
    } catch {
      message.error('订单创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Skeleton active />
          <Skeleton active style={{ marginTop: 24 }} />
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>确认订单</h2>
        </div>

        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <Card title="收货地址" style={{ marginBottom: 16 }}>
              {addresses.length === 0 ? (
                <Empty description="暂无收货地址">
                  <Button type="primary" onClick={() => navigate('/user/address')}>
                    添加地址
                  </Button>
                </Empty>
              ) : (
                <Radio.Group
                  value={selectedAddress}
                  onChange={e => setSelectedAddress(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Row gutter={[16, 16]}>
                    {addresses.map(addr => (
                      <Col key={addr.id} xs={24} sm={12}>
                        <div
                          style={{
                            border: selectedAddress === addr.id ? '2px solid #22c55e' : '1px solid #e5e7eb',
                            borderRadius: 8,
                            padding: 16,
                            cursor: 'pointer',
                            position: 'relative'
                          }}
                          onClick={() => setSelectedAddress(addr.id)}
                        >
                          <Radio value={addr.id} style={{ position: 'absolute', top: 12, right: 12 }}>
                            <span></span>
                          </Radio>
                          <div style={{ marginBottom: 8 }}>
                            <span style={{ fontWeight: 600, marginRight: 16 }}>{addr.name}</span>
                            <span style={{ color: '#6b7280' }}>{addr.phone}</span>
                            {addr.isDefault && (
                              <Tag color="green" style={{ marginLeft: 8 }}>默认</Tag>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            <MapPin size={16} style={{ color: '#6b7280', marginTop: 2 }} />
                            <span style={{ color: '#6b7280' }}>
                              {addr.province}{addr.city}{addr.district}{addr.address}
                            </span>
                          </div>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </Radio.Group>
              )}
              <div style={{ marginTop: 16 }}>
                <Button type="link" onClick={() => navigate('/user/address')}>
                  管理收货地址
                </Button>
              </div>
            </Card>

            <Card title="商品清单" style={{ marginBottom: 16 }}>
              {Object.entries(groupedItems).map(([merchantId, data]) => (
                <div key={merchantId} style={{ marginBottom: 24 }}>
                  <div style={{ fontWeight: 600, marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid #f0f0f0' }}>
                    {data.merchantName}
                  </div>
                  <List
                    dataSource={data.items}
                    renderItem={item => (
                      <List.Item>
                        <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 16 }}>
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            width={80}
                            height={80}
                            style={{ objectFit: 'cover', borderRadius: 4 }}
                          />
                          <div style={{ flex: 1 }}>
                            <p style={{ fontWeight: 500, margin: 0, marginBottom: 4 }}>{item.productName}</p>
                            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{item.skuName}</p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontWeight: 600, margin: 0 }}>{formatMoney(item.price)}</p>
                            <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>x{item.quantity}</p>
                          </div>
                        </div>
                      </List.Item>
                    )}
                  />
                </div>
              ))}
            </Card>

            <Card title="支付方式">
              <Radio.Group
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value)}
                style={{ width: '100%' }}
              >
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {paymentMethods.map(method => (
                    <div
                      key={method.value}
                      style={{
                        border: paymentMethod === method.value ? '2px solid #22c55e' : '1px solid #e5e7eb',
                        borderRadius: 8,
                        padding: '16px 24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        minWidth: 140
                      }}
                      onClick={() => setPaymentMethod(method.value)}
                    >
                      <Radio value={method.value}>
                        <span></span>
                      </Radio>
                      {method.icon}
                      <span>{method.label}</span>
                    </div>
                  ))}
                </div>
              </Radio.Group>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card>
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>订单信息</h3>

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>商品数量</span>
                  <span>{totalQuantity} 件</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>商品金额</span>
                  <span>{formatMoney(totalAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>运费</span>
                  <span style={{ color: freight === 0 ? '#22c55e' : 'inherit' }}>
                    {freight === 0 ? '免运费' : formatMoney(freight)}
                  </span>
                </div>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>应付金额</span>
                  <span style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>
                    {formatMoney(totalAmount + freight)}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>订单备注</label>
                <TextArea
                  value={remark}
                  onChange={e => setRemark(e.target.value)}
                  placeholder="选填，请输入订单备注"
                  maxLength={200}
                  rows={3}
                />
              </div>

              <Button
                type="primary"
                size="large"
                block
                loading={submitting}
                onClick={handleSubmit}
              >
                提交订单
              </Button>

              <div style={{ marginTop: 16, fontSize: 12, color: '#9ca3af' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <Truck size={14} />
                  <span>订单满99元免运费</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CreditCard size={14} />
                  <span>支持多种支付方式</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default Checkout
