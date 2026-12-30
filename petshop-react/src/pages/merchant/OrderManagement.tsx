import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Typography,
  Tag,
  ConfigProvider,
  DatePicker,
  Row,
  Col,
  Statistic,
  Descriptions,
} from 'antd'
import {
  FileTextOutlined,
  SearchOutlined,
  EyeOutlined,
  TruckOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons'
import {
  getMerchantOrders,
  getMerchantOrderDetail,
  shipOrder,
  getOrderStats,
  MerchantOrder,
  OrderStats,
  OrderQuery,
} from '../../api/merchant'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { Dayjs } from 'dayjs'

const { Title } = Typography
const { RangePicker } = DatePicker

const OrderManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [orders, setOrders] = useState<MerchantOrder[]>([])
  const [stats, setStats] = useState<OrderStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [shippingVisible, setShippingVisible] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<MerchantOrder | null>(null)
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null)

  const loadOrdersRef = useRef<any>(undefined)
  useEffect(() => {
    loadOrdersRef.current()
    loadStatsRef.current()
  }, [])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const res = await getMerchantOrders()
      if ((res as any).code === 0 && (res as any).data) {
        setOrders((res as any).data)
      }
    } catch (error) {
      console.error('加载订单列表失败:', error)
      message.error('加载订单列表失败')
    } finally {
      setLoading(false)
    }
  }
  loadOrdersRef.current = loadOrders

  const loadStats = async () => {
    try {
      const res = await getOrderStats()
      if ((res as any).code === 0 && (res as any).data) {
        setStats((res as any).data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }
  const loadStatsRef = useRef(loadStats)
  loadStatsRef.current = loadStats

  const handleSearch = (values: any) => {
    console.log('搜索条件:', values)
    loadOrdersRef.current()
  }

  const handleViewDetail = async (id: number) => {
    try {
      const res = await getMerchantOrderDetail(id)
      if ((res as any).code === 0 && (res as any).data) {
        setCurrentOrder((res as any).data)
        setDetailVisible(true)
      }
    } catch (error) {
      console.error('获取订单详情失败:', error)
      message.error('获取订单详情失败')
    }
  }

  const handleShip = (order: MerchantOrder) => {
    setCurrentOrder(order)
    setShippingVisible(true)
  }

  const handleShipSubmit = async (values: any) => {
    if (!currentOrder) return

    try {
      const res = await shipOrder(
        currentOrder.id,
        values.logisticsCompany,
        values.trackingNumber
      )
      if ((res as any).code === 0) {
        message.success('发货成功')
        setShippingVisible(false)
        loadOrdersRef.current()
      }
    } catch (error) {
      console.error('发货失败:', error)
      message.error('发货失败')
    }
  }

  const statusMap: Record<string, { color: string; text: string }> = {
    pending: { color: 'orange', text: '待处理' },
    paid: { color: 'blue', text: '已支付' },
    shipped: { color: 'cyan', text: '已发货' },
    completed: { color: 'green', text: '已完成' },
    cancelled: { color: 'red', text: '已取消' },
    refunded: { color: 'default', text: '已退款' },
  }

  const columns: ColumnsType<MerchantOrder> = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      render: (orderNo) => <span style={{ fontFamily: 'monospace' }}>{orderNo}</span>,
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'customerPhone',
      key: 'customerPhone',
      width: 130,
      render: (phone) => phone || '-',
    },
    {
      title: '订单金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 100,
      render: (price) => `¥${price.toFixed(2)}`,
      sorter: (a, b) => a.totalPrice - b.totalPrice,
    },
    {
      title: '下单时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
      sorter: (a, b) => dayjs(a.createTime).valueOf() - dayjs(b.createTime).valueOf(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const config = statusMap[status] || { color: 'default', text: status }
        return <Tag color={config.color}>{config.text}</Tag>
      },
      filters: Object.entries(statusMap).map(([key, value]) => ({
        text: value.text,
        value: key,
      })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record.id)}
          >
            详情
          </Button>
          {record.status === 'paid' && (
            <Button
              type="link"
              icon={<TruckOutlined />}
              onClick={() => handleShip(record)}
            >
              发货
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <ConfigProvider
      theme={{
        components: {
          Table: {
            headerBg: '#fafafa',
          },
        },
      }}
    >
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2}>
            <FileTextOutlined style={{ marginRight: 8 }} />
            订单管理
          </Title>
        </div>

        {/* 统计卡片 */}
        {stats && (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总订单数"
                  value={stats.totalOrders}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="待处理"
                  value={stats.pendingOrders}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="已完成"
                  value={stats.completedOrders}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总营收"
                  value={stats.totalRevenue}
                  precision={2}
                  prefix="¥"
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* 搜索筛选 */}
        <Card style={{ marginBottom: 24 }}>
          <Form
            form={form}
            layout="inline"
            onFinish={handleSearch}
          >
            <Form.Item label="订单日期" name="dateRange">
              <RangePicker
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
              />
            </Form.Item>
            <Form.Item label="状态" name="status">
              <Select
                placeholder="请选择状态"
                allowClear
                style={{ width: 150 }}
              >
                {Object.entries(statusMap).map(([key, value]) => (
                  <Select.Option key={key} value={key}>
                    {value.text}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item label="关键词" name="keyword">
              <Input placeholder="订单号/客户名" allowClear />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                搜索
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* 订单列表 */}
        <Card>
          <Table
            columns={columns}
            dataSource={orders}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
            scroll={{ x: 1200 }}
          />
        </Card>

        {/* 详情弹窗 */}
        <Modal
          title="订单详情"
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={null}
          width={800}
        >
          {currentOrder && (
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="订单号">{currentOrder.orderNo}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[currentOrder.status]?.color}>
                  {statusMap[currentOrder.status]?.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="客户">{currentOrder.customerName}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{currentOrder.customerPhone || '-'}</Descriptions.Item>
              <Descriptions.Item label="订单金额" span={2}>
                <span style={{ color: '#ff4d4f', fontWeight: 'bold', fontSize: 16 }}>
                  ¥{currentOrder.totalPrice.toFixed(2)}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="下单时间" span={2}>
                {dayjs(currentOrder.createTime).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              {currentOrder.payTime && (
                <Descriptions.Item label="支付时间" span={2}>
                  {dayjs(currentOrder.payTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {currentOrder.shipTime && (
                <Descriptions.Item label="发货时间" span={2}>
                  {dayjs(currentOrder.shipTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {currentOrder.completeTime && (
                <Descriptions.Item label="完成时间" span={2}>
                  {dayjs(currentOrder.completeTime).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              )}
              {currentOrder.logisticsCompany && (
                <>
                  <Descriptions.Item label="物流公司">{currentOrder.logisticsCompany}</Descriptions.Item>
                  <Descriptions.Item label="物流单号">{currentOrder.trackingNumber}</Descriptions.Item>
                </>
              )}
              <Descriptions.Item label="收货地址" span={2}>
                {currentOrder.address && (
                  <div>
                    {typeof currentOrder.address === 'string'
                      ? currentOrder.address
                      : `${currentOrder.address.province}${currentOrder.address.city}${currentOrder.address.district}${currentOrder.address.detailAddress}`}
                  </div>
                )}
              </Descriptions.Item>
            </Descriptions>
          )}

          {currentOrder && currentOrder.items && currentOrder.items.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <Title level={5}>商品清单</Title>
              <Table
                dataSource={currentOrder.items}
                rowKey="productId"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: '商品名称',
                    dataIndex: 'productName',
                    key: 'productName',
                  },
                  {
                    title: '单价',
                    dataIndex: 'price',
                    key: 'price',
                    width: 100,
                    render: (price) => `¥${price.toFixed(2)}`,
                  },
                  {
                    title: '数量',
                    dataIndex: 'quantity',
                    key: 'quantity',
                    width: 80,
                    align: 'center',
                  },
                  {
                    title: '小计',
                    key: 'subtotal',
                    width: 100,
                    render: (_, record) => `¥${record.subtotal.toFixed(2)}`,
                  },
                ]}
              />
            </div>
          )}
        </Modal>

        {/* 发货弹窗 */}
        <Modal
          title="订单发货"
          open={shippingVisible}
          onCancel={() => setShippingVisible(false)}
          onOk={() => form.submit()}
          destroyOnClose
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleShipSubmit}
            initialValues={{
              logisticsCompany: '',
              trackingNumber: '',
            }}
          >
            {currentOrder && (
              <div style={{ marginBottom: 16 }}>
                <p><strong>订单号:</strong> {currentOrder.orderNo}</p>
                <p><strong>客户:</strong> {currentOrder.customerName}</p>
              </div>
            )}

            <Form.Item
              label="物流公司"
              name="logisticsCompany"
              rules={[{ required: true, message: '请输入物流公司' }]}
            >
              <Input placeholder="请输入物流公司" />
            </Form.Item>

            <Form.Item
              label="物流单号"
              name="trackingNumber"
              rules={[{ required: true, message: '请输入物流单号' }]}
            >
              <Input placeholder="请输入物流单号" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </ConfigProvider>
  )
}

export default OrderManagement
