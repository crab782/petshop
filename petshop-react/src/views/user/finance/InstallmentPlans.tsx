import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Row, Col, Tag, Table, Skeleton, Empty } from 'antd'
import { ArrowLeft, Calculator, FileText } from 'lucide-react'
import { getInstallmentPlans, InstallmentPlan } from '../../../api/user'

const InstallmentPlans: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [plans, setPlans] = useState<InstallmentPlan[]>([])

  const loadPlansRef = useRef<any>(undefined)
  useEffect(() => {
    loadPlansRef.current()
  }, [])

  const loadPlans = async () => {
    setLoading(true)
    try {
      const res = await getInstallmentPlans()
      setPlans((res as any).data || [])
    } catch {
      message.error('加载分期方案失败')
    } finally {
      setLoading(false)
    }
  }
  loadPlansRef.current = loadPlans

  const columns = [
    {
      title: '方案名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <span style={{ fontWeight: 600 }}>{text}</span>
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description'
    },
    {
      title: '分期期数',
      dataIndex: 'periods',
      key: 'periods',
      render: (periods: number) => <Tag color="blue">{periods}期</Tag>
    },
    {
      title: '月利率',
      dataIndex: 'rate',
      key: 'rate',
      render: (rate: number) => <span style={{ color: '#f59e0b' }}>{(rate * 100).toFixed(2)}%</span>
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: InstallmentPlan) => (
        <Button
          type="link"
          onClick={() => navigate('/user/finance/installment/calculator')}
        >
          立即申请
        </Button>
      )
    }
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
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>分期方案</h2>
        </div>

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card hoverable onClick={() => navigate('/user/finance/installment/calculator')}>
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <Calculator size={40} style={{ color: '#3b82f6', marginBottom: 12 }} />
                <h3 style={{ margin: 0 }}>分期计算器</h3>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '8px 0 0' }}>
                  计算每月还款金额
                </p>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card hoverable onClick={() => navigate('/user/finance/installment/my-orders')}>
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <FileText size={40} style={{ color: '#22c55e', marginBottom: 12 }} />
                <h3 style={{ margin: 0 }}>我的分期</h3>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '8px 0 0' }}>
                  查看分期订单
                </p>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>💰</div>
                <h3 style={{ margin: 0 }}>分期优势</h3>
                <p style={{ color: '#6b7280', fontSize: 12, margin: '8px 0 0' }}>
                  低息分期，轻松购物
                </p>
              </div>
            </Card>
          </Col>
        </Row>

        <Card>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>可用方案</h3>
          {loading ? (
            <Skeleton active />
          ) : plans.length === 0 ? (
            <Empty description="暂无分期方案" />
          ) : (
            <Table
              dataSource={plans}
              columns={columns}
              rowKey="id"
              pagination={false}
            />
          )}
        </Card>

        <Card style={{ marginTop: 16 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>分期须知</h3>
          <ul style={{ color: '#6b7280', paddingLeft: 20, margin: 0 }}>
            <li>分期申请需通过信用审核</li>
            <li>首付款需在申请时支付</li>
            <li>每月还款日为账单日后第10天</li>
            <li>提前还款不收取违约金</li>
            <li>逾期还款将收取滞纳金</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}

export default InstallmentPlans
