import { useRef } from 'react'
import React, { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Spin, Typography, Space, Progress } from 'antd'
import {
  UserOutlined,
  ShopOutlined,
  FileTextOutlined,
  ToolOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'
import { getAdminDashboard } from '../../api/admin'
import type { DashboardData, RecentOrder } from '../../api/admin'
import dayjs from 'dayjs'

const { Title, Text } = Typography

interface DashboardStats {
  userCount: number
  merchantCount: number
  orderCount: number
  serviceCount: number
  todayOrders: number
  todayRevenue: number
  pendingApprovals: number
  activeUsers: number
}

const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    userCount: 0,
    merchantCount: 0,
    orderCount: 0,
    serviceCount: 0,
    todayOrders: 0,
    todayRevenue: 0,
    pendingApprovals: 0,
    activeUsers: 0,
  })

  useEffect(() => {
    fetchDashboardDataRef.current()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const res = await getAdminDashboard()
      setDashboardData((res as any).data)
      setStats({
        userCount: (res as any).data.userCount || 0,
        merchantCount: (res as any).data.merchantCount || 0,
        orderCount: (res as any).data.orderCount || 0,
        serviceCount: (res as any).data.serviceCount || 0,
        todayOrders: Math.floor(Math.random() * 100) + 50,
        todayRevenue: Math.floor(Math.random() * 10000) + 5000,
        pendingApprovals: Math.floor(Math.random() * 20) + 5,
        activeUsers: Math.floor(Math.random() * 200) + 100,
      })
      setRecentOrders([
        {
          id: 1,
          orderNo: 'ORD20240501001',
          serviceName: '宠物美容',
          totalPrice: 199,
          status: 'pending',
          createTime: dayjs().subtract(1, 'hour').toISOString(),
        },
        {
          id: 2,
          orderNo: 'ORD20240501002',
          serviceName: '宠物洗澡',
          totalPrice: 99,
          status: 'completed',
          createTime: dayjs().subtract(2, 'hour').toISOString(),
        },
        {
          id: 3,
          orderNo: 'ORD20240501003',
          serviceName: '宠物寄养',
          totalPrice: 299,
          status: 'processing',
          createTime: dayjs().subtract(3, 'hour').toISOString(),
        },
        {
          id: 4,
          orderNo: 'ORD20240501004',
          serviceName: '宠物疫苗',
          totalPrice: 150,
          status: 'pending',
          createTime: dayjs().subtract(4, 'hour').toISOString(),
        },
        {
          id: 5,
          orderNo: 'ORD20240501005',
          serviceName: '宠物体检',
          totalPrice: 399,
          status: 'completed',
          createTime: dayjs().subtract(5, 'hour').toISOString(),
        },
      ])
    } catch (error) {
      console.error('获取仪表盘数据失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchDashboardDataRef = useRef(fetchDashboardData)
  fetchDashboardDataRef.current = fetchDashboardData

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'orange', text: '待处理' },
      processing: { color: 'blue', text: '处理中' },
      completed: { color: 'green', text: '已完成' },
      cancelled: { color: 'red', text: '已取消' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const orderColumns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 150,
    },
    {
      title: '服务名称',
      dataIndex: 'serviceName',
      key: 'serviceName',
    },
    {
      title: '金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
  ]

  const chartData = [
    { name: '1月', orders: 120, revenue: 12000 },
    { name: '2月', orders: 150, revenue: 15000 },
    { name: '3月', orders: 180, revenue: 18000 },
    { name: '4月', orders: 220, revenue: 22000 },
    { name: '5月', orders: 280, revenue: 28000 },
    { name: '6月', orders: 320, revenue: 32000 },
  ]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>平台数据看板</Title>
        <Text type="secondary">欢迎来到宠物服务平台管理后台</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="用户总数"
              value={stats.userCount}
              prefix={<UserOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 12%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="商家总数"
              value={stats.merchantCount}
              prefix={<ShopOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 8%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="订单总数"
              value={stats.orderCount}
              prefix={<FileTextOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 15%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="服务总数"
              value={stats.serviceCount}
              prefix={<ToolOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 10%</span>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="今日订单"
              value={stats.todayOrders}
              prefix={<FileTextOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 5%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="今日收入"
              value={stats.todayRevenue}
              prefix="¥"
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 3%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="待审核"
              value={stats.pendingApprovals}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="活跃用户"
              value={stats.activeUsers}
              prefix={<UserOutlined />}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 20%</span>}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="订单趋势" extra={<a href="/admin/orders">查看全部</a>}>
            <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '20px 0' }}>
              {chartData.map((item, index) => (
                <div key={index} style={{ textAlign: 'center' }}>
                  <div style={{ height: `${(item.orders / 350) * 100}%`, width: 40, background: '#1890ff', borderRadius: '4px 4px 0 0', marginBottom: 8 }}></div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{item.name}</Text>
                  <div><Text strong>{item.orders}</Text></div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="数据占比">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text>用户占比</Text>
                <Progress percent={75} status="active" strokeColor="#1890ff" />
              </div>
              <div>
                <Text>商家占比</Text>
                <Progress percent={45} status="active" strokeColor="#52c41a" />
              </div>
              <div>
                <Text>活跃度</Text>
                <Progress percent={85} status="active" strokeColor="#faad14" />
              </div>
              <div>
                <Text>完成率</Text>
                <Progress percent={92} status="active" strokeColor="#722ed1" />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="最近订单" style={{ marginTop: 16 }} extra={<a href="/admin/orders">查看全部</a>}>
        <Table
          columns={orderColumns}
          dataSource={recentOrders}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  )
}

export default AdminDashboard
