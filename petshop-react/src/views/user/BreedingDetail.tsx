import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { message, Card, Button, Tag, Row, Col, Image, Divider, Skeleton, Empty, Avatar, Rate, List } from 'antd'
import { ArrowLeft, MapPin, Calendar, Heart, Phone, Mail, User, Star, Loader2 } from 'lucide-react'
import { getBreedingDetail } from '../../api/user'

interface BreedingReview {
  id: number
  userId: number
  userName: string
  userAvatar: string
  rating: number
  content: string
  createdAt: string
}

interface BreedingPet {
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
  pedigree: string
  price: number
  status: string
  createdAt: string
  owner: {
    id: number
    name: string
    avatar: string
    phone: string
    email: string
    address: string
    rating: number
    breedingCount: number
  }
  reviews: BreedingReview[]
  reviewCount: number
}

const BreedingDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [pet, setPet] = useState<BreedingPet | null>(null)

  const statusMap: Record<string, { text: string; color: string }> = {
    available: { text: '可配种', color: 'green' },
    pending: { text: '审核中', color: 'orange' },
    matched: { text: '已配种', color: 'blue' },
    unavailable: { text: '不可配种', color: 'red' }
  }

  const genderMap: Record<string, string> = {
    male: '公',
    female: '母',
    unknown: '未知'
  }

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

  useEffect(() => {
    if (id) {
      loadPetDetail()
    }
  }, [id])

  const loadPetDetail = async () => {
    setLoading(true)
    try {
      const data = await getBreedingDetail(parseInt(id!))
      setPet(data)
    } catch {
      message.error('加载配种详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    navigate(`/user/breeding/apply?id=${id}`)
  }

  const handleContact = () => {
    message.info('联系功能待实现')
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
          <Empty description="配种信息不存在" />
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
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>配种详情</h2>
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

            <Card style={{ marginTop: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>宠物介绍</h3>
              <p style={{ color: '#6b7280', lineHeight: 1.6 }}>{pet.description || '暂无介绍'}</p>

              <Divider />

              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>健康状态</h3>
              <p style={{ color: '#6b7280', lineHeight: 1.6, marginBottom: 16 }}>{pet.healthStatus || '暂无健康描述'}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Tag color={pet.vaccinated ? 'green' : 'default'}>
                  {pet.vaccinated ? '已接种疫苗' : '未接种疫苗'}
                </Tag>
                <Tag color={!pet.neutered ? 'green' : 'default'}>
                  {!pet.neutered ? '未绝育' : '已绝育'}
                </Tag>
              </div>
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
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>血统信息</h4>
                <p style={{ color: '#6b7280', margin: 0 }}>{pet.pedigree || '暂无血统信息'}</p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 8 }}>配种费用</h4>
                <span style={{ fontSize: 24, fontWeight: 700, color: '#16a34a' }}>
                  {formatMoney(pet.price)}
                </span>
              </div>

              <Divider />

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Calendar size={16} style={{ color: '#6b7280' }} />
                  <span style={{ color: '#6b7280' }}>发布时间：{formatDate(pet.createdAt)}</span>
                </div>
              </div>

              {pet.status === 'available' && (
                <div style={{ display: 'flex', gap: 12 }}>
                  <Button
                    type="primary"
                    size="large"
                    style={{ flex: 1 }}
                    onClick={handleApply}
                  >
                    申请配种
                  </Button>
                  <Button
                    size="large"
                    onClick={handleContact}
                  >
                    联系主人
                  </Button>
                </div>
              )}
            </Card>

            <Card style={{ marginTop: 16 }}>
              <h4 style={{ fontWeight: 600, marginBottom: 16 }}>主人信息</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <Avatar src={pet.owner.avatar} size={48}>
                  {pet.owner.name.charAt(0)}
                </Avatar>
                <div>
                  <p style={{ fontWeight: 500, margin: 0 }}>{pet.owner.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Star size={14} style={{ color: '#fbbf24' }} />
                    <span style={{ fontSize: 12, color: '#6b7280' }}>{pet.owner.rating} 分</span>
                    <span style={{ fontSize: 12, color: '#9ca3af', marginLeft: 8 }}>
                      已完成 {pet.owner.breedingCount} 次配种
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} style={{ color: '#6b7280' }} />
                  <span style={{ color: '#6b7280' }}>{pet.owner.phone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={16} style={{ color: '#6b7280' }} />
                  <span style={{ color: '#6b7280' }}>{pet.owner.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} style={{ color: '#6b7280' }} />
                  <span style={{ color: '#6b7280' }}>{pet.owner.address}</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        <Card style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>用户评价 ({pet.reviewCount})</h3>
          {pet.reviews && pet.reviews.length > 0 ? (
            <List
              dataSource={pet.reviews}
              renderItem={review => (
                <List.Item>
                  <div style={{ display: 'flex', gap: 12, width: '100%' }}>
                    <Avatar src={review.userAvatar} size={40}>
                      {review.userName.charAt(0)}
                    </Avatar>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontWeight: 500 }}>{review.userName}</span>
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>{formatDate(review.createdAt)}</span>
                      </div>
                      <Rate disabled value={review.rating} style={{ fontSize: 12, marginBottom: 8 }} />
                      <p style={{ color: '#6b7280', margin: 0 }}>{review.content}</p>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无评价" />
          )}
        </Card>
      </div>
    </div>
  )
}

export default BreedingDetail
