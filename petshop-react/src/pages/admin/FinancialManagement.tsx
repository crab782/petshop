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
  DatePicker,
  Statistic,
  Descriptions,
  Drawer,
  Progress,
  InputNumber,
} from 'antd'
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  DollarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

interface FinancialRecord {
  id: number
  recordNo: string
  type: 'income' | 'expense' | 'refund' | 'settlement'
  amount: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  paymentMethod: string
  userId?: number
  userName?: string
  merchantId?: number
  merchantName?: string
  orderId?: number
  orderNo?: string
  description: string
  createTime: string
  completedTime?: string
  remark?: string
}

const FinancialManagement: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<FinancialRecord[]>([])
  const [searchText, setSearchText] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [dateRange, setDateRange] = useState<RangePickerProps['value']>()
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [currentRecord, setCurrentRecord] = useState<FinancialRecord | null>(null)
  const [auditForm] = Form.useForm()
  const [isAuditModalVisible, setIsAuditModalVisible] = useState(false)

  useEffect(() => {
    fetchRecords()
  }, [typeFilter, statusFilter, dateRange])

  const fetchRecords = async () => {
    try {
      setLoading(true)
      const mockData: FinancialRecord[] = [
        {
          id: 1,
          recordNo: 'FIN202405010001',
          type: 'income',
          amount: 199,
          status: 'completed',
          paymentMethod: 'wechat',
          userId: 101,
          userName: '张三',
          orderId: 1,
          orderNo: 'ORD202405010001',
          description: '订单支付 - 宠物美容',
          createTime: dayjs().subtract(1, 'day').toISOString(),
          completedTime: dayjs().subtract(1, 'day').toISOString(),
        },
        {
          id: 2,
          recordNo: 'FIN202405010002',
          type: 'settlement',
          amount: 5000,
          status: 'processing',
          paymentMethod: 'bank',
          merchantId: 1,
          merchantName: '宠物之家',
          description: '商家结算 - 2024 年 4 月',
          createTime: dayjs().subtract(2, 'hours').toISOString(),
        },
        {
          id: 3,
          recordNo: 'FIN202405010003',
          type: 'refund',
          amount: 99,
          status: 'pending',
          paymentMethod: 'alipay',
          userId: 102,
          userName: '李四',
          orderId: 2,
          orderNo: 'ORD202405010002',
          description: '订单退款 - 宠物洗澡',
          createTime: dayjs().subtract(1, 'hour').toISOString(),
        },
        {
          id: 4,
          recordNo: 'FIN202405010004',
          type: 'expense',
          amount: 2000,
          status: 'completed',
          paymentMethod: 'bank',
          description: '平台运营成本',
          createTime: dayjs().subtract(5, 'hours').toISOString(),
          completedTime: dayjs().subtract(4, 'hours').toISOString(),
        },
        {
          id: 5,
          recordNo: 'FIN202405010005',
          type: 'income',
          amount: 399,
          status: 'completed',
          paymentMethod: 'wechat',
          userId: 103,
          userName: '王五',
          orderId: 3,
          orderNo: 'ORD202405010003',
          description: '订单支付 - 宠物体检',
          createTime: dayjs().subtract(6, 'hours').toISOString(),
          completedTime: dayjs().subtract(6, 'hours').toISOString(),
        },
      ]
      setRecords(mockData)
    } catch (error) {
      message.error('获取财务记录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchRecords()
  }

  const handleReset = () => {
    setSearchText('')
    setTypeFilter('')
    setStatusFilter('')
    setDateRange(undefined)
    fetchRecords()
  }

  const handleViewDetail = (record: FinancialRecord) => {
    setCurrentRecord(record)
    setIsDetailVisible(true)
  }

  const handleAudit = (record: FinancialRecord) => {
    setCurrentRecord(record)
    auditForm.resetFields()
    setIsAuditModalVisible(true)
  }

  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields()
      message.success(`审核${values.status === 'approved' ? '通过' : '拒绝'}成功`)
      setIsAuditModalVisible(false)
      fetchRecords()
    } catch (error) {
      console.error('验证失败:', error)
    }
  }

  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      income: { color: 'green', text: '收入' },
      expense: { color: 'red', text: '支出' },
      refund: { color: 'orange', text: '退款' },
      settlement: { color: 'blue', text: '结算' },
    }
    const config = typeMap[type] || { color: 'default', text: type }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      pending: { color: 'orange', text: '待审核', icon: <ClockCircleOutlined /> },
      processing: { color: 'blue', text: '处理中', icon: <ClockCircleOutlined /> },
      completed: { color: 'green', text: '已完成', icon: <CheckCircleOutlined /> },
      failed: { color: 'red', text: '失败', icon: <CloseCircleOutlined /> },
    }
    const config = statusMap[status] || { color: 'default', text: status, icon: null }
    return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>
  }

  const getPaymentMethodTag = (method: string) => {
    const methodMap: Record<string, string> = {
      wechat: '微信',
      alipay: '支付宝',
      bank: '银行转账',
      balance: '余额',
    }
    return <Tag>{methodMap[method] || method}</Tag>
  }

  const columns = [
    {
      title: '流水号',
      dataIndex: 'recordNo',
      key: 'recordNo',
      width: 160,
      render: (text: string) => <Text code>{text}</Text>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      filters: [
        { text: '收入', value: 'income' },
        { text: '支出', value: 'expense' },
        { text: '退款', value: 'refund' },
        { text: '结算', value: 'settlement' },
      ],
      onFilter: (value: any, record: FinancialRecord) => record.type === value,
      render: getTypeTag,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      sorter: (a: FinancialRecord, b: FinancialRecord) => a.amount - b.amount,
      render: (amount: number, record: FinancialRecord) => (
        <Text strong style={{ color: record.type === 'income' ? '#52c41a' : '#f5222d' }}>
          {record.type === 'income' ? '+' : '-'}¥{amount.toFixed(2)}
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      filters: [
        { text: '待审核', value: 'pending' },
        { text: '处理中', value: 'processing' },
        { text: '已完成', value: 'completed' },
        { text: '失败', value: 'failed' },
      ],
      onFilter: (value: any, record: FinancialRecord) => record.status === value,
      render: getStatusTag,
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 100,
      render: getPaymentMethodTag,
    },
    {
      title: '用户/商家',
      key: 'user',
      width: 150,
      render: (record: FinancialRecord) => record.userName || record.merchantName || '-',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      sorter: (a: FinancialRecord, b: FinancialRecord) => dayjs(a.createTime).valueOf() - dayjs(b.createTime).valueOf(),
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: FinancialRecord) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'pending' && (
            <Button
              type="link"
              size="small"
              onClick={() => handleAudit(record)}
            >
              审核
            </Button>
          )}
        </Space>
      ),
    },
  ]

  const filteredRecords = records.filter((record) => {
    const matchSearch =
      !searchText ||
      record.recordNo.toLowerCase().includes(searchText.toLowerCase()) ||
      record.description.toLowerCase().includes(searchText.toLowerCase()) ||
      record.userName?.toLowerCase().includes(searchText.toLowerCase()) ||
      record.merchantName?.toLowerCase().includes(searchText.toLowerCase())
    const matchType = !typeFilter || record.type === typeFilter
    const matchStatus = !statusFilter || record.status === statusFilter
    const matchDate =
      !dateRange ||
      !dateRange[0] ||
      !dateRange[1] ||
      (dayjs(record.createTime).isAfter(dateRange[0]) && dayjs(record.createTime).isBefore(dateRange[1].endOf('day')))
    return matchSearch && matchType && matchStatus && matchDate
  })

  const financialStats = {
    totalIncome: records.filter((r) => r.type === 'income' && r.status === 'completed').reduce((sum, r) => sum + r.amount, 0),
    totalExpense: records.filter((r) => r.type === 'expense' && r.status === 'completed').reduce((sum, r) => sum + r.amount, 0),
    totalRefund: records.filter((r) => r.type === 'refund' && r.status === 'completed').reduce((sum, r) => sum + r.amount, 0),
    pendingSettlement: records.filter((r) => r.type === 'settlement' && r.status === 'pending').reduce((sum, r) => sum + r.amount, 0),
  }

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>财务管理</Title>
        <Text type="secondary">管理平台财务流水和结算</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总收入"
              value={financialStats.totalIncome}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
              suffix={<span style={{ fontSize: 14, color: '#52c41a' }}><ArrowUpOutlined /> 12%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总支出"
              value={financialStats.totalExpense}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#f5222d' }}
              suffix={<span style={{ fontSize: 14, color: '#f5222d' }}><ArrowDownOutlined /> 5%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总退款"
              value={financialStats.totalRefund}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待结算"
              value={financialStats.pendingSettlement}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff' }}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索流水号/描述/用户/商家"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="类型筛选"
              value={typeFilter}
              onChange={setTypeFilter}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="income">收入</Select.Option>
              <Select.Option value="expense">支出</Select.Option>
              <Select.Option value="refund">退款</Select.Option>
              <Select.Option value="settlement">结算</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Select
              placeholder="状态筛选"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%' }}
              allowClear
            >
              <Select.Option value="pending">待审核</Select.Option>
              <Select.Option value="processing">处理中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="failed">失败</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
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
          dataSource={filteredRecords}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          scroll={{ x: 1300 }}
        />
      </Card>

      <Drawer
        title="财务详情"
        placement="right"
        width={800}
        open={isDetailVisible}
        onClose={() => setIsDetailVisible(false)}
      >
        {currentRecord && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="流水号" span={2}>
              <Text code>{currentRecord.recordNo}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="类型">{getTypeTag(currentRecord.type)}</Descriptions.Item>
            <Descriptions.Item label="金额">
              <Text strong style={{ color: currentRecord.type === 'income' ? '#52c41a' : '#f5222d' }}>
                {currentRecord.type === 'income' ? '+' : '-'}¥{currentRecord.amount.toFixed(2)}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="状态">{getStatusTag(currentRecord.status)}</Descriptions.Item>
            <Descriptions.Item label="支付方式">{getPaymentMethodTag(currentRecord.paymentMethod)}</Descriptions.Item>
            <Descriptions.Item label="用户 ID">{currentRecord.userId || '-'}</Descriptions.Item>
            <Descriptions.Item label="用户名称">{currentRecord.userName || '-'}</Descriptions.Item>
            <Descriptions.Item label="商家 ID">{currentRecord.merchantId || '-'}</Descriptions.Item>
            <Descriptions.Item label="商家名称">{currentRecord.merchantName || '-'}</Descriptions.Item>
            <Descriptions.Item label="关联订单号">{currentRecord.orderNo || '-'}</Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>{currentRecord.description}</Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {dayjs(currentRecord.createTime).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
            <Descriptions.Item label="完成时间">
              {currentRecord.completedTime ? dayjs(currentRecord.completedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>
              {currentRecord.remark || '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>

      <Modal
        title="财务审核"
        open={isAuditModalVisible}
        onOk={handleAuditSubmit}
        onCancel={() => setIsAuditModalVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form form={auditForm} layout="vertical">
          <Form.Item
            name="status"
            label="审核结果"
            rules={[{ required: true, message: '请选择审核结果' }]}
          >
            <Select placeholder="请选择审核结果">
              <Select.Option value="approved">
                <CheckCircleOutlined /> 审核通过
              </Select.Option>
              <Select.Option value="rejected">
                <CloseCircleOutlined /> 审核拒绝
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="amount" label="结算金额">
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入结算金额"
              min={0}
              precision={2}
              prefix="¥"
            />
          </Form.Item>
          <Form.Item name="remark" label="审核意见">
            <Input.TextArea rows={4} placeholder="请输入审核意见（选填）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default FinancialManagement
