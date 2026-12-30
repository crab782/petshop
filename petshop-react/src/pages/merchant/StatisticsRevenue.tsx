import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Select,
  DatePicker,
  Typography,
  ConfigProvider,
  Spin,
  Empty,
  Progress,
  Tag,
  Space,
} from 'antd'
import {
  BarChartOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  RiseOutlined,
  FallOutlined,
} from '@ant-design/icons'
import {
  getMerchantRevenueStats,
  RevenueStats,
  RevenueQuery,
  TopServiceItem,
  TopProductItem,
} from '../../api/merchant'
import dayjs, { Dayjs } from 'dayjs'

const { Title } = Typography
const { RangePicker } = DatePicker

const StatisticsRevenue: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<RevenueStats | null>(null)
  const [queryType, setQueryType] = useState<'today' | 'week' | 'month' | 'year' | 'custom'>('month')
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null)

  const loadStatsRef = useRef<any>(undefined)
  useEffect(() => {
    loadStatsRef.current()
  }, [queryType, dateRange])

  const loadStats = async () => {
    try {
      setLoading(true)
      const query: RevenueQuery = {
        type: queryType,
        startDate: dateRange ? dateRange[0].format('YYYY-MM-DD') : undefined,
        endDate: dateRange ? dateRange[1].format('YYYY-MM-DD') : undefined,
      }
      const res = await getMerchantRevenueStats(query)
      if ((res as any).code === 0 && (res as any).data) {
        setStats((res as any).data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }
  loadStatsRef.current = loadStats

  const handleTypeChange = (value: 'today' | 'week' | 'month' | 'year' | 'custom') => {
    setQueryType(value)
    if (value !== 'custom') {
      setDateRange(null)
    }
  }

  const handleDateRangeChange = (dates: any) => {
    setDateRange(dates)
  }

  const revenueColumns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('MM-DD'),
    },
    {
      title: '服务收入',
      dataIndex: 'serviceAmount',
      key: 'serviceAmount',
      render: (amount: number) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '商品收入',
      dataIndex: 'productAmount',
      key: 'productAmount',
      render: (amount: number) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '总收入',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => (
        <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥${amount.toFixed(2)}</span>
      ),
    },
  ]

  const topServicesColumns = [
    {
      title: '排名',
      key: 'rank',
      width: 60,
      render: (_: any, __: any, index: number) => (
        <Tag color={index < 3 ? 'gold' : 'blue'}>{index + 1}</Tag>
      ),
    },
    {
      title: '服务名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '订单数',
      dataIndex: 'orderCount',
      key: 'orderCount',
      width: 100,
    },
    {
      title: '收入',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 120,
      render: (revenue: number) => `¥${revenue.toFixed(2)}`,
    },
  ]

  const topProductsColumns = [
    {
      title: '排名',
      key: 'rank',
      width: 60,
      render: (_: any, __: any, index: number) => (
        <Tag color={index < 3 ? 'gold' : 'green'}>{index + 1}</Tag>
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '销量',
      dataIndex: 'orderCount',
      key: 'orderCount',
      width: 100,
    },
    {
      title: '收入',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 120,
      render: (revenue: number) => `¥${revenue.toFixed(2)}`,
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2}>
            <BarChartOutlined style={{ marginRight: 8 }} />
            收入统计
          </Title>
          <Space>
            <Select
              value={queryType}
              onChange={handleTypeChange}
              style={{ width: 120 }}
            >
              <Select.Option value="today">今日</Select.Option>
              <Select.Option value="week">本周</Select.Option>
              <Select.Option value="month">本月</Select.Option>
              <Select.Option value="year">本年</Select.Option>
              <Select.Option value="custom">自定义</Select.Option>
            </Select>
            {queryType === 'custom' && (
              <RangePicker
                value={dateRange}
                onChange={handleDateRangeChange}
              />
            )}
          </Space>
        </div>

        {/* 统计卡片 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总收入"
                value={stats?.totalRevenue || 0}
                precision={2}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
              {stats && stats.lastPeriodRevenue !== undefined && stats.lastPeriodRevenue > 0 && (
                <div style={{ marginTop: 8 }}>
                  <span style={{ color: stats.growthRate >= 0 ? '#52c41a' : '#ff4d4f' }}>
                    {stats.growthRate >= 0 ? <RiseOutlined /> : <FallOutlined />}
                    {Math.abs(stats.growthRate).toFixed(2)}% 较上期
                  </span>
                </div>
              )}
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="订单总数"
                value={stats?.orderCount || 0}
                prefix={<ShoppingCartOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="服务收入"
                value={stats?.serviceRevenue || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#722ed1' }}
              />
              <div style={{ marginTop: 8 }}>
                <span style={{ color: '#8c8c8c' }}>
                  订单数：{stats?.serviceOrderCount || 0}
                </span>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="商品收入"
                value={stats?.productRevenue || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#faad14' }}
              />
              <div style={{ marginTop: 8 }}>
                <span style={{ color: '#8c8c8c' }}>
                  订单数：{stats?.productOrderCount || 0}
                </span>
              </div>
            </Card>
          </Col>
        </Row>

        {/* 收入构成 */}
        {stats && (stats.serviceRevenue > 0 || stats.productRevenue > 0) && (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={12}>
              <Card title="收入构成">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {stats.serviceRevenue > 0 && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span>服务收入</span>
                        <span>¥{stats.serviceRevenue.toFixed(2)}</span>
                      </div>
                      <Progress
                        percent={Math.round((stats.serviceRevenue / stats.totalRevenue) * 100)}
                        showInfo={false}
                        strokeColor={{
                          '0%': '#722ed1',
                          '100%': '#b37feb',
                        }}
                      />
                    </div>
                  )}
                  {stats.productRevenue > 0 && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span>商品收入</span>
                        <span>¥{stats.productRevenue.toFixed(2)}</span>
                      </div>
                      <Progress
                        percent={Math.round((stats.productRevenue / stats.totalRevenue) * 100)}
                        showInfo={false}
                        strokeColor={{
                          '0%': '#faad14',
                          '100%': '#ffd666',
                        }}
                      />
                    </div>
                  )}
                </div>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card title="平均客单价">
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 36, color: '#1890ff', fontWeight: 'bold' }}>
                    ¥{(stats.avgOrderValue || 0).toFixed(2)}
                  </div>
                  <div style={{ color: '#8c8c8c', marginTop: 8 }}>
                    总订单数：{stats.orderCount}
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        )}

        {/* 收入明细 */}
        <Card
          title="收入明细"
          style={{ marginBottom: 24 }}
        >
          {stats && stats.orderList && stats.orderList.length > 0 ? (
            <Table
              columns={revenueColumns}
              dataSource={stats.orderList}
              rowKey="date"
              pagination={false}
              size="small"
            />
          ) : (
            <Empty description="暂无数据" />
          )}
        </Card>

        {/* 热门服务和商品 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card title="热门服务 TOP 5">
              {stats && stats.topServices && stats.topServices.length > 0 ? (
                <Table
                  columns={topServicesColumns}
                  dataSource={stats.topServices}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <Empty description="暂无数据" />
              )}
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="热门商品 TOP 5">
              {stats && stats.topProducts && stats.topProducts.length > 0 ? (
                <Table
                  columns={topProductsColumns}
                  dataSource={stats.topProducts}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <Empty description="暂无数据" />
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </ConfigProvider>
  )
}

export default StatisticsRevenue
