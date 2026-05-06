import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { message, Card, Button, Tag, Table, Descriptions, Skeleton, Empty, Modal } from 'antd'
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react'
import { getInstallmentOrderDetail, repayInstallment } from '../../../api/user'

interface RepaymentSchedule {
  id: number
  repaymentNo: number
  dueDate: string
  repaymentAmount: number
  principal: number
  interest: number
  status: string
  paidAt?: string
}

interface OrderDetail {
  order: {
    id: number
    orderNo: string
    totalAmount: number
    downPayment: number
    loanAmount: number
    periods: number
    interestRate: number
    monthlyPayment: number
    totalInterest: number
    totalRepayment: number
    status: string
    createdAt: string
  }
  paidAmount: number
  remainingAmount: number
  repayments: RepaymentSchedule[]
}

const InstallmentOrderDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [repaying, setRepaying] = useState(false)
  const [order, setOrder] = useState<OrderDetail | null>(null)

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待审核', color: 'orange' },
    approved: { text: '已批准', color: 'blue' },
    active: { text: '还款中', color: 'green' },
    completed: { text: '已完成', color: 'default' },
    rejected: { text: '已拒绝', color: 'red' },
    overdue: { text: '已逾期', color: 'red' },
    cancelled: { text: '已取消', color: 'default' }
  }

  const repaymentStatusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待还款', color: 'orange' },
    paid: { text: '已还款', color: 'green' },
    overdue: { text: '已逾期', color: 'red' }
  }

  useEffect(() => {
    if (id) {
      loadOrderDetail()
    }
  }, [id])

  const loadOrderDetail = async () => {
    setLoading(true)
    try {
      const data = await getInstallmentOrderDetail(parseInt(id!))
      setOrder(data.data)
    } catch {
      message.error('加载订单详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleRepay = (scheduleId: number) => {
    Modal.confirm({
      title: '确认还款',
      content: '确定要还款吗？',
      onOk: async () => {
        setRepaying(true)
        try {
          await repayInstallment(parseInt(id!), scheduleId)
          message.success('还款成功')
          loadOrderDetail()
        } catch {
          message.error('还款失败')
        } finally {
          setRepaying(false)
        }
      }
    })
  }

  const columns = [
    {
      title: '期数',
      dataIndex: 'repaymentNo',
      key: 'repaymentNo',
      render: (no: number) => `第${no}期`
    },
    {
      title: '还款日期',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => formatDate(date)
    },
    {
      title: '还款金额',
      dataIndex: 'repaymentAmount',
      key: 'repaymentAmount',
      render: (val: number) => <span style={{ fontWeight: 600 }}>{formatMoney(val)}</span>
    },
    {
      title: '本金',
      dataIndex: 'principal',
      key: 'principal',
      render: (val: number) => formatMoney(val)
    },
    {
      title: '利息',
      dataIndex: 'interest',
      key: 'interest',
      render: (val: number) => formatMoney(val)
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const info = repaymentStatusMap[status] || { text: status, color: 'default' }
        return <Tag color={info.color}>{info.text}</Tag>
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: RepaymentSchedule) => (
        record.status === 'pending' ? (
          <Button
            type="primary"
            size="small"
            loading={repaying}
            onClick={() => handleRepay(record.repaymentNo)}
          >
            还款
          </Button>
        ) : (
          <span style={{ color: '#9ca3af' }}>-</span>
        )
      )
    }
  ]

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Skeleton active />
          <Skeleton active style={{ marginTop: 24 }} />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Empty description="订单不存在" />
        </div>
      </div>
    )
  }

  const statusInfo = statusMap[order.order.status] || { text: order.order.status, color: 'default' }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>分期订单详情</h2>
        </div>

        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 600, margin: 0 }}>基本信息</h3>
            <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
          </div>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="订单编号">#{order.order.id}</Descriptions.Item>
            <Descriptions.Item label="订单金额">{formatMoney(order.order.totalAmount)}</Descriptions.Item>
            <Descriptions.Item label="首付款">{formatMoney(order.order.downPayment)}</Descriptions.Item>
            <Descriptions.Item label="贷款金额">{formatMoney(order.order.loanAmount)}</Descriptions.Item>
            <Descriptions.Item label="分期期数">{order.order.periods}期</Descriptions.Item>
            <Descriptions.Item label="月利率">{(order.order.interestRate * 100).toFixed(2)}%</Descriptions.Item>
            <Descriptions.Item label="每期还款">
              <span style={{ color: '#3b82f6', fontWeight: 600 }}>{formatMoney(order.order.monthlyPayment)}</span>
            </Descriptions.Item>
            <Descriptions.Item label="总利息">{formatMoney(order.order.totalInterest)}</Descriptions.Item>
            <Descriptions.Item label="还款总额">
              <span style={{ color: '#ef4444', fontWeight: 600 }}>{formatMoney(order.order.totalRepayment)}</span>
            </Descriptions.Item>
            <Descriptions.Item label="已还金额">
              <span style={{ color: '#22c55e', fontWeight: 600 }}>{formatMoney(order.paidAmount || 0)}</span>
            </Descriptions.Item>
            <Descriptions.Item label="剩余金额">
              <span style={{ color: '#f59e0b', fontWeight: 600 }}>{formatMoney(order.remainingAmount || 0)}</span>
            </Descriptions.Item>
            <Descriptions.Item label="申请时间">{formatDate(order.order.createdAt)}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>还款计划</h3>
          <Table
            dataSource={order.repayments}
            columns={columns}
            rowKey="id"
            pagination={false}
          />
        </Card>
      </div>
    </div>
  )
}

export default InstallmentOrderDetail
