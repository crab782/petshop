import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { message, Card, Row, Col, Tag, Button, Input, Select, Pagination, Skeleton, Empty } from 'antd'
import { Search, Clock, Eye, Gavel, Loader2 } from 'lucide-react'
import { getAuctionList } from '../../api/user'

const { Search: SearchInput } = Input

interface AuctionItem {
  id: number
  title: string
  image: string
  startPrice: number
  currentPrice: number
  bidCount: number
  watcherCount: number
  status: string
  endTime: string
}

interface FilterParams {
  keyword: string
  status: string
  category: string
  sortBy: string
  page: number
  pageSize: number
}

const AuctionList: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<AuctionItem[]>([])
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<FilterParams>({
    keyword: '',
    status: '',
    category: '',
    sortBy: 'endTime',
    page: 1,
    pageSize: 12
  })

  const statusOptions = [
    { label: '全部', value: '' },
    { label: '进行中', value: 'active' },
    { label: '待开始', value: 'pending' },
    { label: '已结束', value: 'ended' }
  ]

  const sortOptions = [
    { label: '即将结束', value: 'endTime' },
    { label: '最新发布', value: 'createdAt' },
    { label: '价格从低到高', value: 'priceAsc' },
    { label: '价格从高到低', value: 'priceDesc' },
    { label: '出价次数', value: 'bidCount' }
  ]

  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待开始', color: 'default' },
    active: { text: '进行中', color: 'green' },
    ended: { text: '已结束', color: 'red' },
    cancelled: { text: '已取消', color: 'default' }
  }

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatTime = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diff = date.getTime() - now.getTime()

    if (diff <= 0) return '已结束'

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}天${hours}小时`
    if (hours > 0) return `${hours}小时${minutes}分钟`
    return `${minutes}分钟`
  }

  useEffect(() => {
    loadAuctions()
  }, [filters.page, filters.pageSize])

  const loadAuctions = async () => {
    setLoading(true)
    try {
      const res = await getAuctionList(filters)
      setItems(res.data.records || res.data.list || [])
      setTotal(res.data.total || 0)
    } catch {
      message.error('加载拍卖列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, page: 1 }))
    loadAuctions()
  }

  const handleFilterChange = (key: keyof FilterParams, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setFilters(prev => ({ ...prev, page, pageSize }))
  }

  const handleViewDetail = (id: number) => {
    navigate(`/user/auction/${id}`)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>竞拍专区</h2>
          <Button type="primary" onClick={() => navigate('/user/auction/create')}>
            发布拍卖
          </Button>
        </div>

        <Card style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12} lg={8}>
              <SearchInput
                placeholder="搜索拍卖商品..."
                value={filters.keyword}
                onChange={e => handleFilterChange('keyword', e.target.value)}
                onSearch={handleSearch}
                enterButton
              />
            </Col>
            <Col xs={12} md={6} lg={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.status}
                onChange={val => handleFilterChange('status', val)}
                options={statusOptions}
                placeholder="状态"
              />
            </Col>
            <Col xs={12} md={6} lg={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.sortBy}
                onChange={val => handleFilterChange('sortBy', val)}
                options={sortOptions}
                placeholder="排序"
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
        ) : items.length === 0 ? (
          <Card>
            <Empty description="暂无拍卖商品" />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {items.map(item => {
              const statusInfo = statusMap[item.status] || { text: item.status, color: 'default' }
              return (
                <Col key={item.id} xs={12} sm={8} lg={6}>
                  <Card
                    hoverable
                    cover={
                      <div style={{ position: 'relative' }}>
                        {item.image ? (
                          <img
                            alt={item.title}
                            src={item.image}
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
                            🏷️
                          </div>
                        )}
                        <Tag
                          color={statusInfo.color}
                          style={{ position: 'absolute', top: 8, left: 8 }}
                        >
                          {statusInfo.text}
                        </Tag>
                      </div>
                    }
                    onClick={() => handleViewDetail(item.id)}
                  >
                    <div style={{ padding: '8px 0' }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </h3>

                      <div style={{ marginBottom: 8 }}>
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>当前价</span>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#16a34a' }}>
                          {formatMoney(item.currentPrice)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                        <span>起拍价：{formatMoney(item.startPrice)}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Gavel size={14} />
                          {item.bidCount}次出价
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Eye size={14} />
                          {item.watcherCount}人关注
                        </span>
                      </div>

                      {item.status === 'active' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#d97706' }}>
                          <Clock size={14} />
                          <span>剩余：{formatTime(item.endTime)}</span>
                        </div>
                      )}

                      {item.status === 'active' && (
                        <Button
                          type="primary"
                          size="small"
                          block
                          style={{ marginTop: 12 }}
                          onClick={e => {
                            e.stopPropagation()
                            handleViewDetail(item.id)
                          }}
                        >
                          立即出价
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

export default AuctionList
