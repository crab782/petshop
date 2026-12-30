import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Typography, Spin, Empty, Progress, ConfigProvider } from 'antd'
import {
  HomeOutlined,
  CalendarOutlined,
  DollarOutlined,
  UserOutlined,
  RiseOutlined,
  FallOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import {
  getMerchantDashboard,
  getRecentOrders,
  getRecentReviews,
  getMerchantAppointmentStats,
  DashboardStats,
  RecentOrder,
  RecentReview,
  AppointmentStats,
} from '../../api/merchant'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

const MerchantHome: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [recentReviews, setRecentReviews] = useState<RecentReview[]>([])
  const [appointmentStats, setAppointmentStats] = useState<AppointmentStats | null>(null)

  useEffect(() => {
    loadDashboardDataRef.current()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [dashboardRes, ordersRes, reviewsRes, appointmentRes] = await Promise.all([
        getMerchantDashboard(),
        getRecentOrders(5),
        getRecentReviews(5),
        getMerchantAppointmentStats('week'),
      ])

      if ((dashboardRes as any).code === 0 && (dashboardRes as any).data) {
        setDashboardStats((dashboardRes as any).data)
      }
      if ((ordersRes as any).code === 0 && (ordersRes as any).data) {
        setRecentOrders((ordersRes as any).data)
      }
      if ((reviewsRes as any).code === 0 && (reviewsRes as any).data) {
        setRecentReviews((reviewsRes as any).data)
      }
      if ((appointmentRes as any).code === 0 && (appointmentRes as any).data) {
        setAppointmentStats((appointmentRes as any).data)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadDashboardDataRef = useRef(loadDashboardData)
  loadDashboardDataRef.current = loadDashboardData

  const orderColumns: ColumnsType<RecentOrder> = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      render: (id) => `#${id}`,
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: '服务',
      dataIndex: 'serviceName',
      key: 'serviceName',
    },
    {
      title: '预约时间',
      dataIndex: 'appointmentTime',
      key: 'appointmentTime',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (price) => `¥${price.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          pending: { color: 'orange', text: '待处理' },
          confirmed: { color: 'blue', text: '已确认' },
          completed: { color: 'green', text: '已完成' },
          cancelled: { color: 'red', text: '已取消' },
        }
        const config = statusMap[status] || { color: 'default', text: status }
        return <Tag color={config.color}>{config.text}</Tag>
      },
    },
  ]

  const reviewColumns: ColumnsType<RecentReview> = [
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
      render: (name, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {record.userAvatar && (
            <img
              src={record.userAvatar}
              alt={name}
              style={{ width: 32, height: 32, borderRadius: '50%' }}
            />
          )}
          {name}
        </div>
      ),
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating) => (
        <div>
          {'★'.repeat(rating)}
          <span style={{ color: '#d9d9d9' }}>{'★'.repeat(5 - rating)}</span>
        </div>
      ),
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: '服务',
      dataIndex: 'serviceName',
      key: 'serviceName',
    },
    {
      title: '时间',
      dataIndex: 'reviewTime',
      key: 'reviewTime',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  return (
    <ConfigProvider
      theme={{
        components: {
          Statistic: {
            contentFontSize: 24,
          },
        },
      }}
    >
      <div style={{ padding: 24 }}>
        <Title level={2} style={{ marginBottom: 24 }}>
          <HomeOutlined style={{ marginRight: 8 }} />
          商家首页
        </Title>

        {/* 统计卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日订单"
                value={dashboardStats?.todayOrders || 0}
                prefix={<CalendarOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
              {dashboardStats && dashboardStats.orderGrowth !== undefined && (
                <div style={{ marginTop: 8 }}>
                  <Text type={dashboardStats.orderGrowth >= 0 ? 'success' : 'danger'}>
                    {dashboardStats.orderGrowth >= 0 ? <RiseOutlined /> : <FallOutlined />}
                    {Math.abs(dashboardStats.orderGrowth)}% 较昨日
                  </Text>
                </div>
              )}
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="待处理预约"
                value={dashboardStats?.pendingAppointments || 0}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日营收"
                value={dashboardStats?.todayRevenue || 0}
                precision={2}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
              {dashboardStats && dashboardStats.revenueGrowth !== undefined && (
                <div style={{ marginTop: 8 }}>
                  <Text type={dashboardStats.revenueGrowth >= 0 ? 'success' : 'danger'}>
                    {dashboardStats.revenueGrowth >= 0 ? <RiseOutlined /> : <FallOutlined />}
                    {Math.abs(dashboardStats.revenueGrowth)}% 较昨日
                  </Text>
                </div>
              )}
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="平均评分"
                value={dashboardStats?.avgRating || 0}
                precision={1}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
              {dashboardStats && (
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">共 {dashboardStats.ratingCount} 条评价</Text>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* 预约趋势和热门服务 */}
        {appointmentStats && (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={12}>
              <Card title="预约趋势" style={{ height: '100%' }}>
                {appointmentStats.trendData && appointmentStats.trendData.length > 0 ? (
                  <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    {appointmentStats.trendData.map((item, index) => {
                      const maxValue = Math.max(...appointmentStats.trendData.map((d) => d.count))
                      const height = maxValue > 0 ? (item.count / maxValue) * 160 : 0
                      return (
                        <div
                          key={index}
                          style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              height: `${height}px`,
                              background: 'linear-gradient(180deg, #1890ff 0%, #69c0ff 100%)',
                              borderRadius: '4px 4px 0 0',
                              minHeight: 4,
                            }}
                          />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {dayjs(item.date).format('MM/DD')}
                          </Text>
                          <Text strong style={{ fontSize: 12 }}>
                            {item.count}
                          </Text>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <Empty description="暂无数据" />
                )}
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="热门服务" style={{ height: '100%' }}>
                {appointmentStats.hotServices && appointmentStats.hotServices.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {appointmentStats.hotServices.map((service, index) => {
                      const maxCount = Math.max(...appointmentStats.hotServices.map((s) => s.count))
                      const percentage = maxCount > 0 ? (service.count / maxCount) * 100 : 0
                      return (
                        <div key={index}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text>{service.name}</Text>
                            <Text type="secondary">{service.count} 次</Text>
                          </div>
                          <Progress
                            percent={Math.round(percentage)}
                            showInfo={false}
                            strokeColor={{
                              '0%': '#108ee9',
                              '100%': '#87d068',
                            }}
                          />
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <Empty description="暂无数据" />
                )}
              </Card>
            </Col>
          </Row>
        )}

        {/* 最近订单 */}
        <Card
          title="最近订单"
          style={{ marginBottom: 24 }}
          extra={
            <a onClick={() => navigate('/merchant/orders')}>
              查看更多
            </a>
          }
        >
          {recentOrders.length > 0 ? (
            <Table
              columns={orderColumns}
              dataSource={recentOrders}
              rowKey="id"
              pagination={false}
              size="small"
            />
          ) : (
            <Empty description="暂无订单" />
          )}
        </Card>

        {/* 最近评价 */}
        <Card
          title="最近评价"
          style={{ marginBottom: 24 }}
          extra={
            <a onClick={() => navigate('/merchant/reviews')}>
              查看更多
            </a>
          }
        >
          {recentReviews.length > 0 ? (
            <Table
              columns={reviewColumns}
              dataSource={recentReviews}
              rowKey="id"
              pagination={false}
              size="small"
            />
          ) : (
            <Empty description="暂无评价" />
          )}
        </Card>
      </div>
    </ConfigProvider>
  )
}

export default MerchantHome
