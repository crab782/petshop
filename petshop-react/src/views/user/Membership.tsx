import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Row, Col, Tag, Progress, Statistic, List, Avatar, Skeleton, Empty, Tabs, Divider } from 'antd'
import { Crown, Star, Gift, CheckCircle, ArrowRight, Loader2 } from 'lucide-react'
import { getMembershipInfo, getMembershipLevels } from '../../api/user'

interface MembershipLevel {
  id: number
  name: string
  level: number
  minPoints: number
  maxPoints: number
  discount: number
  benefits: string[]
  icon: string
  color: string
}

interface MembershipInfo {
  currentLevel: MembershipLevel
  nextLevel: MembershipLevel | null
  points: number
  totalSpent: number
  pointsToNextLevel: number
  progress: number
  benefits: {
    name: string
    used: number
    total: number
  }[]
  history: {
    id: number
    type: string
    points: number
    description: string
    createdAt: string
  }[]
}

const Membership: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState<MembershipInfo | null>(null)
  const [levels, setLevels] = useState<MembershipLevel[]>([])
  const [activeTab, setActiveTab] = useState('overview')

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [infoRes, levelsRes] = await Promise.all([
        getMembershipInfo(),
        getMembershipLevels()
      ])
      setInfo(infoRes.data)
      setLevels(levelsRes.data?.records || levelsRes.data?.list || [])
    } catch {
      message.error('加载会员信息失败')
    } finally {
      setLoading(false)
    }
  }

  const tabItems = [
    { key: 'overview', label: '会员概览' },
    { key: 'levels', label: '会员等级' },
    { key: 'benefits', label: '会员权益' }
  ]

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
          <Crown size={28} style={{ color: '#f59e0b' }} />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>会员中心</h2>
        </div>

        {info && (
          <Card style={{ marginBottom: 24, background: `linear-gradient(135deg, ${info.currentLevel.color || '#f59e0b'}22, ${info.currentLevel.color || '#f59e0b'}44)` }}>
            <Row gutter={24} align="middle">
              <Col xs={24} md={8}>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: info.currentLevel.color || '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 12px'
                    }}
                  >
                    <Crown size={40} style={{ color: 'white' }} />
                  </div>
                  <h3 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{info.currentLevel.name}</h3>
                  <p style={{ color: '#6b7280', margin: '8px 0 0' }}>
                    享受 {info.currentLevel.discount * 10} 折优惠
                  </p>
                </div>
              </Col>
              <Col xs={24} md={16}>
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="当前积分"
                      value={info.points}
                      prefix={<Star size={16} style={{ color: '#f59e0b' }} />}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="累计消费"
                      value={formatMoney(info.totalSpent)}
                    />
                  </Col>
                </Row>
                {info.nextLevel && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>距离 {info.nextLevel.name} 还需 {info.pointsToNextLevel} 积分</span>
                      <span>{info.progress}%</span>
                    </div>
                    <Progress percent={info.progress} showInfo={false} strokeColor={info.currentLevel.color || '#f59e0b'} />
                  </div>
                )}
              </Col>
            </Row>
          </Card>
        )}

        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems.map(item => ({
              key: item.key,
              label: item.label
            }))}
          />

          {activeTab === 'overview' && info && (
            <div>
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>积分记录</h3>
              <List
                dataSource={info.history}
                renderItem={item => (
                  <List.Item>
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 12 }}>
                      <Avatar
                        style={{ background: item.points > 0 ? '#f0fdf4' : '#fef2f2' }}
                        icon={<Star size={16} style={{ color: item.points > 0 ? '#22c55e' : '#ef4444' }} />}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500 }}>{item.description}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{formatDate(item.createdAt)}</div>
                      </div>
                      <span style={{ color: item.points > 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                        {item.points > 0 ? '+' : ''}{item.points}
                      </span>
                    </div>
                  </List.Item>
                )}
                locale={{ emptyText: '暂无积分记录' }}
              />
            </div>
          )}

          {activeTab === 'levels' && (
            <Row gutter={[16, 16]}>
              {levels.map(level => (
                <Col key={level.id} xs={24} sm={12} md={6}>
                  <Card
                    style={{
                      textAlign: 'center',
                      border: info?.currentLevel?.level === level.level ? `2px solid ${level.color}` : undefined
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: level.color || '#9ca3af',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 12px'
                      }}
                    >
                      <Crown size={28} style={{ color: 'white' }} />
                    </div>
                    <h4 style={{ fontWeight: 600, marginBottom: 8 }}>{level.name}</h4>
                    <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                      {level.minPoints} - {level.maxPoints === 999999 ? '∞' : level.maxPoints} 积分
                    </p>
                    <Tag color={level.color}>{level.discount * 10}折优惠</Tag>
                    {info?.currentLevel?.level === level.level && (
                      <Tag color="green" style={{ marginTop: 8 }}>当前等级</Tag>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {activeTab === 'benefits' && info && (
            <div>
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>我的权益</h3>
              <Row gutter={[16, 16]}>
                {info.benefits.map((benefit, index) => (
                  <Col key={index} xs={24} sm={12}>
                    <Card size="small">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Gift size={20} style={{ color: '#f59e0b' }} />
                          <span style={{ fontWeight: 500 }}>{benefit.name}</span>
                        </div>
                        <span style={{ color: '#6b7280' }}>
                          {benefit.used}/{benefit.total} 次
                        </span>
                      </div>
                      <Progress
                        percent={(benefit.used / benefit.total) * 100}
                        showInfo={false}
                        size="small"
                        style={{ marginTop: 8 }}
                      />
                    </Card>
                  </Col>
                ))}
              </Row>

              <Divider />

              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>等级权益</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {info.currentLevel.benefits.map((benefit, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle size={16} style={{ color: '#22c55e' }} />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default Membership
