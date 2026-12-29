import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Table, Tag, Tabs, Skeleton, Empty, Badge } from 'antd'
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { getInstallmentOrders, type InstallmentOrder as ApiInstallmentOrder } from '../../../api/user'

interface InstallmentOrder extends ApiInstallmentOrder {
  orderNo?: string
  loanAmount?: number
  periods?: number
  monthlyPayment?: number
  paidPeriods?: number
  createdAt?: string
  nextDueDate?: string
}

const InstallmentMyOrders: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<InstallmentOrder[]>([])
  const [activeTab, setActiveTab] = useState('all')

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
    pending: { text: '待审核', color: 'orange', icon: <Clock size={14} /> },
    approved: { text: '已批准', color: 'blue', icon: <CheckCircle size={14} /> },
    active: { text: '还款中', color: 'green', icon: <Clock size={14} /> },
    completed: { text: '已完成', color: 'default', icon: <CheckCircle size={14} /> },
    rejected: { text: '已拒绝', color: 'red', icon: <XCircle size={14} /> },
    overdue: { text: '已逾期', color: 'red', icon: <AlertTriangle size={14} /> },
    cancelled: { text: '已取消', color: 'default', icon: <XCircle size={14} /> }
  }

  useEffect(() => {
    loadOrdersRef.current()
  }, [activeTab, loadOrdersRef])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const res = await getInstallmentOrders({ status: activeTab === 'all' ? '' : activeTab })
      setOrders(res.data.list || [])
    } catch {
      message.error('加载订单失败')
    } finally {
      setLoading(false)
    }
  }
  const loadOrdersRef = useRef(loadOrders)
  loadOrdersRef.current = loadOrders

  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>
    },
    {
      title: '贷款金额',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      render: (val: number) => formatMoney(val)
    },
    {
      title: '分期期数',
      dataIndex: 'periods',
      key: 'periods',
      render: (periods: number, record: InstallmentOrder) => (
        <span>{record.paidPeriods}/{periods}期</span>
      )
    },
    {
      title: '每月还款',
      dataIndex: 'monthlyPayment',
      key: 'monthlyPayment',
      render: (val: number) => <span style={{ color: '#16a34a' }}>{formatMoney(val)}</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const info = statusMap[status] || { text: status, color: 'default', icon: null }
        return (
          <Tag color={info.color} icon={info.icon}>
            {info.text}
          </Tag>
        )
      }
    },
    {
      title: '下次还款日',
      dataIndex: 'nextDueDate',
      key: 'nextDueDate',
      render: (date: string, record: InstallmentOrder) => (
        record.status === 'active' ? formatDate(date) : '-'
      )
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDate(date)
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: InstallmentOrder) => (
        <Button
          type="link"
          onClick={() => navigate(`/user/finance/installment/order/${record.id}`)}
        >
          查看详情
        </Button>
      )
    }
  ]

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待审核' },
    { key: 'active', label: '还款中' },
    { key: 'completed', label: '已完成' },
    { key: 'overdue', label: '已逾期' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>我的分期</h2>
        </div>

        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems.map(item => ({
              key: item.key,
              label: item.label
            }))}
          />

          {loading ? (
            <Skeleton active />
          ) : orders.length === 0 ? (
            <Empty description="暂无分期订单" />
          ) : (
            <Table
              dataSource={orders}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          )}
        </Card>
      </div>
    </div>
  )
}

export default InstallmentMyOrders
