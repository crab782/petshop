import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Row, Col, Tag, Button, Input, Select, Pagination, Skeleton, Empty, Avatar, Rate } from 'antd'
import { Search, MapPin, Heart, Star, Loader2 } from 'lucide-react'
import { getBreedingList } from '../../api/user'

const { Search: SearchInput } = Input

interface BreedingPet {
  id: number
  name: string
  type: string
  breed: string
  age: string
  gender: string
  avatar: string
  price: number
  status: string
  ownerName: string
  ownerAvatar: string
  ownerRating: number
  city: string
  createdAt: string
}

interface FilterParams {
  keyword: string
  type: string
  breed: string
  gender: string
  city: string
  page: number
  pageSize: number
}

const BreedingList: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [pets, setPets] = useState<BreedingPet[]>([])
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<FilterParams>({
    keyword: '',
    type: '',
    breed: '',
    gender: '',
    city: '',
    page: 1,
    pageSize: 12
  })

  const petTypes = [
    { label: '全部', value: '' },
    { label: '猫', value: 'cat' },
    { label: '狗', value: 'dog' },
    { label: '其他', value: 'other' }
  ]

  const genderOptions = [
    { label: '全部', value: '' },
    { label: '公', value: 'male' },
    { label: '母', value: 'female' }
  ]

  const statusMap: Record<string, { text: string; color: string }> = {
    available: { text: '可配种', color: 'green' },
    pending: { text: '审核中', color: 'orange' },
    matched: { text: '已配种', color: 'blue' },
    unavailable: { text: '不可配种', color: 'red' }
  }

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  useEffect(() => {
    loadPets()
  }, [filters.page, filters.pageSize])

  const loadPets = async () => {
    setLoading(true)
    try {
      const res = await getBreedingList(filters)
      setPets(res.data.records || res.data.list || [])
      setTotal(res.data.total || 0)
    } catch {
      message.error('加载配种列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, page: 1 }))
    loadPets()
  }

  const handleFilterChange = (key: keyof FilterParams, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setFilters(prev => ({ ...prev, page, pageSize }))
  }

  const handleViewDetail = (id: number) => {
    navigate(`/user/breeding/${id}`)
  }

  const handleApply = (id: number) => {
    navigate(`/user/breeding/apply?id=${id}`)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>宠物配种</h2>
          <Button type="primary" onClick={() => navigate('/user/breeding/publish')}>
            发布配种
          </Button>
        </div>

        <Card style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12} lg={8}>
              <SearchInput
                placeholder="搜索宠物名称、品种..."
                value={filters.keyword}
                onChange={e => handleFilterChange('keyword', e.target.value)}
                onSearch={handleSearch}
                enterButton
              />
            </Col>
            <Col xs={12} md={6} lg={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.type}
                onChange={val => handleFilterChange('type', val)}
                options={petTypes}
                placeholder="宠物类型"
              />
            </Col>
            <Col xs={12} md={6} lg={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.gender}
                onChange={val => handleFilterChange('gender', val)}
                options={genderOptions}
                placeholder="性别"
              />
            </Col>
            <Col xs={12} md={6} lg={4}>
              <Input
                placeholder="城市"
                value={filters.city}
                onChange={e => handleFilterChange('city', e.target.value)}
              />
            </Col>
          </Row>
        </Card>

        {loading ? (
          <Row gutter={[16, 16]}>
            {Array.from({ length: 8 }).map((_, index) => (
              <Col key={index} xs={12} sm={8} lg={6}>
                <Card>
                  <Skeleton.Image style={{ width: '100%', height: 200 }} />
                  <Skeleton active style={{ marginTop: 16 }} />
                </Card>
              </Col>
            ))}
          </Row>
        ) : pets.length === 0 ? (
          <Card>
            <Empty description="暂无配种信息" />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {pets.map(pet => {
              const statusInfo = statusMap[pet.status] || { text: pet.status, color: 'default' }
              return (
                <Col key={pet.id} xs={12} sm={8} lg={6}>
                  <Card
                    hoverable
                    cover={
                      <div style={{ position: 'relative' }}>
                        {pet.avatar ? (
                          <img
                            alt={pet.name}
                            src={pet.avatar}
                            style={{ width: '100%', height: 200, objectFit: 'cover' }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '100%',
                              height: 200,
                              background: '#f3f4f6',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 64
                            }}
                          >
                            {pet.type === 'cat' ? '🐱' : pet.type === 'dog' ? '🐶' : '🐾'}
                          </div>
                        )}
                        <Tag
                          color={statusInfo.color}
                          style={{ position: 'absolute', top: 8, left: 8 }}
                        >
                          {statusInfo.text}
                        </Tag>
                        <Button
                          type="text"
                          icon={<Heart size={20} />}
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            background: 'rgba(255,255,255,0.8)',
                            borderRadius: '50%'
                          }}
                        />
                      </div>
                    }
                    onClick={() => handleViewDetail(pet.id)}
                  >
                    <div style={{ padding: '8px 0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>{pet.name}</h3>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                        <Tag color="blue">{pet.breed}</Tag>
                        <Tag>{pet.age}</Tag>
                        <Tag color="purple">{pet.gender === 'male' ? '公' : pet.gender === 'female' ? '母' : '未知'}</Tag>
                      </div>
                      <div style={{ marginBottom: 8 }}>
                        <span style={{ fontSize: 18, fontWeight: 700, color: '#16a34a' }}>
                          {formatMoney(pet.price)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <Avatar src={pet.ownerAvatar} size={24}>
                          {pet.ownerName.charAt(0)}
                        </Avatar>
                        <span style={{ fontSize: 12, color: '#6b7280' }}>{pet.ownerName}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Star size={12} style={{ color: '#fbbf24' }} />
                          <span style={{ fontSize: 12, color: '#6b7280' }}>{pet.ownerRating}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#6b7280', fontSize: 12 }}>
                        <MapPin size={14} />
                        <span>{pet.city}</span>
                      </div>
                      {pet.status === 'available' && (
                        <Button
                          type="primary"
                          size="small"
                          block
                          style={{ marginTop: 12 }}
                          onClick={e => {
                            e.stopPropagation()
                            handleApply(pet.id)
                          }}
                        >
                          申请配种
                        </Button>
                      )}
                    </div>
                  </Card>
                </Col>
              )
            })}
          </Row>
        )}

        {total > filters.pageSize && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <Pagination
              current={filters.page}
              pageSize={filters.pageSize}
              total={total}
              onChange={handlePageChange}
              showSizeChanger
              showTotal={total => `共 ${total} 条`}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default BreedingList
