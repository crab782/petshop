import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { message, Card, Button, Tag, Row, Col, Image, Divider, Skeleton, Empty } from 'antd'
import { ArrowLeft, MapPin, Calendar, Heart, Phone, Mail, User, Loader2 } from 'lucide-react'
import { getAdoptionDetail } from '../../api/user'

interface AdoptionPet {
  id: number
  name: string
  type: string
  breed: string
  age: string
  gender: string
  weight: number
  color: string
  avatar: string
  images: string[]
  description: string
  healthStatus: string
  vaccinated: boolean
  neutered: boolean
  status: string
  createdAt: string
  shelter: {
    id: number
    name: string
    phone: string
    email: string
    address: string
    description: string
  }
}

const AdoptionDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [pet, setPet] = useState<AdoptionPet | null>(null)

  const statusMap: Record<string, { text: string; color: string }> = {
    available: { text: '待领养', color: 'green' },
    pending: { text: '审核中', color: 'orange' },
    adopted: { text: '已领养', color: 'blue' },
    unavailable: { text: '不可领养', color: 'red' }
  }

  const genderMap: Record<string, string> = {
    male: '公',
    female: '母',
    unknown: '未知'
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN')
  }

  useEffect(() => {
    if (id) {
      loadPetDetail()
    }
  }, [id])

  const loadPetDetail = async () => {
    setLoading(true)
    try {
      const data = await getAdoptionDetail(parseInt(id!))
      setPet(data)
    } catch {
      message.error('加载宠物详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    navigate(`/user/adoption/apply?petId=${id}`)
  }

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

  if (!pet) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Empty description="宠物不存在" />
        </div>
      </div>
    )
  }

  const statusInfo = statusMap[pet.status] || { text: pet.status, color: 'default' }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>宠物详情</h2>
        </div>

        <Row gutter={24}>
          <Col xs={24} lg={14}>
            <Card>
              {pet.images && pet.images.length > 0 ? (
                <Image.PreviewGroup>
                  <div style={{ marginBottom: 16 }}>
                    <Image
                      src={pet.images[0]}
                      alt={pet.name}
                      style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 8 }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {pet.images.slice(1).map((img, index) => (
                      <Image
                        key={index}
                        src={img}
                        alt={`${pet.name}-${index + 1}`}
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                      />
                    ))}
                  </div>
                </Image.PreviewGroup>
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: 400,
                    background: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 8,
                    fontSize: 64
                  }}
                >
                  {pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}
                </div>
              )}
            </Card>
          </Col>

          <Col xs={24} lg={10}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 24, fontWeight: 600, margin: 0, marginBottom: 8 }}>{pet.name}</h3>
                  <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
                </div>
                <Button
                  type="text"
                  icon={<Heart size={24} />}
                  style={{ color: '#ef4444' }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                <Tag color="blue">{pet.breed}</Tag>
                <Tag>{pet.age}</Tag>
                <Tag color="purple">{genderMap[pet.gender] || pet.gender}</Tag>
                <Tag>{pet.weight}kg</Tag>
                <Tag color="cyan">{pet.color}</Tag>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>健康状态</h4>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Tag color={pet.vaccinated ? 'green' : 'default'}>
                    {pet.vaccinated ? '已接种疫苗' : '未接种疫苗'}
                  </Tag>
                  <Tag color={pet.neutered ? 'green' : 'default'}>
                    {pet.neutered ? '已绝育' : '未绝育'}
                  </Tag>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>健康描述</h4>
                <p style={{ color: '#6b7280', margin: 0 }}>{pet.healthStatus || '暂无健康描述'}</p>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>宠物介绍</h4>
                <p style={{ color: '#6b7280', margin: 0, lineHeight: 1.6 }}>{pet.description || '暂无介绍'}</p>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Calendar size={16} style={{ color: '#6b7280' }} />
                  <span style={{ color: '#6b7280' }}>发布时间：{formatDate(pet.createdAt)}</span>
                </div>
              </div>

              {pet.status === 'available' && (
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleApply}
                >
                  申请领养
                </Button>
              )}
            </Card>
          </Col>
        </Row>

        <Card style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>救助站信息</h3>
          <Row gutter={[24, 16]}>
            <Col xs={24} md={12}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <User size={20} style={{ color: '#22c55e', marginTop: 2 }} />
                <div>
                  <p style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>救助站名称</p>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.shelter.name}</p>
                </div>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Phone size={20} style={{ color: '#22c55e', marginTop: 2 }} />
                <div>
                  <p style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>联系电话</p>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.shelter.phone}</p>
                </div>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Mail size={20} style={{ color: '#22c55e', marginTop: 2 }} />
                <div>
                  <p style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>电子邮箱</p>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.shelter.email}</p>
                </div>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <MapPin size={20} style={{ color: '#22c55e', marginTop: 2 }} />
                <div>
                  <p style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>地址</p>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.shelter.address}</p>
                </div>
              </div>
            </Col>
            <Col span={24}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 20 }} />
                <div>
                  <p style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>简介</p>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.shelter.description}</p>
                </div>
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  )
}

export default AdoptionDetail
