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
  Rate,
  Form
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  SearchOutlined,
  EyeOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  StarOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import {
  getUserAppointments,
  cancelAppointment,
  type Appointment
} from '../../api/user'
import { usePagination } from '../../hooks'
import { addReview } from '../../api/user'

const { RangePicker } = DatePicker

const UserAppointments: React.FC = () => {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')
  const [dateRange, setDateRange] = useState<[any, any] | null>(null)
  const [reviewModalVisible, setReviewModalVisible] = useState(false)
  const [currentAppointmentId, setCurrentAppointmentId] = useState<number | null>(null)
  const [reviewForm] = Form.useForm()
  const { pagination, setPagination } = usePagination()

  const currentPage = pagination.current
  const currentPageSize = pagination.pageSize
  useEffect(() => {
    loadAppointmentsRef.current()
  }, [currentPage, currentPageSize, status, keyword, loadAppointmentsRef])

  const loadAppointments = async () => {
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

      const response = await getUserAppointments(params)
      if (response) {
        setAppointments(response.data || [])
        setPagination(prev => ({
          ...prev,
          total: response.total
        }))
      }
    } catch (error) {
      console.error('Failed to load appointments:', error)
      message.error('加载预约列表失败')
    } finally {
      setLoading(false)
    }
  }
  const loadAppointmentsRef = useRef(loadAppointments)
  loadAppointmentsRef.current = loadAppointments

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }))
    loadAppointments()
  }

  const handleReset = () => {
    setKeyword('')
    setStatus('')
    setDateRange(null)
    setPagination(prev => ({ ...prev, current: 1 }))
  }

  const handleCancel = async (id: number) => {
    Modal.confirm({
      title: '取消预约',
      content: '确定要取消此预约吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await cancelAppointment(id)
          message.success('取消成功')
          loadAppointments()
        } catch (error) {
          console.error('Failed to cancel appointment:', error)
          message.error('取消失败')
        }
      }
    })
  }

  const handleReview = (id: number) => {
    setCurrentAppointmentId(id)
    reviewForm.resetFields()
    setReviewModalVisible(true)
  }

  const handleSubmitReview = async () => {
    try {
      const values = await reviewForm.validateFields()
      if (currentAppointmentId) {
        const response = await addReview({
          appointmentId: currentAppointmentId,
          merchantId: 0,
          serviceId: 0,
          rating: values.rating * 20,
          comment: values.comment
        })
        if (response) {
          message.success('评价成功')
          setReviewModalVisible(false)
          loadAppointments()
        }
      }
    } catch (error: any) {
      if (!error.message || !error.message.includes('Validation')) {
        console.error('Failed to submit review:', error)
        message.error('评价失败')
      }
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      pending: { color: 'orange', text: '待确认' },
      confirmed: { color: 'blue', text: '已确认' },
      completed: { color: 'green', text: '已完成' },
      cancelled: { color: 'red', text: '已取消' }
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns: ColumnsType<Appointment> = [
    {
      title: '预约编号',
      dataIndex: 'id',
      key: 'id',
      width: 100
    },
    {
      title: '服务名称',
      dataIndex: 'serviceName',
      key: 'serviceName',
      ellipsis: true
    },
    {
      title: '商家',
      dataIndex: 'merchantName',
      key: 'merchantName',
      width: 150
    },
    {
      title: '宠物',
      dataIndex: 'petName',
      key: 'petName',
      width: 100,
      render: (petName: string | undefined, record: Appointment) => (
        <span>
          {petName || '-'}
          {record.petId && <Tag>{record.petType || '宠物'}</Tag>}
        </span>
      )
    },
    {
      title: '预约时间',
      dataIndex: 'appointmentTime',
      key: 'appointmentTime',
      width: 160,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '价格',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 100,
      render: (price?: number) => price ? `¥${price.toFixed(2)}` : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: getStatusTag
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
      width: 150
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (time?: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'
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
              onClick={() => navigate(`/user/appointments/${record.id}`)}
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
            {record.status === 'completed' && (
              <Button
                type="link"
                icon={<StarOutlined />}
                onClick={() => handleReview(record.id)}
              >
                评价
              </Button>
            )}
          </Space>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Card
        title={<><CalendarOutlined style={{ marginRight: 8 }} />我的预约</>}
        extra={
          <Button type="primary" onClick={() => navigate('/user/services')}>
            预约服务
          </Button>
        }
      >
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Input
              placeholder="搜索服务名称或商家"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="预约状态"
              value={status}
              onChange={setStatus}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="pending">待确认</Select.Option>
              <Select.Option value="confirmed">已确认</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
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
          dataSource={appointments}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showTotal: (total) => `共 ${total} 条预约`,
            showSizeChanger: true,
            showQuickJumper: true,
            onChange: (page, pageSize) => {
              setPagination(prev => ({ ...prev, current: page, pageSize }))
            }
          }}
        />
      </Card>

      <Modal
        title="发表评价"
        open={reviewModalVisible}
        onOk={handleSubmitReview}
        onCancel={() => setReviewModalVisible(false)}
        width={500}
      >
        <Form form={reviewForm} layout="vertical">
          <Form.Item
            name="rating"
            label="评分"
            rules={[{ required: true, message: '请选择评分' }]}
          >
            <Rate style={{ fontSize: 24 }} />
          </Form.Item>

          <Form.Item
            name="comment"
            label="评价内容"
            rules={[{ required: true, message: '请输入评价内容' }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="请分享您的服务体验"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserAppointments
