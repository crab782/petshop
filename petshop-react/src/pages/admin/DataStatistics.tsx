import { useRef } from 'react'
import React, { useEffect, useState } from 'react'
import {
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Button,
  Space,
  Statistic,
  Table,
  Typography,
  Tabs,
  Progress,
  Tag,
  message,
} from 'antd'
import {
  SearchOutlined,
  ReloadOutlined,
  UserOutlined,
  ShopOutlined,
  FileTextOutlined,
  DollarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  RiseOutlined,
} from '@ant-design/icons'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface DailyStats {
  date: string
  users: number
  orders: number
  revenue: number
  appointments: number
}

interface UserStats {
  totalUsers: number
  newUsers: number
  activeUsers: number
  memberUsers: number
}

interface OrderStats {
  totalOrders: number
  completedOrders: number
  totalRevenue: number
  avgOrderValue: number
}

interface MerchantStats {
  totalMerchants: number
  activeMerchants: number
  pendingMerchants: number
  topMerchants: { name: string; revenue: number; orders: number }[]
}

const DataStatistics: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState<RangePickerProps['value']>()
  const [timeDimension, setTimeDimension] = useState<'day' | 'week' | 'month'>('day')
  const [activeTab, setActiveTab] = useState('overview')

  const [userStats, setUserStats] = useState<UserStats>({
    totalUsers: 0,
    newUsers: 0,
    activeUsers: 0,
    memberUsers: 0,
  })

  const [orderStats, setOrderStats] = useState<OrderStats>({
    totalOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  })

  const [merchantStats, setMerchantStats] = useState<MerchantStats>({
    totalMerchants: 0,
    activeMerchants: 0,
    pendingMerchants: 0,
    topMerchants: [],
  })

  const [dailyData, setDailyData] = useState<DailyStats[]>([])

  useEffect(() => {
    fetchStatisticsRef.current()
  }, [dateRange, timeDimension, fetchStatisticsRef])

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      
      setUserStats({
        totalUsers: 12580,
        newUsers: Math.floor(Math.random() * 500) + 200,
        activeUsers: Math.floor(Math.random() * 3000) + 2000,
        memberUsers: Math.floor(Math.random() * 2000) + 1500,
      })

      setOrderStats({
        totalOrders: Math.floor(Math.random() * 5000) + 3000,
        completedOrders: Math.floor(Math.random() * 4000) + 2500,
        totalRevenue: Math.floor(Math.random() * 500000) + 300000,
        avgOrderValue: Math.floor(Math.random() * 200) + 150,
      })

      setMerchantStats({
        totalMerchants: 256,
        activeMerchants: 198,
        pendingMerchants: 12,
        topMerchants: [
          { name: '宠物之家', revenue: 125000, orders: 1250 },
          { name: '爱宠乐园', revenue: 98000, orders: 980 },
          { name: '宠物医院', revenue: 85000, orders: 750 },
          { name: '萌宠世界', revenue: 72000, orders: 680 },
          { name: '宠物美容师', revenue: 65000, orders: 620 },
        ],
      })

      const mockDailyData: DailyStats[] = []
      const days = timeDimension === 'day' ? 7 : timeDimension === 'week' ? 4 : 12
      for (let i = days - 1; i >= 0; i--) {
        const date = dayjs().subtract(i, timeDimension)
        mockDailyData.push({
          date: date.format(timeDimension === 'day' ? 'MM-DD' : timeDimension === 'week' ? '第 w 周' : 'MM 月'),
          users: Math.floor(Math.random() * 500) + 200,
          orders: Math.floor(Math.random() * 300) + 150,
          revenue: Math.floor(Math.random() * 50000) + 30000,
          appointments: Math.floor(Math.random() * 200) + 100,
        })
      }
      setDailyData(mockDailyData)
    } catch (error) {
      message.error('获取统计数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchStatisticsRef = useRef(fetchStatistics)
  fetchStatisticsRef.current = fetchStatistics

  const handleReset = () => {
    setDateRange(undefined)
    setTimeDimension('day')
    fetchStatistics()
  }

  const userTrendColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '新增用户',
      dataIndex: 'users',
      key: 'users',
      width: 120,
      sorter: (a: DailyStats, b: DailyStats) => a.users - b.users,
      render: (val: number) => <Text strong>{val}</Text>,
    },
    {
      title: '订单数',
      dataIndex: 'orders',
      key: 'orders',
      width: 120,
      sorter: (a: DailyStats, b: DailyStats) => a.orders - b.orders,
      render: (val: number) => <Tag color="blue">{val}</Tag>,
    },
    {
      title: '收入',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 120,
      sorter: (a: DailyStats, b: DailyStats) => a.revenue - b.revenue,
      render: (val: number) => <Text strong style={{ color: '#52c41a' }}>¥{val.toLocaleString()}</Text>,
    },
    {
      title: '预约数',
      dataIndex: 'appointments',
      key: 'appointments',
      width: 120,
      render: (val: number) => <Tag color="purple">{val}</Tag>,
    },
    {
      title: '趋势',
      key: 'trend',
      width: 150,
      render: (_: any, record: DailyStats) => (
        <Progress
          percent={(record.orders / 300) * 100}
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }}
          status="active"
          size="small"
        />
      ),
    },
  ]

  const topMerchantColumns = [
    {
      title: '排名',
      key: 'rank',
      width: 80,
      render: (_: any, __: any, index: number) => {
        const rankColors = ['#f5222d', '#faad14', '#52c41a']
        return (
          <Tag color={rankColors[index] || 'default'} style={{ fontWeight: 'bold' }}>
            {index + 1}
          </Tag>
        )
      },
    },
    {
      title: '商家名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '订单数',
      dataIndex: 'orders',
      key: 'orders',
      width: 120,
      sorter: (a: any, b: any) => a.orders - b.orders,
      render: (val: number) => <Tag color="blue">{val}</Tag>,
    },
    {
      title: '营业额',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 150,
      sorter: (a: any, b: any) => a.revenue - b.revenue,
      render: (val: number) => <Text strong style={{ color: '#52c41a' }}>¥{val.toLocaleString()}</Text>,
    },
    {
      title: '表现',
      key: 'performance',
      width: 150,
      render: (_: any, record: any) => (
        <Progress
          percent={(record.revenue / 125000) * 100}
          strokeColor="#faad14"
          status="active"
          size="small"
        />
      ),
    },
  ]

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>数据统计</Title>
        <Text type="secondary">平台数据统计与分析</Text>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              value={timeDimension}
              onChange={setTimeDimension}
              style={{ width: '100%' }}
            >
              <Select.Option value="day">按日</Select.Option>
              <Select.Option value="week">按周</Select.Option>
              <Select.Option value="month">按月</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={8}>
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={24} md={8} lg={10}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={fetchStatistics}
              >
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane tab="概览" key="overview">
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总用户数"
                  value={userStats.totalUsers}
                  prefix={<UserOutlined />}
                  suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 12%</span>}
                />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">新增用户：</Text>
                  <Text strong style={{ color: '#52c41a' }}>{userStats.newUsers}</Text>
                </div>
                <div>
                  <Text type="secondary">活跃用户：</Text>
                  <Text strong>{userStats.activeUsers}</Text>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总订单数"
                  value={orderStats.totalOrders}
                  prefix={<FileTextOutlined />}
                  suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 8%</span>}
                />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">完成订单：</Text>
                  <Text strong style={{ color: '#52c41a' }}>{orderStats.completedOrders}</Text>
                </div>
                <div>
                  <Text type="secondary">完成率：</Text>
                  <Text strong>{((orderStats.completedOrders / orderStats.totalOrders) * 100).toFixed(1)}%</Text>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总营收"
                  value={orderStats.totalRevenue}
                  precision={2}
                  prefix="¥"
                  valueStyle={{ color: '#52c41a' }}
                  suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 15%</span>}
                />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">客单价：</Text>
                  <Text strong style={{ color: '#52c41a' }}>¥{orderStats.avgOrderValue.toFixed(2)}</Text>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="商家总数"
                  value={merchantStats.totalMerchants}
                  prefix={<ShopOutlined />}
                  suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 5%</span>}
                />
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary">活跃商家：</Text>
                  <Text strong style={{ color: '#52c41a' }}>{merchantStats.activeMerchants}</Text>
                </div>
                <div>
                  <Text type="secondary">待审核：</Text>
                  <Text strong style={{ color: '#faad14' }}>{merchantStats.pendingMerchants}</Text>
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card title="用户趋势">
                <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around' }}>
                  {dailyData.map((item, index) => (
                    <div key={index} style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          height: `${(item.users / 500) * 100}%`,
                          width: 30,
                          background: '#1890ff',
                          borderRadius: '4px 4px 0 0',
                          marginBottom: 8,
                        }}
                      />
                      <Text type="secondary" style={{ fontSize: 12 }}>{item.date}</Text>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card title="收入趋势">
                <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around' }}>
                  {dailyData.map((item, index) => (
                    <div key={index} style={{ textAlign: 'center' }}>
                      <div
                        style={{
                          height: `${(item.revenue / 50000) * 100}%`,
                          width: 30,
                          background: '#52c41a',
                          borderRadius: '4px 4px 0 0',
                          marginBottom: 8,
                        }}
                      />
                      <Text type="secondary" style={{ fontSize: 12 }}>{item.date}</Text>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>

        <Tabs.TabPane tab="用户统计" key="users">
          <Card>
            <Table
              columns={userTrendColumns}
              dataSource={dailyData}
              rowKey="date"
              pagination={false}
              size="middle"
            />
          </Card>
        </Tabs.TabPane>

        <Tabs.TabPane tab="商家排行" key="merchants">
          <Card title="TOP5 商家排行">
            <Table
              columns={topMerchantColumns}
              dataSource={merchantStats.topMerchants}
              rowKey="name"
              pagination={false}
              size="middle"
            />
          </Card>
        </Tabs.TabPane>

        <Tabs.TabPane tab="订单分析" key="orders">
          <Card>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Statistic
                  title="总订单数"
                  value={orderStats.totalOrders}
                  prefix={<FileTextOutlined />}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="完成订单"
                  value={orderStats.completedOrders}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="平均客单价"
                  value={orderStats.avgOrderValue}
                  precision={2}
                  prefix="¥"
                />
              </Col>
            </Row>
            <div style={{ marginTop: 24 }}>
              <Title level={5}>订单完成进度</Title>
              <Progress
                percent={(orderStats.completedOrders / orderStats.totalOrders) * 100}
                status="active"
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
            </div>
          </Card>
        </Tabs.TabPane>
      </Tabs>
    </div>
  )
}

export default DataStatistics
