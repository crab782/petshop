import { useState, useEffect , useRef } from 'react'
import { message, Card, Row, Col, Tag, Progress, Statistic, List, Avatar, Skeleton, Tabs } from 'antd'
import { Crown, Star, Gift, CheckCircle } from 'lucide-react'
import { getMembershipInfo, getMembershipLevels, MembershipInfo, MembershipLevel } from '../../api/user'

const Membership: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState<MembershipInfo | null>(null)
  const [levels, setLevels] = useState<MembershipLevel[]>([])
  const [activeTab, setActiveTab] = useState('overview')

  const loadDataRef = useRef<any>(undefined)
  useEffect(() => {
    loadDataRef.current()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [infoRes, levelsRes] = await Promise.all([
        getMembershipInfo(),
        getMembershipLevels()
      ])
      setInfo((infoRes as any).data)
      setLevels((levelsRes as any).data || [])
    } catch {
      message.error('加载会员信息失败')
    } finally {
      setLoading(false)
    }
  }
  loadDataRef.current = loadData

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
          <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #f59e0b22, #f59e0b44)' }}>
            <Row gutter={24} align="middle">
              <Col xs={24} md={8}>
                <div style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: '#f59e0b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 12px'
                    }}
                  >
                    <Crown size={40} style={{ color: 'white' }} />
                  </div>
                  <h3 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{info.level}</h3>
                  <p style={{ color: '#6b7280', margin: '8px 0 0' }}>
                    享受 {info.discount * 10} 折优惠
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
                </Row>
                {info.nextLevel && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>距离 {info.nextLevel} 还需 {info.pointsToNextLevel} 积分</span>
                    </div>
                    <Progress percent={Math.min(100, Math.max(0, (info.points / (info.points + info.pointsToNextLevel)) * 100))} showInfo={false} strokeColor="#f59e0b" />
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
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>会员权益</h3>
              <List
                dataSource={info.benefits}
                renderItem={benefit => (
                  <List.Item>
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 12 }}>
                      <Avatar
                        style={{ background: '#f0fdf4' }}
                        icon={<Gift size={16} style={{ color: '#22c55e' }} />}
                      />
                      <span>{benefit}</span>
                    </div>
                  </List.Item>
                )}
                locale={{ emptyText: '暂无权益' }}
              />
            </div>
          )}

          {activeTab === 'levels' && (
            <Row gutter={[16, 16]}>
              {levels.map((level, index) => (
                <Col key={index} xs={24} sm={12} md={6}>
                  <Card
                    style={{
                      textAlign: 'center',
                      border: info?.level === level.level ? '2px solid #f59e0b' : undefined
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: '#f59e0b',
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
                      {level.minPoints}+ 积分
                    </p>
                    <Tag color="#f59e0b">{level.discount * 10}折优惠</Tag>
                    {info?.level === level.level && (
                      <Tag color="green" style={{ marginTop: 8 }}>当前等级</Tag>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {activeTab === 'benefits' && info && (
            <div>
              <h3 style={{ fontWeight: 600, marginBottom: 16 }}>会员权益</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {info.benefits.map((benefit, index) => (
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
