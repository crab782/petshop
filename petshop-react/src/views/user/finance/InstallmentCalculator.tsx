import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Row, Col, InputNumber, Slider, Divider, Statistic, Table, Tag } from 'antd'
import { Calculator, ArrowLeft } from 'lucide-react'

const InstallmentCalculator: React.FC = () => {
  const navigate = useNavigate()
  const [amount, setAmount] = useState(10000)
  const [periods, setPeriods] = useState(12)
  const [downPayment, setDownPayment] = useState(20)

  const interestRate = 0.005
  const loanAmount = amount * (1 - downPayment / 100)
  const monthlyPayment = (loanAmount * interestRate * Math.pow(1 + interestRate, periods)) / 
                         (Math.pow(1 + interestRate, periods) - 1)
  const totalInterest = monthlyPayment * periods - loanAmount
  const totalRepayment = monthlyPayment * periods

  const formatMoney = (value: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(value)
  }

  const repaymentSchedule = Array.from({ length: periods }, (_, i) => {
    const remainingPrincipal = loanAmount * Math.pow(1 + interestRate, i) - 
                               monthlyPayment * ((Math.pow(1 + interestRate, i) - 1) / interestRate)
    const interest = remainingPrincipal * interestRate
    const principal = monthlyPayment - interest
    return {
      key: i + 1,
      period: `第${i + 1}期`,
      repayment: monthlyPayment,
      principal: principal,
      interest: interest,
      remaining: Math.max(0, remainingPrincipal - principal)
    }
  })

  const columns = [
    { title: '期数', dataIndex: 'period', key: 'period', width: 100 },
    { 
      title: '还款金额', 
      dataIndex: 'repayment', 
      key: 'repayment',
      render: (val: number) => formatMoney(val)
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
      title: '剩余本金', 
      dataIndex: 'remaining', 
      key: 'remaining',
      render: (val: number) => formatMoney(val)
    }
  ]

  const periodOptions = [3, 6, 12, 18, 24, 36]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>分期计算器</h2>
        </div>

        <Row gutter={24}>
          <Col xs={24} lg={10}>
            <Card>
              <h3 style={{ fontWeight: 600, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calculator size={20} />
                计算参数
              </h3>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>商品金额</label>
                <InputNumber
                  style={{ width: '100%' }}
                  value={amount}
                  onChange={val => setAmount(val || 0)}
                  min={100}
                  max={1000000}
                  step={100}
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value!.replace(/\¥\s?|(,*)/g, '') as any}
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
                  首付比例：{downPayment}%
                </label>
                <Slider
                  value={downPayment}
                  onChange={setDownPayment}
                  min={0}
                  max={50}
                  step={5}
                  marks={{ 0: '0%', 20: '20%', 30: '30%', 50: '50%' }}
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>分期期数</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {periodOptions.map(opt => (
                    <Button
                      key={opt}
                      type={periods === opt ? 'primary' : 'default'}
                      onClick={() => setPeriods(opt)}
                    >
                      {opt}期
                    </Button>
                  ))}
                </div>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <Statistic title="贷款金额" value={formatMoney(loanAmount)} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <Statistic title="首付金额" value={formatMoney(amount * downPayment / 100)} />
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={14}>
            <Card>
              <h3 style={{ fontWeight: 600, marginBottom: 24 }}>计算结果</h3>

              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={12}>
                  <div
                    style={{
                      background: '#f0fdf4',
                      padding: 16,
                      borderRadius: 8,
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>每月还款</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#16a34a' }}>
                      {formatMoney(monthlyPayment)}
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <div
                    style={{
                      background: '#fef3c7',
                      padding: 16,
                      borderRadius: 8,
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>总利息</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#d97706' }}>
                      {formatMoney(totalInterest)}
                    </div>
                  </div>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={12}>
                  <Statistic title="还款总额" value={formatMoney(totalRepayment)} />
                </Col>
                <Col span={12}>
                  <Statistic title="月利率" value={`${(interestRate * 100).toFixed(2)}%`} />
                </Col>
              </Row>

              <Divider />

              <h4 style={{ fontWeight: 600, marginBottom: 16 }}>还款计划表</h4>
              <Table
                dataSource={repaymentSchedule}
                columns={columns}
                pagination={false}
                size="small"
                scroll={{ x: 500 }}
              />

              <div style={{ marginTop: 24, textAlign: 'center' }}>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => navigate('/user/finance/installment/plans')}
                >
                  查看分期方案
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default InstallmentCalculator
