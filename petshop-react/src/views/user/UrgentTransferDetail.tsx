import { useState, useEffect , useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Button, Badge, Descriptions, Tabs, message, Spin, Alert, Tag, Avatar } from 'antd'
import { ArrowLeft, User, Phone, MapPin, Clock, AlertTriangle, Flame, AlertCircle } from 'lucide-react'

interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  gender?: 'male' | 'female'
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
  contactCount?: number
  detailedDescription?: string
  purchaseChannel?: string
  purchaseTime?: string
  warrantyInfo?: string
  deliveryMethod?: string
}

const UrgentTransferDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [transfer, setTransfer] = useState<UrgentTransfer | null>(null)
  const [contactDialogVisible, setContactDialogVisible] = useState(false)
  const [contactLoading, setContactLoading] = useState(false)
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    message: ''
  })

  const fetchTransferRef = useRef<any>(undefined)
  useEffect(() => {
    fetchTransferRef.current()
  }, [id])

  const fetchTransfer = async () => {
    const transferId = Number(id)
    if (!Number.isFinite(transferId) || transferId <= 0) {
      message.error('无效的转让 ID')
      setTransfer(null)
      return
    }

    setLoading(true)
    setTransfer(null)
    try {
      const response = await fetch(`/api/urgent-transfers/${transferId}`)
      const data = await response.json()
      setTransfer(data.data || data)
    } catch {
      message.error('获取转让详情失败')
    } finally {
      setLoading(false)
    }
  }
  fetchTransferRef.current = fetchTransfer

  const handleContact = () => {
    if (!transfer) return

    if (transfer.status !== 'available') {
      message.warning('该转让已结束')
      return
    }

    setContactDialogVisible(true)
  }

  const handleSubmitContact = async () => {
    if (!transfer || !contactForm.phone.trim()) {
      message.warning('请填写联系电话')
      return
    }

    setContactLoading(true)
    try {
      await fetch(`/api/urgent-transfers/${transfer.id}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      })
      message.success('联系信息已发送，卖家会尽快与您联系')
      setContactDialogVisible(false)

      if (transfer.contactPhone) {
        window.location.href = `tel:${transfer.contactPhone}`
      }
    } catch {
      message.error('发送失败')
    } finally {
      setContactLoading(false)
    }
  }

  const handleDirectCall = () => {
    if (!transfer?.contactPhone) {
      message.warning('暂无联系方式')
      return
    }
    window.location.href = `tel:${transfer.contactPhone}`
  }

  const getTypeLabel = () => {
    if (!transfer) return ''
    const labels: Record<string, string> = {
      cat: '猫',
      dog: '狗',
      supplies: '宠物用品',
      other: '其他'
    }
    return labels[transfer.type] || transfer.type
  }

  const getTypeIcon = () => {
    if (!transfer) return '🐾'
    const icons: Record<string, string> = {
      cat: '🐱',
      dog: '🐶',
      supplies: '🛍️',
      other: '📦'
    }
    return icons[transfer.type] || '🐾'
  }

  const getUrgencyLabel = () => {
    if (!transfer) return ''
    const labels: Record<string, string> = {
      very_urgent: '非常紧急',
      urgent: '紧急',
      normal: '普通'
    }
    return labels[transfer.urgency] || transfer.urgency
  }

  const getUrgencyColor = () => {
    if (!transfer) return 'default'
    const colors: Record<string, string> = {
      very_urgent: 'red',
      urgent: 'orange',
      normal: 'default'
    }
    return colors[transfer.urgency] || 'default'
  }

  const getStatusLabel = () => {
    if (!transfer) return ''
    const labels: Record<string, string> = {
      available: '可转让',
      sold: '已转让',
      reserved: '已预留'
    }
    return labels[transfer.status] || transfer.status
  }

  const getStatusColor = () => {
    if (!transfer) return 'default'
    const colors: Record<string, string> = {
      available: 'green',
      sold: 'default',
      reserved: 'orange'
    }
    return colors[transfer.status] || 'default'
  }

  const getGenderLabel = () => {
    if (!transfer?.gender) return ''
    return transfer.gender === 'male' ? '公' : '母'
  }

  const getDiscountRate = () => {
    if (!transfer || !transfer.originalPrice || !transfer.transferPrice) return 0
    const discount = ((transfer.originalPrice - transfer.transferPrice) / transfer.originalPrice) * 100
    return Math.round(discount)
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!transfer) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60 }}>
        <AlertCircle size={64} style={{ color: '#d9d9d9', marginBottom: 16 }} />
        <p style={{ color: '#999' }}>转让信息不存在</p>
        <Button type="primary" onClick={() => navigate('/user/urgent-transfers')} style={{ marginTop: 16 }}>
          返回列表
        </Button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <Button
        type="link"
        icon={<ArrowLeft size={16} />}
        onClick={() => navigate('/user/urgent-transfers')}
        style={{ marginBottom: 16 }}
      >
        紧急转让
      </Button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginBottom: 24 }}>
        <div>
          <img
            src={transfer.image || 'https://placeholder.com/400x400'}
            alt={transfer.title}
            style={{ width: '100%', height: 400, objectFit: 'cover', borderRadius: 8 }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 12 }}>{transfer.title}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge color={getUrgencyColor()} text={getUrgencyLabel()} />
              {transfer.urgency === 'very_urgent' && (
                <Badge color="red" text={<span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Flame size={12} /> 急售</span>} />
              )}
              <Badge color={getStatusColor()} text={getStatusLabel()} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 16, color: '#666', fontSize: 14 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={16} />
              发布于：{new Date(transfer.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, background: '#f5f5f5', padding: 16, borderRadius: 8 }}>
            <div>
              <div style={{ fontSize: 13, color: '#999' }}>类型</div>
              <div style={{ fontWeight: 600 }}>{getTypeLabel()}</div>
            </div>
            {transfer.breed && (
              <div>
                <div style={{ fontSize: 13, color: '#999' }}>品种</div>
                <div style={{ fontWeight: 600 }}>{transfer.breed}</div>
              </div>
            )}
            {transfer.age && (
              <div>
                <div style={{ fontSize: 13, color: '#999' }}>年龄</div>
                <div style={{ fontWeight: 600 }}>{transfer.age}岁</div>
              </div>
            )}
            {transfer.gender && (
              <div>
                <div style={{ fontSize: 13, color: '#999' }}>性别</div>
                <div style={{ fontWeight: 600 }}>{getGenderLabel()}</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: 13, color: '#999' }}>位置</div>
              <div style={{ fontWeight: 600 }}>{transfer.location}</div>
            </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #f5222d 0%, #fa8c16 100%)', padding: 20, borderRadius: 8, color: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ color: 'rgba(255,255,255,0.9)' }}>原价</span>
              <span style={{ fontSize: 18, textDecoration: 'line-through', color: 'rgba(255,255,255,0.8)' }}>¥{transfer.originalPrice}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.9)' }}>转让价</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 32, fontWeight: 'bold' }}>¥{transfer.transferPrice}</span>
                {getDiscountRate() > 0 && (
                  <Tag color="red" style={{ fontSize: 14 }}>省{getDiscountRate()}%</Tag>
                )}
              </div>
            </div>
          </div>

          <Alert
            message="转让原因"
            description={transfer.reason}
            type="warning"
            showIcon
            icon={<AlertTriangle size={20} />}
            style={{ background: '#fffbe6' }}
          />

          <div style={{ display: 'flex', gap: 12 }}>
            <Button
              type="primary"
              size="large"
              block
              disabled={transfer.status !== 'available'}
              onClick={handleContact}
            >
              {transfer.status === 'available' ? '立即联系' : '已结束'}
            </Button>
            <Button
              size="large"
              block
              onClick={handleDirectCall}
            >
              <Phone size={16} style={{ marginRight: 8 }} />
              拨打电话
            </Button>
          </div>
        </div>
      </div>

      <Card>
        <Tabs
          defaultActiveKey="detail"
          items={[
            {
              key: 'detail',
              label: '详细描述',
              children: (
                <div style={{ padding: '16px 0' }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>商品介绍</h3>
                  <p style={{ color: '#666', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                    {transfer.detailedDescription || transfer.description || '暂无详细介绍'}
                  </p>

                  {transfer.condition && (
                    <>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '24px 0 12px' }}>新旧程度</h3>
                      <p style={{ color: '#666', lineHeight: 1.8 }}>{transfer.condition}</p>
                    </>
                  )}

                  {transfer.purchaseTime && (
                    <>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '24px 0 12px' }}>购买时间</h3>
                      <p style={{ color: '#666', lineHeight: 1.8 }}>{transfer.purchaseTime}</p>
                    </>
                  )}

                  {transfer.purchaseChannel && (
                    <>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '24px 0 12px' }}>购买渠道</h3>
                      <p style={{ color: '#666', lineHeight: 1.8 }}>{transfer.purchaseChannel}</p>
                    </>
                  )}

                  {transfer.warrantyInfo && (
                    <>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '24px 0 12px' }}>保修信息</h3>
                      <p style={{ color: '#666', lineHeight: 1.8 }}>{transfer.warrantyInfo}</p>
                    </>
                  )}

                  {transfer.deliveryMethod && (
                    <>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: '24px 0 12px' }}>交付方式</h3>
                      <p style={{ color: '#666', lineHeight: 1.8 }}>{transfer.deliveryMethod}</p>
                    </>
                  )}
                </div>
              )
            },
            {
              key: 'seller',
              label: '卖家信息',
              children: (
                <div style={{ padding: '16px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                    <Avatar size={64} style={{ background: 'rgba(24,144,255,0.2)', color: '#1890ff' }}>
                      <User size={32} />
                    </Avatar>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{transfer.userName || '未知用户'}</div>
                      <div style={{ display: 'flex', gap: 16, marginTop: 8, color: '#666', fontSize: 14 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <User size={16} />
                          ID: {transfer.userId}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={16} />
                          {transfer.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                    <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>联系方式</h4>
                    {transfer.contactPhone ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, color: '#333' }}>
                        <Phone size={20} />
                        {transfer.contactPhone}
                      </div>
                    ) : (
                      <p style={{ color: '#999' }}>请通过"立即联系"按钮获取联系方式</p>
                    )}
                  </div>
                </div>
              )
            },
            {
              key: 'notice',
              label: '转让须知',
              children: (
                <div style={{ padding: '16px 0' }}>
                  <Alert
                    message="交易安全提示"
                    description="请仔细核实商品信息，建议选择线下当面交易。如遇诈骗请立即报警。"
                    type="warning"
                    showIcon
                    icon={<AlertTriangle size={20} />}
                    style={{ marginBottom: 24 }}
                  />

                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>交易建议：</h4>
                    <ul style={{ color: '#666', paddingLeft: 20, lineHeight: 2 }}>
                      <li>优先选择公共场所当面交易</li>
                      <li>仔细检查商品质量和真伪</li>
                      <li>不要轻易提前支付定金或全款</li>
                      <li>保留好聊天记录和交易凭证</li>
                      <li>如发现虚假信息请及时举报</li>
                    </ul>
                  </div>

                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>注意事项：</h4>
                    <ul style={{ color: '#666', paddingLeft: 20, lineHeight: 2 }}>
                      <li>活体宠物请确认健康状况和疫苗接种情况</li>
                      <li>贵重物品建议携带专业人士协助验货</li>
                      <li>交易前确认商品与描述是否一致</li>
                      <li>协商好运输方式和费用承担</li>
                    </ul>
                  </div>
                </div>
              )
            }
          ]}
        />
      </Card>
    </div>
  )
}

export default UrgentTransferDetail
