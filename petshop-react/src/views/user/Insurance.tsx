import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Button, Row, Col, Tag, Table, Tabs, Skeleton, Empty, Modal, Form, Input, Select } from 'antd'
import { Shield, FileText, Plus, Eye, Loader2 } from 'lucide-react'
import { getInsuranceProducts, getMyInsurances, applyInsurance } from '../../api/user'

const { TextArea } = Input

interface InsuranceProduct {
  id: number
  name: string
  type: string
  description: string
  price: number
  coverage: number
  validityDays: number
  features: string[]
  status: string
}

interface MyInsurance {
  id: number
  productName: string
  petName: string
  coverage: number
  usedAmount: number
  remainingAmount: number
  startDate: string
  endDate: string
  status: string
}

const Insurance: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<InsuranceProduct[]>([])
  const [myInsurances, setMyInsurances] = useState<MyInsurance[]>([])
  const [activeTab, setActiveTab] = useState('products')
  const [applyModalVisible, setApplyModalVisible] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<InsuranceProduct | null>(null)
  const [applying, setApplying] = useState(false)
  const [form] = Form.useForm()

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

  useEffect(() => {
    if (activeTab === 'products') {
      loadProducts()
    } else {
      loadMyInsurances()
    }
  }, [activeTab])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const res = await getInsuranceProducts()
      setProducts(res.data.records || res.data.list || [])
    } catch {
      message.error('加载保险产品失败')
    } finally {
      setLoading(false)
    }
  }

  const loadMyInsurances = async () => {
    setLoading(true)
    try {
      const res = await getMyInsurances()
      setMyInsurances(res.data.records || res.data.list || [])
    } catch {
      message.error('加载我的保险失败')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = (product: InsuranceProduct) => {
    setSelectedProduct(product)
    setApplyModalVisible(true)
    form.resetFields()
  }

  const handleSubmitApply = async () => {
    try {
      const values = await form.validateFields()
      setApplying(true)
      await applyInsurance({
        productId: selectedProduct!.id,
        ...values
      })
      message.success('申请成功')
      setApplyModalVisible(false)
      setActiveTab('my')
    } catch {
      message.error('申请失败')
    } finally {
      setApplying(false)
    }
  }

  const myInsuranceColumns = [
    {
      title: '保险名称',
      dataIndex: 'productName',
      key: 'productName'
    },
    {
      title: '宠物名称',
      dataIndex: 'petName',
      key: 'petName'
    },
    {
      title: '保额',
      dataIndex: 'coverage',
      key: 'coverage',
      render: (val: number) => formatMoney(val)
    },
    {
      title: '已用额度',
      dataIndex: 'usedAmount',
      key: 'usedAmount',
      render: (val: number) => <span style={{ color: '#ef4444' }}>{formatMoney(val)}</span>
    },
    {
      title: '剩余额度',
      dataIndex: 'remainingAmount',
      key: 'remainingAmount',
      render: (val: number) => <span style={{ color: '#22c55e' }}>{formatMoney(val)}</span>
    },
    {
      title: '有效期',
      key: 'validity',
      render: (_: any, record: MyInsurance) => (
        <span>{formatDate(record.startDate)} ~ {formatDate(record.endDate)}</span>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : status === 'expired' ? 'default' : 'orange'}>
          {status === 'active' ? '生效中' : status === 'expired' ? '已过期' : '待生效'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: MyInsurance) => (
        <Button type="link" onClick={() => navigate(`/user/insurance/${record.id}`)}>
          查看详情
        </Button>
      )
    }
  ]

  const tabItems = [
    { key: 'products', label: '保险产品', icon: <Shield size={16} /> },
    { key: 'my', label: '我的保险', icon: <FileText size={16} /> }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Shield size={28} style={{ color: '#3b82f6' }} />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>宠物保险</h2>
        </div>

        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems.map(item => ({
              key: item.key,
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {item.icon}
                  {item.label}
                </span>
              )
            }))}
          />

          {loading ? (
            <Skeleton active />
          ) : activeTab === 'products' ? (
            products.length === 0 ? (
              <Empty description="暂无保险产品" />
            ) : (
              <Row gutter={[24, 24]}>
                {products.map(product => (
                  <Col key={product.id} xs={24} md={8}>
                    <Card
                      style={{ height: '100%' }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Shield size={20} style={{ color: '#3b82f6' }} />
                          <span>{product.name}</span>
                        </div>
                      }
                    >
                      <div style={{ marginBottom: 16 }}>
                        <Tag color="blue">{product.type}</Tag>
                        <Tag>有效期 {product.validityDays} 天</Tag>
                      </div>

                      <p style={{ color: '#6b7280', marginBottom: 16 }}>{product.description}</p>

                      <div style={{ marginBottom: 16 }}>
                        <span style={{ fontSize: 12, color: '#6b7280' }}>保额</span>
                        <div style={{ fontSize: 24, fontWeight: 700, color: '#3b82f6' }}>
                          {formatMoney(product.coverage)}
                        </div>
                      </div>

                      <div style={{ marginBottom: 16 }}>
                        {product.features.map((feature, index) => (
                          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ color: '#22c55e' }}>✓</span>
                            <span style={{ fontSize: 14 }}>{feature}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
                        <span style={{ fontSize: 20, fontWeight: 700, color: '#ef4444' }}>
                          {formatMoney(product.price)}
                        </span>
                        <Button type="primary" onClick={() => handleApply(product)}>
                          立即投保
                        </Button>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            )
          ) : (
            <Table
              dataSource={myInsurances}
              columns={myInsuranceColumns}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: <Empty description="暂无保险记录" /> }}
            />
          )}
        </Card>

        <Modal
          title="投保申请"
          open={applyModalVisible}
          onCancel={() => setApplyModalVisible(false)}
          onOk={handleSubmitApply}
          confirmLoading={applying}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="petId"
              label="选择宠物"
              rules={[{ required: true, message: '请选择宠物' }]}
            >
              <Select placeholder="请选择要投保的宠物">
                <Select.Option value={1}>小白</Select.Option>
                <Select.Option value={2}>小黑</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="ownerName"
              label="投保人姓名"
              rules={[{ required: true, message: '请输入投保人姓名' }]}
            >
              <Input placeholder="请输入投保人姓名" />
            </Form.Item>
            <Form.Item
              name="ownerPhone"
              label="联系电话"
              rules={[{ required: true, message: '请输入联系电话' }]}
            >
              <Input placeholder="请输入联系电话" />
            </Form.Item>
            <Form.Item
              name="ownerIdCard"
              label="身份证号"
              rules={[{ required: true, message: '请输入身份证号' }]}
            >
              <Input placeholder="请输入身份证号" />
            </Form.Item>
            <Form.Item name="remark" label="备注">
              <TextArea placeholder="请输入备注信息" rows={3} />
            </Form.Item>
          </Form>
          {selectedProduct && (
            <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4, marginTop: 16 }}>
              <p style={{ margin: 0, fontWeight: 600 }}>{selectedProduct.name}</p>
              <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 12 }}>
                保额：{formatMoney(selectedProduct.coverage)} | 价格：{formatMoney(selectedProduct.price)}
              </p>
            </div>
          )}
        </Modal>
      </div>
    </div>
  )
}

export default Insurance
