import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Row, Col, Carousel, Statistic, Timeline, Button, Tag, theme, Skeleton } from 'antd'
import {
  ShopOutlined,
  CalendarOutlined,
  FileTextOutlined,
  RightOutlined,
  FireOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StarOutlined
} from '@ant-design/icons'
import {
  getHomeStats,
  getRecentActivities,
  getRecommendedServices,
  getTodayAppointment,
  type Service,
  type Activity,
  type HomeStats,
  type AppointmentDetail
} from '../../api/user'

const UserHome: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<HomeStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [recommendedServices, setRecommendedServices] = useState<Service[]>([])
  const [todayAppointment, setTodayAppointment] = useState<AppointmentDetail | null>(null)
  const { token } = theme.useToken()

  useEffect(() => {
    loadHomeData()
  }, [])

  const loadHomeData = async () => {
    try {
      setLoading(true)
      const [statsRes, activitiesRes, servicesRes, appointmentRes] = await Promise.all([
        getHomeStats(),
        getRecentActivities(10),
        getRecommendedServices(6),
        getTodayAppointment().catch(() => null)
      ])

      if (statsRes.code === 200) setStats(statsRes.data)
      if (activitiesRes.code === 200) setActivities(activitiesRes.data || [])
      if (servicesRes.code === 200) setRecommendedServices(servicesRes.data || [])
      if (appointmentRes && appointmentRes.code === 200) setTodayAppointment(appointmentRes.data)
    } catch (error) {
      console.error('Failed to load home data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      confirmed: 'blue',
      completed: 'green',
      cancelled: 'red'
    }
    return colorMap[status] || 'default'
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'appointment':
        return <CalendarOutlined style={{ color: '#1890ff' }} />
      case 'review':
        return <StarOutlined style={{ color: '#faad14' }} />
      case 'order':
        return <FileTextOutlined style={{ color: '#52c41a' }} />
      default:
        return <BellOutlined />
    }
  }

  const banners = [
    { id: 1, image: 'https://via.placeholder.com/800x300/1890ff/ffffff?text=宠物服务+8+折起', title: '宠物服务优惠' },
    { id: 2, image: 'https://via.placeholder.com/800x300/52c41a/ffffff?text=新客专享+100+元券包', title: '新客优惠' },
    { id: 3, image: 'https://via.placeholder.com/800x300/faad14/ffffff?text=会员专享服务', title: '会员服务' }
  ]

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {loading ? (
        <Skeleton active paragraphs={{ rows: 10 }} />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Carousel autoplay autoplaySpeed={3000} arrowEffect="scrollx">
                {banners.map((banner) => (
                  <div key={banner.id}>
                    <img
                      src={banner.image}
                      alt={banner.title}
                      style={{ width: '100%', borderRadius: 8, cursor: 'pointer' }}
                      onClick={() => navigate('/user/services')}
                    />
                  </div>
                ))}
              </Carousel>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable onClick={() => navigate('/user/appointments')}>
                <Statistic
                  title="待服务预约"
                  value={stats?.pendingAppointments || 0}
                  prefix={<CalendarOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable onClick={() => navigate('/user/orders')}>
                <Statistic
                  title="待评价订单"
                  value={stats?.reviewCount || 0}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable onClick={() => navigate('/user/pets')}>
                <Statistic
                  title="我的宠物"
                  value={stats?.petCount || 0}
                  prefix={<FireOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
          </Row>

          {todayAppointment && (
            <Card
              title={<><ClockCircleOutlined style={{ marginRight: 8 }} />今日预约</>}
              style={{ marginTop: 16 }}
              extra={
                <Button type="link" onClick={() => navigate('/user/appointments')}>
                  查看全部 <RightOutlined />
                </Button>
              }
            >
              <Row gutter={16}>
                <Col span={18}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                      {todayAppointment.serviceName}
                    </div>
                    <div style={{ color: '#666', marginBottom: 4 }}>
                      商家：{todayAppointment.merchantName}
                    </div>
                    <div style={{ color: '#666', marginBottom: 4 }}>
                      时间：{todayAppointment.appointmentTime}
                    </div>
                    <div style={{ color: '#666' }}>
                      宠物：{todayAppointment.petName} ({todayAppointment.petType})
                    </div>
                  </div>
                  <Tag color={getStatusColor(todayAppointment.status)}>
                    {todayAppointment.status === 'pending' && '待确认'}
                    {todayAppointment.status === 'confirmed' && '已确认'}
                    {todayAppointment.status === 'completed' && '已完成'}
                    {todayAppointment.status === 'cancelled' && '已取消'}
                  </Tag>
                </Col>
                <Col span={6} style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 600, color: '#ff4d4f' }}>
                    ¥{todayAppointment.totalPrice}
                  </div>
                </Col>
              </Row>
            </Card>
          )}

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} md={16}>
              <Card
                title={<><FireOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />推荐服务</>}
                extra={
                  <Button type="link" onClick={() => navigate('/user/services')}>
                    查看更多 <RightOutlined />
                  </Button>
                }
              >
                <Row gutter={[16, 16]}>
                  {recommendedServices.map((service) => (
                    <Col xs={24} sm={12} md={8} key={service.id}>
                      <Card
                        hoverable
                        cover={
                          <img
                            alt={service.name}
                            src={service.image || 'https://via.placeholder.com/300x200'}
                            style={{ height: 160, objectFit: 'cover' }}
                          />
                        }
                        onClick={() => navigate(`/user/services/${service.id}`)}
                        style={{ height: '100%' }}
                      >
                        <Card.Meta
                          title={
                            <div style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {service.name}
                            </div>
                          }
                          description={
                            <>
                              <div style={{ color: '#ff4d4f', fontWeight: 600, marginTop: 8 }}>
                                ¥{service.price}
                              </div>
                              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                                {service.merchantName}
                              </div>
                              {service.rating && (
                                <div style={{ fontSize: 12, color: '#faad14', marginTop: 4 }}>
                                  <StarOutlined /> {service.rating}分
                                </div>
                              )}
                            </>
                          }
                        />
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card
                title={<><BellOutlined style={{ marginRight: 8 }} />最新动态</>}
                extra={
                  <Button type="link" onClick={() => navigate('/user/messages')}>
                    查看全部 <RightOutlined />
                  </Button>
                }
              >
                <Timeline
                  items={activities.slice(0, 5).map((activity) => ({
                    key: activity.id,
                    color: activity.statusColor,
                    children: (
                      <div>
                        <div style={{ marginBottom: 4 }}>{activity.title}</div>
                        <div style={{ fontSize: 12, color: '#999' }}>{activity.time}</div>
                      </div>
                    ),
                    dot: getActivityIcon(activity.type)
                  }))}
                />
                {activities.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
                    暂无动态
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  )
}

export default UserHome
