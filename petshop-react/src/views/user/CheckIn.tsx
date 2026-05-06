import { useState, useEffect } from 'react'
import { message, Card, Button, Row, Col, Tag, Statistic, List, Avatar, Skeleton } from 'antd'
import { Calendar, Gift, Coins, CheckCircle, Clock, Flame, Loader2 } from 'lucide-react'
import { checkIn, getCheckInStatus, getCheckInRecords } from '../../api/user'

interface CheckInRecord {
  id: number
  date: string
  points: number
  continuous: number
}

interface CheckInStatus {
  todayChecked: boolean
  continuousDays: number
  totalDays: number
  totalPoints: number
  todayPoints: number
  nextReward: {
    days: number
    points: number
  }
}

const CheckIn: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [status, setStatus] = useState<CheckInStatus | null>(null)
  const [records, setRecords] = useState<CheckInRecord[]>([])

  const rewards = [
    { days: 1, points: 5 },
    { days: 2, points: 5 },
    { days: 3, points: 10 },
    { days: 4, points: 10 },
    { days: 5, points: 15 },
    { days: 6, points: 15 },
    { days: 7, points: 30 }
  ]

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statusRes, recordsRes] = await Promise.all([
        getCheckInStatus(),
        getCheckInRecords({ page: 1, pageSize: 30 })
      ])
      setStatus(statusRes.data)
      setRecords(recordsRes.data.records || recordsRes.data.list || [])
    } catch {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async () => {
    setChecking(true)
    try {
      const res = await checkIn()
      message.success(`签到成功！获得 ${res.points} 积分`)
      loadData()
    } catch {
      message.error('签到失败')
    } finally {
      setChecking(false)
    }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const getRewardStatus = (days: number) => {
    if (!status) return 'pending'
    if (status.continuousDays >= days) return 'completed'
    if (status.continuousDays + 1 === days) return 'current'
    return 'pending'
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
        <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>每日签到</h2>

        <Row gutter={24}>
          <Col xs={24} lg={16}>
            <Card style={{ marginBottom: 24 }}>
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                {status?.todayChecked ? (
                  <>
                    <CheckCircle size={64} style={{ color: '#22c55e', marginBottom: 16 }} />
                    <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>今日已签到</h3>
                    <p style={{ color: '#6b7280', marginBottom: 16 }}>
                      今日获得 <span style={{ color: '#f59e0b', fontWeight: 600 }}>{status.todayPoints}</span> 积分
                    </p>
                    <Tag color="green" style={{ fontSize: 14, padding: '4px 12px' }}>
                      已连续签到 {status.continuousDays} 天
                    </Tag>
                  </>
                ) : (
                  <>
                    <Calendar size={64} style={{ color: '#3b82f6', marginBottom: 16 }} />
                    <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>今日未签到</h3>
                    <p style={{ color: '#6b7280', marginBottom: 24 }}>
                      签到可获得积分奖励
                    </p>
                    <Button
                      type="primary"
                      size="large"
                      loading={checking}
                      onClick={handleCheckIn}
                      icon={<CheckCircle size={16} />}
                    >
                      立即签到
                    </Button>
                  </>
                )}
              </div>
            </Card>

            <Card title="签到奖励">
              <Row gutter={[16, 16]}>
                {rewards.map((reward, index) => {
                  const rewardStatus = getRewardStatus(reward.days)
                  return (
                    <Col key={index} xs={12} sm={8} md={4}>
                      <div
                        style={{
                          textAlign: 'center',
                          padding: 16,
                          borderRadius: 8,
                          background: rewardStatus === 'completed' ? '#f0fdf4' : 
                                     rewardStatus === 'current' ? '#eff6ff' : '#f9fafb',
                          border: `2px solid ${rewardStatus === 'completed' ? '#22c55e' : 
                                             rewardStatus === 'current' ? '#3b82f6' : '#e5e7eb'}`
                        }}
                      >
                        <div style={{ marginBottom: 8 }}>
                          {rewardStatus === 'completed' ? (
                            <CheckCircle size={24} style={{ color: '#22c55e' }} />
                          ) : (
                            <Gift size={24} style={{ color: rewardStatus === 'current' ? '#3b82f6' : '#9ca3af' }} />
                          )}
                        </div>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>第{reward.days}天</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                          <Coins size={14} style={{ color: '#f59e0b' }} />
                          <span style={{ color: '#f59e0b', fontWeight: 600 }}>+{reward.points}</span>
                        </div>
                      </div>
                    </Col>
                  )
                })}
              </Row>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card style={{ marginBottom: 24 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="连续签到"
                    value={status?.continuousDays || 0}
                    suffix="天"
                    prefix={<Flame size={16} style={{ color: '#ef4444' }} />}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="累计签到"
                    value={status?.totalDays || 0}
                    suffix="天"
                    prefix={<Calendar size={16} style={{ color: '#3b82f6' }} />}
                  />
                </Col>
              </Row>
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Statistic
                  title="累计积分"
                  value={status?.totalPoints || 0}
                  prefix={<Coins size={16} style={{ color: '#f59e0b' }} />}
                  valueStyle={{ color: '#f59e0b' }}
                />
              </div>
            </Card>

            <Card title="签到记录">
              <List
                dataSource={records}
                renderItem={record => (
                  <List.Item>
                    <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 12 }}>
                      <Avatar
                        style={{ background: '#f0fdf4' }}
                        icon={<CheckCircle size={16} style={{ color: '#22c55e' }} />}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500 }}>{formatDate(record.date)}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>
                          连续签到 {record.continuous} 天
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Coins size={14} style={{ color: '#f59e0b' }} />
                        <span style={{ color: '#f59e0b', fontWeight: 600 }}>+{record.points}</span>
                      </div>
                    </div>
                  </List.Item>
                )}
                locale={{ emptyText: '暂无签到记录' }}
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default CheckIn
