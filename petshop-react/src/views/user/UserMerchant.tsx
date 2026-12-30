import { useState, useEffect, useMemo , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Input, Select, Button, Avatar, Badge, Space, message, Spin, Pagination, Rate } from 'antd'
import { Search, Star, MapPin, Phone, Wrench } from 'lucide-react'
import { getMerchantList, addFavorite, removeFavorite } from '../../api/user'

interface MerchantListItem {
  id: number
  name: string
  logo?: string
  address?: string
  phone?: string
  rating?: number
  serviceCount: number
  isFavorited?: boolean
}

const UserMerchant: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [merchantList, setMerchantList] = useState<MerchantListItem[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)

  const [keyword, setKeyword] = useState('')
  const [rating, setRating] = useState<string>('')
  const [sortBy, setSortBy] = useState<string>('default')

  const ratingOptions = [
    { label: '全部评分', value: '' },
    { label: '4.5 分以上', value: '4.5' },
    { label: '4 分以上', value: '4' },
    { label: '3.5 分以上', value: '3.5' },
    { label: '3 分以上', value: '3' }
  ]

  const sortOptions = [
    { label: '默认排序', value: 'default' },
    { label: '评分从高到低', value: 'rating_desc' },
    { label: '评分从低到高', value: 'rating_asc' },
    { label: '服务数量从多到少', value: 'service_desc' }
  ]

  useEffect(() => {
    fetchMerchantListRef.current()
  }, [currentPage, pageSize, keyword, rating, sortBy])

  const fetchMerchantList = async () => {
    setLoading(true)
    try {
      const response = await getMerchantList({
        name: keyword || undefined,
        minRating: rating ? Number(rating) : undefined,
        page: currentPage,
        pageSize
      })
      const data = response.data
      if (data && Array.isArray((data as any).records || (data as any).list || data)) {
        const merchants = (data as any).records || (data as any).list || data
        setMerchantList(merchants)
        setTotal((data as any).total || merchants.length)
      }
    } catch {
      message.error('获取商家列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchMerchantListRef = useRef(fetchMerchantList)
  fetchMerchantListRef.current = fetchMerchantList

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const handleReset = () => {
    setKeyword('')
    setRating('')
    setSortBy('default')
    setCurrentPage(1)
  }

  const handleViewDetail = (merchantId: number) => {
    navigate(`/user/shop/${merchantId}`)
  }

  const handleToggleFavorite = async (e: React.MouseEvent, merchant: MerchantListItem) => {
    e.stopPropagation()
    try {
      if (merchant.isFavorited) {
        await removeFavorite(merchant.id)
        merchant.isFavorited = false
        message.success('已取消收藏')
      } else {
        await addFavorite(merchant.id)
        merchant.isFavorited = true
        message.success('收藏成功')
      }
      setMerchantList([...merchantList])
    } catch {
      message.error('操作失败')
    }
  }

  const getDefaultLogo = (name: string) => {
    const emojis: Record<string, string> = {
      '美容': '💇',
      '宠物': '🐾',
      '医院': '🏥',
      '商店': '🏪',
      '训练': '🎓',
      '寄养': '🏠'
    }
    for (const key of Object.keys(emojis)) {
      if (name.includes(key)) {
        return emojis[key]
      }
    }
    return '🏪'
  }

  const sortedList = useMemo(() => {
    const list = [...merchantList]
    if (sortBy === 'rating_desc') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortBy === 'rating_asc') {
      list.sort((a, b) => (a.rating || 0) - (b.rating || 0))
    } else if (sortBy === 'service_desc') {
      list.sort((a, b) => b.serviceCount - a.serviceCount)
    }
    return list
  }, [merchantList, sortBy])

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 24 }}>商家列表</h1>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>商家名称</label>
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="请输入商家名称"
              style={{ width: 200 }}
              onPressEnter={handleSearch}
              prefix={<Search size={16} style={{ color: '#999' }} />}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>评分筛选</label>
            <Select
              value={rating || undefined}
              onChange={setRating}
              style={{ width: 140 }}
              allowClear
            >
              {ratingOptions.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>排序方式</label>
            <Select
              value={sortBy}
              onChange={setSortBy}
              style={{ width: 160 }}
            >
              {sortOptions.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <Button type="primary" onClick={handleSearch}>搜索</Button>
            <Button onClick={handleReset}>重置</Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : sortedList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>暂无商家数据</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {sortedList.map(merchant => (
              <Card
                key={merchant.id}
                hoverable
                onClick={() => handleViewDetail(merchant.id)}
                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              >
                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                    <Avatar
                      size={64}
                      src={merchant.logo}
                      style={{ background: '#f0f0f0', fontSize: 24 }}
                    >
                      {!merchant.logo && getDefaultLogo(merchant.name)}
                    </Avatar>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {merchant.name}
                      </h3>
                      {merchant.rating && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Rate disabled defaultValue={merchant.rating} style={{ fontSize: 12 }} />
                          <span style={{ fontSize: 12, color: '#999' }}>{merchant.rating}</span>
                        </div>
                      )}
                    </div>
                    <Button
                      type={merchant.isFavorited ? 'primary' : 'default'}
                      size="small"
                      icon={<Star size={14} fill={merchant.isFavorited ? '#faad14' : 'none'} />}
                      onClick={(e) => handleToggleFavorite(e, merchant)}
                      style={{ position: 'absolute', top: 0, right: 0 }}
                    />
                  </div>

                  <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 6, marginBottom: 12 }}>
                    {merchant.address && (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, fontSize: 13, color: '#666' }}>
                        <MapPin size={14} style={{ marginTop: 2 }} />
                        <span>{merchant.address}</span>
                      </div>
                    )}
                    {merchant.phone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#666', marginBottom: 8 }}>
                        <Phone size={14} />
                        <span>{merchant.phone}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#666' }}>
                      <Wrench size={14} />
                      <span>服务数量：{merchant.serviceCount} 项</span>
                    </div>
                  </div>

                  <Button type="primary" block onClick={(e) => {
                    e.stopPropagation()
                    handleViewDetail(merchant.id)
                  }}>
                    查看详情
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {total > pageSize && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={total}
                onChange={(page, pageSize) => {
                  setCurrentPage(page)
                  setPageSize(pageSize)
                }}
                showTotal={(total) => `共 ${total} 条`}
                showSizeChanger
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default UserMerchant
