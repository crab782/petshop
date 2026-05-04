import React, { useEffect, useState } from 'react'
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Typography,
  Row,
  Col,
  Drawer,
  Descriptions,
  DatePicker,
  Statistic,
  Progress,
  Steps,
  Timeline,
} from 'antd'
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs, { Dayjs } from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface Order {
  id: number
  orderNo: string
  userId: number
  userName: string
  serviceId: number
  serviceName: string
  merchantId: number
  merchantName: string
  totalPrice: number
  status: string
  paymentMethod?: string
  paymentTime?: string
  createTime: string
  updateTime?: string
  remark?: string
}

const OrderManagement: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [dateRange, setDateRange] = useState<RangePickerProps['value']>()
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [statusFilter, dateRange])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const mockData: Order[] = [
        {
          id: 1,
          orderNo: 'ORD202405010001',
          userId: 101,
          userName: '张三',
          serviceId: 1,
          serviceName: '宠物美容',
          merchantId: 1,
          merchantName: '宠物之家',
          totalPrice: 199,
          status: 'completed',
          paymentMethod: 'wechat',
          paymentTime: dayjs().subtract(1, 'day').toISOString(),
          createTime: dayjs().subtract(2, 'days').toISOString(),
          updateTime: dayjs().subtract(1, 'day').toISOString(),
        },
        {
          id: 2,
          orderNo: 'ORD202405010002',
          userId: 102,
          userName: '李四',
          serviceId: 2,
          serviceName: '宠物洗澡',
          merchantId: 2,
          merchantName: '爱宠乐园',
          totalPrice: 99,
          status: 'processing',
          paymentMethod: 'alipay',
          paymentTime: dayjs().subtract(2, 'hours').toISOString(),
          createTime: dayjs().subtract(3, 'hours').toISOString(),
          updateTime: dayjs().subtract(2, 'hours').toISOString(),
        },
        {
          id: 3,
          orderNo: 'ORD202405010003',
          userId: 103,
          userName: '王五',
          serviceId: 3,
          serviceName: '宠物寄养',
          merchantId: 1,
          merchantName: '宠物之家',
          totalPrice: 299,
          status: 'pending',
          createTime: dayjs().subtract(1, 'hour').toISOString(),
        },
        {
          id: 4,
          orderNo: 'ORD202405010004',
          userId: 104,
          userName: '赵六',
          serviceId: 4,
          serviceName: '宠物疫苗',
          merchantId: 3,
          merchantName: '宠物医院',
          totalPrice: 150,
          status: 'cancelled',
          remark: '用户取消订单',
          createTime: dayjs().subtract(5, 'hours').toISOString(),
          updateTime: dayjs().subtract(4, 'hours').toISOString(),
        },
        {
          id: 5,
          orderNo: 'ORD202405010005',
          userId: 105,
          userName: '钱七',
          serviceId: 5,
          serviceName: '宠物体检',
          merchantId: 3,
          merchantName: '宠物医院',
          totalPrice: 399,
          status: 'completed',
          paymentMethod: 'wechat',
          paymentTime: dayjs().subtract(6, 'hours').toISOString(),
          createTime: dayjs().subtract(7, 'hours').toISOString(),
          updateTime: dayjs().subtract(6, 'hours').toISOString(),
        },
      ]
      setOrders(mockData)
    } catch (error) {
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchOrders()
  }

  const handleReset = () => {
    setSearchText('')
    setStatusFilter('')
    setDateRange(undefined)
    fetchOrders()
  }

  const handleViewDetail = (record: Order) => {
    setCurrentOrder(record)
    setIsDetailVisible(true)
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      pending: { color: 'orange', text: '待处理', icon: <ClockCircleOutlined /> },
      processing: { color: 'blue', text: '处理中', icon: <SyncOutlined spin /> },
      completed: { color: 'green', text: '已完成', icon: <CheckCircleOutlined /> },
      cancelled: { color: 'red', text: '已取消', icon: <CloseCircleOutlined /> },
      refunded: { color: 'purple', text: '已退款', icon: <SyncOutlined /> },
    }
    const config = statusMap[status] || { color: 'default', text: status, icon: null }
    return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>
  }

  const getPaymentMethodTag = (method?: string) => {
    if (!method) return '-'
    const methodMap: Record<string, string> = {
      wechat: '微信',
      alipay: '支付宝',
      bank: '银行卡',
      balance: '余额支付',
    }
    return <Tag color="blue">{methodMap[method] || method}</Tag>
  }

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      render: (text: string) => <Text code>{text}</Text>,
    },
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
    },
    {
      title: '服务名称',
      dataIndex: 'serviceName',
      key: 'serviceName',
      width: 150,
    },
    {
      title: '商家',
      dataIndex: 'merchantName',
      key: 'merchantName',
      width: 150,
    },
    {
      title: '订单金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 100,
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 100,
      render: getPaymentMethodTag,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      filters: [
        { text: '待处理', value: 'pending' },
        { text: '处理中', value: 'processing' },
        { text: '已完成', value: 'completed' },
        { text: '已取消', value: 'cancelled' },
        { text: '已退款', value: 'refunded' },
      ],
      onFilter: (value: any, record: Order) => record.status === value,
      render: getStatusTag,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      sorter: (a: Order, b: Order) => dayjs(a.createTime).valueOf() - dayjs(b.createTime).valueOf(),
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: Order) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ]

  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      !searchText ||
      order.orderNo.toLowerCase().includes(searchText.toLowerCase()) ||
      order.userName.toLowerCase().includes(searchText.toLowerCase()) ||
      order.serviceName.toLowerCase().includes(searchText.toLowerCase()) ||
      order.merchantName.toLowerCase().includes(searchText.toLowerCase())
    const matchStatus = !statusFilter || order.status === statusFilter
    const matchDate =
      !dateRange ||
      !dateRange[0] ||
      !dateRange[1] ||
      (dayjs(order.createTime).isAfter(dateRange[0]) && dayjs(order.createTime).isBefore(dateRange[1].endOf('day')))
    return matchSearch && matchStatus && matchDate
  })

  const orderStats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    processing: orders.filter((o) => o.status === 'processing').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
    totalAmount: orders.reduce((sum, o) => sum + o.totalPrice, 0),
  }

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>订单管理</Title>
        <Text type="secondary">管理平台所有订单</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总订单数"
              value={orderStats.total}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待处理"
              value={orderStats.pending}
              valueStyle={{ color: '#faad14' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="处理中"
              value={orderStats.processing}
              valueStyle={{ color: '#1890ff' }}
              prefix={<SyncOutlined spin />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总销售额"
              value={orderStats.totalAmount}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索订单号/用户/服务/商家"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="状态筛选"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="pending">待处理</Select.Option>
              <Select.Option value="processing">处理中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
              <Select.Option value="refunded">已退款</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={8}>
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={24} md={8} lg={4}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Drawer
        title="订单详情"
        placement="right"
        width={800}
        open={isDetailVisible}
        onClose={() => setIsDetailVisible(false)}
      >
        {currentOrder && (
          <>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="订单号" span={2}>
                <Text code>{currentOrder.orderNo}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="用户 ID">{currentOrder.userId}</Descriptions.Item>
              <Descriptions.Item label="用户名称">{currentOrder.userName}</Descriptions.Item>
              <Descriptions.Item label="服务 ID">{currentOrder.serviceId}</Descriptions.Item>
              <Descriptions.Item label="服务名称">{currentOrder.serviceName}</Descriptions.Item>
              <Descriptions.Item label="商家 ID">{currentOrder.merchantId}</Descriptions.Item>
              <Descriptions.Item label="商家名称">{currentOrder.merchantName}</Descriptions.Item>
              <Descriptions.Item label="订单金额">
                <Text strong style={{ color: '#f5222d' }}>¥{currentOrder.totalPrice.toFixed(2)}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="状态">{getStatusTag(currentOrder.status)}</Descriptions.Item>
              <Descriptions.Item label="支付方式">{getPaymentMethodTag(currentOrder.paymentMethod)}</Descriptions.Item>
              <Descriptions.Item label="支付时间">
                {currentOrder.paymentTime ? dayjs(currentOrder.paymentTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(currentOrder.createTime).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {currentOrder.updateTime ? dayjs(currentOrder.updateTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>
                {currentOrder.remark || '-'}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <Title level={5}>订单进度</Title>
              <Steps
                current={
                  currentOrder.status === 'completed' ? 3 :
                  currentOrder.status === 'cancelled' ? -1 :
                  currentOrder.status === 'processing' ? 2 : 1
                }
                status={currentOrder.status === 'cancelled' ? 'error' : 'process'}
                items={[
                  {
                    title: '下单',
                    description: dayjs(currentOrder.createTime).format('MM-DD HH:mm'),
                  },
                  {
                    title: '支付',
                    description: currentOrder.paymentTime ? dayjs(currentOrder.paymentTime).format('MM-DD HH:mm') : '待支付',
                  },
                  {
                    title: '服务中',
                    description: currentOrder.status === 'processing' ? '正在进行' : '-',
                  },
                  {
                    title: '完成',
                    description: currentOrder.status === 'completed' ? '已完成' : '-',
                  },
                ]}
              />
            </div>

            {currentOrder.status === 'completed' && (
              <div style={{ marginTop: 24 }}>
                <Title level={5}>评价信息</Title>
                <Card size="small">
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <Text strong>用户评价：</Text>
                    <div style={{ marginLeft: 8 }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} style={{ color: '#faad14', fontSize: 16 }}>★</span>
                      ))}
                    </div>
                  </div>
                  <Text type="secondary">服务很好，非常满意！</Text>
                </Card>
              </div>
            )}
          </>
        )}
      </Drawer>
    </div>
  )
}

export default OrderManagement
