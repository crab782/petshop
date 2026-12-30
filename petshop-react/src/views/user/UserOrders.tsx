import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Select,
  DatePicker,
  Row,
  Col,
  message,
  Modal,
  Form,
  Rate
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  SearchOutlined,
  EyeOutlined,
  CloseCircleOutlined,
  CheckCircleOutlined,
  UndoOutlined,
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  getProductOrders,
  type ProductOrder
} from '../../api/user'
import {
  cancelOrder,
  confirmReceiveOrder,
  deleteOrder,
  refundOrder
} from '../../api/order'
import { usePagination } from '../../hooks'

const { RangePicker } = DatePicker

const UserOrders: React.FC = () => {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<ProductOrder[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')
  const [dateRange, setDateRange] = useState<[any, any] | null>(null)
  const [refundModalVisible, setRefundModalVisible] = useState(false)
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(null)
  const [refundForm] = Form.useForm()
  const { pagination, setPagination } = usePagination()

  const currentPage = pagination.current
  const currentPageSize = pagination.pageSize
  const loadOrdersRef = useRef<any>(undefined)
  useEffect(() => {
    loadOrdersRef.current()
  }, [currentPage, currentPageSize, status, keyword])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params: any = {
        page: pagination.current,
        pageSize: pagination.pageSize
      }
      if (status) params.status = status
      if (keyword) params.keyword = keyword
      if (dateRange) {
        params.startDate = dayjs(dateRange[0]).format('YYYY-MM-DD')
        params.endDate = dayjs(dateRange[1]).format('YYYY-MM-DD')
      }

      const response = await getProductOrders(params)
      if ((response as any).code === 200 && response.data) {
        setOrders((response as any).data.data || [])
        setPagination(prev => ({
          ...prev,
          total: (response as any).data?.total
        }))
      }
    } catch (error) {
      console.error('Failed to load orders:', error)
      message.error('加载订单列表失败')
    } finally {
      setLoading(false)
    }
  }
  loadOrdersRef.current = loadOrders

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }))
    loadOrders()
  }

  const handleReset = () => {
    setKeyword('')
    setStatus('')
    setDateRange(null)
    setPagination(prev => ({ ...prev, current: 1 }))
  }

  const handleCancel = async (id: number) => {
    try {
      const response = await cancelOrder(id)
      if (response.code === 200) {
        message.success('取消成功')
        loadOrders()
      }
    } catch (error) {
      console.error('Failed to cancel order:', error)
      message.error('取消失败')
    }
  }

  const handleConfirmReceive = async (id: number) => {
    Modal.confirm({
      title: '确认收货',
      content: '确认已收到商品吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await confirmReceiveOrder(id)
          if (response.code === 200) {
            message.success('确认收货成功')
            loadOrders()
          }
        } catch (error) {
          console.error('Failed to confirm receive:', error)
          message.error('操作失败')
        }
      }
    })
  }

  const handleRefund = (id: number) => {
    setCurrentOrderId(id)
    refundForm.resetFields()
    setRefundModalVisible(true)
  }

  const handleSubmitRefund = async () => {
    try {
      const values = await refundForm.validateFields()
      if (currentOrderId) {
        const response = await refundOrder(currentOrderId, values.reason)
        if (response.code === 200) {
          message.success('申请成功')
          setRefundModalVisible(false)
          loadOrders()
        }
      }
    } catch (error: any) {
      if (!error.message || !error.message.includes('Validation')) {
        console.error('Failed to submit refund:', error)
        message.error('申请失败')
      }
    }
  }

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: '删除订单',
      content: '确定要删除此订单吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await deleteOrder(id)
          if (response.code === 200) {
            message.success('删除成功')
            loadOrders()
          }
        } catch (error) {
          console.error('Failed to delete order:', error)
          message.error('删除失败')
        }
      }
    })
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'orange', text: '待付款' },
      paid: { color: 'blue', text: '待发货' },
      shipped: { color: 'purple', text: '待收货' },
      completed: { color: 'green', text: '已完成' },
      cancelled: { color: 'red', text: '已取消' },
      refunded: { color: 'gray', text: '已退款' }
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns: ColumnsType<ProductOrder> = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      render: (text: string) => (
        <Button type="link" onClick={() => navigate(`/user/orders/${text}`)}>
          {text}
        </Button>
      )
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
      ellipsis: true
    },
    {
      title: '商家',
      dataIndex: 'merchantName',
      key: 'merchantName',
      width: 150
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80
    },
    {
      title: '订单金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 100,
      render: (price: number) => `¥${price.toFixed(2)}`
    },
    {
      title: '订单类型',
      dataIndex: 'orderType',
      key: 'orderType',
      width: 100,
      render: (type?: string) => {
        const typeMap: Record<string, string> = {
          live_pet: '活体宠物',
          regular: '普通商品'
        }
        return typeMap[type || 'regular'] || '普通商品'
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: getStatusTag
    },
    {
      title: '下单时间',
      dataIndex: 'orderTime',
      key: 'orderTime',
      width: 160,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={4}>
          <Space>
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/user/orders/${record.id}`)}
            >
              详情
            </Button>
            {record.status === 'pending' && (
              <Button
                type="link"
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => handleCancel(record.id)}
              >
                取消
              </Button>
            )}
            {record.status === 'shipped' && (
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => handleConfirmReceive(record.id)}
              >
                确认收货
              </Button>
            )}
            {record.status === 'completed' && (
              <Button
                type="link"
                icon={<UndoOutlined />}
                onClick={() => handleRefund(record.id)}
              >
                售后
              </Button>
            )}
            {['cancelled', 'refunded'].includes(record.status) && (
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDelete(record.id)}
              >
                删除
              </Button>
            )}
          </Space>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Card title="我的订单">
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="搜索商品名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="订单状态"
              value={status}
              onChange={setStatus}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="pending">待付款</Select.Option>
              <Select.Option value="paid">待发货</Select.Option>
              <Select.Option value="shipped">待收货</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
              <Select.Option value="refunded">已退款</Select.Option>
            </Select>
          </Col>
          <Col span={6}>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as any)}
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={8}>
            <Space>
              <Button type="primary" onClick={handleSearch}>
                搜索
              </Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showTotal: (total) => `共 ${total} 条订单`,
            showSizeChanger: true,
            showQuickJumper: true,
            onChange: (page, pageSize) => {
              setPagination(prev => ({ ...prev, current: page, pageSize }))
            }
          }}
        />
      </Card>

      <Modal
        title="申请售后"
        open={refundModalVisible}
        onOk={handleSubmitRefund}
        onCancel={() => setRefundModalVisible(false)}
        width={500}
      >
        <Form form={refundForm} layout="vertical">
          <Form.Item
            name="reason"
            label="退款原因"
            rules={[{ required: true, message: '请输入退款原因' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="请详细描述您需要售后的原因"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserOrders
