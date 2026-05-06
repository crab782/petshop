import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Row, Col, Tag, List, Skeleton, Empty, Tabs } from 'antd'
import { Heart, Shield, CheckCircle, Star, Loader2 } from 'lucide-react'
import { getHealthPackages } from '../../api/user'

interface HealthPackage {
  id: number
  name: string
  description: string
  price: number
  originalPrice: number
  validityDays: number
  features: string[]
  services: {
    id: number
    name: string
    count: number
  }[]
  status: string
  isRecommended: boolean
}

const HealthPackagePage: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [packages, setPackages] = useState<HealthPackage[]>([])
  const [activeTab, setActiveTab] = useState('all')

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  useEffect(() => {
    loadPackages()
  }, [activeTab])

  const loadPackages = async () => {
    setLoading(true)
    try {
      const res = await getHealthPackages({ type: activeTab === 'all' ? '' : activeTab })
      setPackages(res.data.records || res.data.list || [])
    } catch {
      message.error('加载健康套餐失败')
    } finally {
      setLoading(false)
    }
  }

  const handleBuy = (pkg: HealthPackage) => {
    navigate(`/user/checkout?packageId=${pkg.id}`)
  }

  const tabItems = [
    { key: 'all', label: '全部套餐' },
    { key: 'basic', label: '基础套餐' },
    { key: 'premium', label: '高级套餐' },
    { key: 'vip', label: 'VIP套餐' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Heart size={28} style={{ color: '#ef4444' }} />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>健康套餐</h2>
        </div>

        <Card style={{ marginBottom: 24 }}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems.map(item => ({
              key: item.key,
              label: item.label
            }))}
          />
        </Card>

        {loading ? (
          <Row gutter={[24, 24]}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Col key={index} xs={24} md={8}>
                <Card>
                  <Skeleton active />
                </Card>
              </Col>
            ))}
          </Row>
        ) : packages.length === 0 ? (
          <Card>
            <Empty description="暂无健康套餐" />
          </Card>
        ) : (
          <Row gutter={[24, 24]}>
            {packages.map(pkg => (
              <Col key={pkg.id} xs={24} md={8}>
                <Card
                  style={{
                    border: pkg.isRecommended ? '2px solid #22c55e' : undefined,
                    position: 'relative'
                  }}
                >
                  {pkg.isRecommended && (
                    <div
                      style={{
                        position: 'absolute',
                        top: -1,
                        right: -1,
                        background: '#22c55e',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '0 8px 0 8px',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >
                      推荐
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        background: pkg.isRecommended ? '#f0fdf4' : '#eff6ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 12px'
                      }}
                    >
                      <Shield size={32} style={{ color: pkg.isRecommended ? '#22c55e' : '#3b82f6' }} />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{pkg.name}</h3>
                    <p style={{ color: '#6b7280', fontSize: 12, margin: '8px 0 0' }}>
                      有效期 {pkg.validityDays} 天
                    </p>
                  </div>

                  <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <span style={{ fontSize: 28, fontWeight: 700, color: '#ef4444' }}>
                      {formatMoney(pkg.price)}
                    </span>
                    {pkg.originalPrice > pkg.price && (
                      <span style={{ marginLeft: 8, color: '#9ca3af', textDecoration: 'line-through' }}>
                        {formatMoney(pkg.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 8 }}>{pkg.description}</p>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <h4 style={{ fontWeight: 600, marginBottom: 8 }}>套餐内容</h4>
                    {pkg.features.map((feature, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <CheckCircle size={14} style={{ color: '#22c55e' }} />
                        <span style={{ fontSize: 14 }}>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {pkg.services && pkg.services.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <h4 style={{ fontWeight: 600, marginBottom: 8 }}>包含服务</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {pkg.services.map(service => (
                          <Tag key={service.id}>
                            {service.name} x{service.count}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button
                    type="primary"
                    block
                    size="large"
                    onClick={() => handleBuy(pkg)}
                  >
                    立即购买
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        <Card style={{ marginTop: 24 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>套餐说明</h3>
          <ul style={{ color: '#6b7280', paddingLeft: 20, margin: 0 }}>
            <li>健康套餐购买后立即生效</li>
            <li>套餐服务需在有效期内使用，过期作废</li>
            <li>套餐服务不可退款，可转赠他人</li>
            <li>如有疑问请联系客服</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}

export default HealthPackagePage
