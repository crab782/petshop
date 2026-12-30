import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Select,
  message,
  Typography,
  Tag,
  ConfigProvider,
  DatePicker,
  Input,
  Row,
  Col,
  Statistic,
} from 'antd'
import {
  CalendarOutlined,
  SearchOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons'
import {
  getMerchantAppointments,
  updateAppointmentStatus,
  getMerchantAppointmentStats,
  Appointment,
  AppointmentStats,
} from '../../api/merchant'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { Dayjs } from 'dayjs'

const { Title } = Typography
const { RangePicker } = DatePicker

const AppointmentManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [stats, setStats] = useState<AppointmentStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [currentAppointment, setCurrentAppointment] = useState<Appointment | null>(null)
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null)

  useEffect(() => {
    loadAppointmentsRef.current()
    loadStatsRef.current()
  }, [])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const res = await getMerchantAppointments()
      if ((res as any).code === 0 && (res as any).data) {
        setAppointments((res as any).data)
      }
    } catch (error) {
      console.error('加载预约列表失败:', error)
      message.error('加载预约列表失败')
    } finally {
      setLoading(false)
    }
  }
  const loadAppointmentsRef = useRef(loadAppointments)
  loadAppointmentsRef.current = loadAppointments

  const loadStats = async () => {
    try {
      const res = await getMerchantAppointmentStats('month')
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
    loadAppointmentsRef.current()
  }

  const handleViewDetail = (record: Appointment) => {
    setCurrentAppointment(record)
    setDetailVisible(true)
  }

  const handleUpdateStatus = async (id: number, status: string, rejectReason?: string) => {
    try {
      const res = await updateAppointmentStatus(id, status, rejectReason)
      if ((res as any).code === 0) {
        message.success('操作成功')
        setDetailVisible(false)
        loadAppointmentsRef.current()
        loadStatsRef.current()
      }
    } catch (error) {
      console.error('操作失败:', error)
      message.error('操作失败')
    }
  }

  const statusMap: Record<string, { color: string; text: string }> = {
    pending_payment: { color: 'orange', text: '待支付' },
    paid: { color: 'blue', text: '已支付' },
    checked_in: { color: 'cyan', text: '已签到' },
    in_service: { color: 'processing', text: '服务中' },
    completed: { color: 'green', text: '已完成' },
    cancelled: { color: 'red', text: '已取消' },
    no_show: { color: 'default', text: '未到店' },
  }

  const columns: ColumnsType<Appointment> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '客户',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
    },
    {
      title: '宠物名',
      dataIndex: 'petName',
      key: 'petName',
      width: 100,
    },
    {
      title: '服务项目',
      dataIndex: 'serviceName',
      key: 'serviceName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '预约时间',
      dataIndex: 'appointmentTime',
      key: 'appointmentTime',
      width: 160,
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
      sorter: (a, b) => dayjs(a.appointmentTime).valueOf() - dayjs(b.appointmentTime).valueOf(),
    },
    {
      title: '金额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 100,
      render: (price) => `¥${price.toFixed(2)}`,
      sorter: (a, b) => a.totalPrice - b.totalPrice,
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
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      width: 150,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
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
            <CalendarOutlined style={{ marginRight: 8 }} />
            预约管理
          </Title>
        </div>

        {/* 统计卡片 */}
        {stats && (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="总预约数"
                  value={stats.totalCount}
                  prefix={<CalendarOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="待处理"
                  value={stats.pendingCount}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="已完成"
                  value={stats.completedCount}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="已取消"
                  value={stats.cancelledCount}
                  valueStyle={{ color: '#ff4d4f' }}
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
            <Form.Item label="预约日期" name="dateRange">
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
              <Input placeholder="客户名/宠物名" allowClear />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                搜索
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* 预约列表 */}
        <Card>
          <Table
            columns={columns}
            dataSource={appointments}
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
          title="预约详情"
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={null}
          width={600}
        >
          {currentAppointment && (
            <div>
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Row gutter={16}>
                  <Col span={12}>
                    <div><strong>预约 ID:</strong> #{currentAppointment.id}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>状态:</strong> <Tag color={statusMap[currentAppointment.status]?.color}>{statusMap[currentAppointment.status]?.text}</Tag></div>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <div><strong>客户:</strong> {currentAppointment.userName}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>宠物名:</strong> {currentAppointment.petName}</div>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <div><strong>服务项目:</strong> {currentAppointment.serviceName}</div>
                  </Col>
                  <Col span={12}>
                    <div><strong>预约时间:</strong> {dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <div><strong>金额:</strong> <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{currentAppointment.totalPrice.toFixed(2)}</span></div>
                  </Col>
                  {currentAppointment.queueNumber && (
                    <Col span={12}>
                      <div><strong>排队号:</strong> {currentAppointment.queueNumber}</div>
                    </Col>
                  )}
                </Row>

                {currentAppointment.notes && (
                  <div>
                    <strong>备注:</strong>
                    <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 4 }}>
                      {currentAppointment.notes}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 24, borderTop: '1px solid #e8e8e8', paddingTop: 16 }}>
                  <strong>操作:</strong>
                  <div style={{ marginTop: 12 }}>
                    {currentAppointment.status === 'pending_payment' && (
                      <Space>
                        <Button
                          type="primary"
                          icon={<CheckOutlined />}
                          onClick={() => handleUpdateStatus(currentAppointment.id!, 'paid')}
                        >
                          确认收款
                        </Button>
                        <Button
                          danger
                          icon={<CloseOutlined />}
                          onClick={() => {
                            Modal.confirm({
                              title: '取消预约',
                              content: '确定要取消该预约吗？',
                              onOk: () => handleUpdateStatus(currentAppointment.id!, 'cancelled'),
                            })
                          }}
                        >
                          取消预约
                        </Button>
                      </Space>
                    )}

                    {currentAppointment.status === 'paid' && (
                      <Space>
                        <Button
                          type="primary"
                          onClick={() => handleUpdateStatus(currentAppointment.id!, 'checked_in')}
                        >
                          签到
                        </Button>
                        <Button
                          danger
                          onClick={() => handleUpdateStatus(currentAppointment.id!, 'cancelled')}
                        >
                          取消预约
                        </Button>
                      </Space>
                    )}

                    {currentAppointment.status === 'checked_in' && (
                      <Button
                        type="primary"
                        onClick={() => handleUpdateStatus(currentAppointment.id!, 'in_service')}
                      >
                        开始服务
                      </Button>
                    )}

                    {currentAppointment.status === 'in_service' && (
                      <Button
                        type="primary"
                        onClick={() => handleUpdateStatus(currentAppointment.id!, 'completed')}
                      >
                        完成服务
                      </Button>
                    )}
                  </div>
                </div>
              </Space>
            </div>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  )
}

export default AppointmentManagement
