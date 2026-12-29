import { useState, useEffect, useMemo , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Input, Select, Badge, message, Pagination, Empty, Spin } from 'antd'
import { Search, Flame } from 'lucide-react'

interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  originalPrice: number
  transferPrice: number
  image: string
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
}

const UrgentTransferList: React.FC = () => {
  const navigate = useNavigate()
  const [transferList, setTransferList] = useState<UrgentTransfer[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [total, setTotal] = useState(0)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all')
  const [priceMin, setPriceMin] = useState<number>(0)
  const [priceMax, setPriceMax] = useState<number>(10000)
  const [sortBy, setSortBy] = useState<string>('default')
  const [showFilterPanel, setShowFilterPanel] = useState(false)

  const typeOptions = [
    { label: '全部类型', value: 'all' },
    { label: '🐱 猫', value: 'cat' },
    { label: '🐶 狗', value: 'dog' },
    { label: '🛍️ 用品', value: 'supplies' },
    { label: '📦 其他', value: 'other' }
  ]

  const urgencyOptions = [
    { label: '全部紧急度', value: 'all' },
    { label: '🔥 非常紧急', value: 'very_urgent' },
    { label: '⚠️ 紧急', value: 'urgent' },
    { label: '📝 普通', value: 'normal' }
  ]

  const sortOptions = [
    { label: '默认排序', value: 'default' },
    { label: '价格从低到高', value: 'price_asc' },
    { label: '价格从高到低', value: 'price_desc' },
    { label: '紧急优先', value: 'urgency' },
    { label: '最新发布', value: 'latest' }
  ]

  const filteredAndSortedList = useMemo(() => {
    let list = [...transferList]

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      list = list.filter(item =>
        item.title.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.userName.toLowerCase().includes(keyword) ||
        (item.breed && item.breed.toLowerCase().includes(keyword))
      )
    }

    if (typeFilter !== 'all') {
      list = list.filter(item => item.type === typeFilter)
    }

    if (urgencyFilter !== 'all') {
      list = list.filter(item => item.urgency === urgencyFilter)
    }

    list = list.filter(item => {
      return item.transferPrice >= priceMin && item.transferPrice <= priceMax
    })

    switch (sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.transferPrice - b.transferPrice)
        break
      case 'price_desc':
        list.sort((a, b) => b.transferPrice - a.transferPrice)
        break
      case 'urgency':
        const urgencyOrder: Record<string, number> = { very_urgent: 3, urgent: 2, normal: 1 }
        list.sort((a, b) => urgencyOrder[b.urgency] - urgencyOrder[a.urgency])
        break
      case 'latest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      default:
        break
    }

    return list
  }, [transferList, searchKeyword, typeFilter, urgencyFilter, priceMin, priceMax, sortBy])

  useEffect(() => {
    setTotal(filteredAndSortedList.length)
  }, [filteredAndSortedList])

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredAndSortedList.slice(start, end)
  }, [filteredAndSortedList, currentPage, pageSize])

  useEffect(() => {
    fetchTransfersRef.current()
  }, [])

  const fetchTransfers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/urgent-transfers')
      const data = await response.json()
      setTransferList(data.data || data || [])
    } catch {
      message.error('获取转让列表失败')
      setTransferList([])
    } finally {
      setLoading(false)
    }
  }
  const fetchTransfersRef = useRef(fetchTransfers)
  fetchTransfersRef.current = fetchTransfers

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setTypeFilter('all')
    setUrgencyFilter('all')
    setPriceMin(0)
    setPriceMax(10000)
    setSortBy('default')
    setCurrentPage(1)
  }

  const handleViewDetail = (id: number) => {
    navigate(`/user/urgent-transfer/${id}`)
  }

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      cat: '🐱',
      dog: '🐶',
      supplies: '🛍️',
      other: '📦'
    }
    return icons[type] || '🐾'
  }

  const getUrgencyLabel = (urgency: string) => {
    const labels: Record<string, string> = {
      very_urgent: '🔥 非常紧急',
      urgent: '⚠️ 紧急',
      normal: '📝 普通'
    }
    return labels[urgency] || urgency
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      available: '可转让',
      sold: '已转让',
      reserved: '已预留'
    }
    return labels[status] || status
  }

  const getDiscountRate = (item: UrgentTransfer) => {
    if (!item.originalPrice || !item.transferPrice) return 0
    const discount = ((item.originalPrice - item.transferPrice) / item.originalPrice) * 100
    return Math.round(discount)
  }

  const getUrgencyColor = (urgency: string) => {
    const colors: Record<string, string> = {
      very_urgent: 'red',
      urgent: 'orange',
      normal: 'default'
    }
    return colors[urgency] || 'default'
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      available: 'green',
      sold: 'default',
      reserved: 'orange'
    }
    return colors[status] || 'default'
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Flame size={28} style={{ color: '#ef4444' }} />
          紧急转让
        </h1>
        <Button
          type={showFilterPanel ? 'primary' : 'default'}
          icon={<Search size={16} />}
          onClick={() => setShowFilterPanel(!showFilterPanel)}
        >
          {showFilterPanel ? '收起筛选' : '高级筛选'}
        </Button>
      </div>

      {showFilterPanel && (
        <Card style={{ marginBottom: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>关键词</label>
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索转让标题、描述"
                onPressEnter={handleSearch}
                addonAfter={<Search size={16} onClick={handleSearch} style={{ cursor: 'pointer' }} />}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>类型</label>
              <Select
                value={typeFilter}
                onChange={setTypeFilter}
                style={{ width: '100%' }}
              >
                {typeOptions.map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                ))}
              </Select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>紧急度</label>
              <Select
                value={urgencyFilter}
                onChange={setUrgencyFilter}
                style={{ width: '100%' }}
              >
                {urgencyOptions.map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                ))}
              </Select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>价格区间</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Input
                  type="number"
                  value={priceMin}
                  onChange={(e) => setPriceMin(Number(e.target.value))}
                  min={0}
                  placeholder="最低价"
                />
                <span>-</span>
                <Input
                  type="number"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  min={0}
                  placeholder="最高价"
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#666' }}>排序</label>
              <Select
                value={sortBy}
                onChange={setSortBy}
                style={{ width: '100%' }}
              >
                {sortOptions.map(opt => (
                  <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
                ))}
              </Select>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button onClick={resetFilters}>重置筛选</Button>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 14, color: '#666' }}>
          共找到 <strong style={{ color: '#1890ff' }}>{total}</strong> 个转让信息
        </span>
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

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : paginatedList.length === 0 ? (
        <Empty description="暂无转让信息" />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {paginatedList.map(item => (
              <Card
                key={item.id}
                hoverable
                onClick={() => handleViewDetail(item.id)}
                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                cover={
                  <div style={{ position: 'relative', height: 200, overflow: 'hidden' }}>
                    <img
                      src={item.image || 'https://placeholder.com/300x300'}
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{ position: 'absolute', top: 8, left: 8, fontSize: 24, background: 'rgba(255,255,255,0.9)', padding: '2px 8px', borderRadius: 4 }}>
                      {getTypeIcon(item.type)}
                    </div>
                    <Badge
                      color={getUrgencyColor(item.urgency)}
                      text={getUrgencyLabel(item.urgency)}
                      style={{ position: 'absolute', top: 8, right: 8 }}
                    />
                    {item.urgency === 'very_urgent' && (
                      <Badge
                        color="red"
                        text={<span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Flame size={12} /> 急售</span>}
                        style={{ position: 'absolute', top: 40, right: 8 }}
                      />
                    )}
                  </div>
                }
              >
                <Card.Meta
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 16, fontWeight: 600 }}>{item.title}</span>
                      <Badge color={getStatusColor(item.status)} text={getStatusLabel(item.status)} />
                    </div>
                  }
                  description={
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 13, color: '#999', marginBottom: 8 }}>发布者：{item.userName}</div>
                      {item.breed && (
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>品种：{item.breed}</div>
                      )}
                      {item.age && (
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>年龄：{item.age}岁</div>
                      )}
                      <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>位置：{item.location}</div>
                      <p style={{ fontSize: 13, color: '#666', margin: '8px 0', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {item.reason}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                        <div>
                          <span style={{ fontSize: 12, color: '#999', textDecoration: 'line-through' }}>原价：¥{item.originalPrice}</span>
                          {getDiscountRate(item) > 0 && (
                            <Badge color="red" text={`省${getDiscountRate(item)}%`} style={{ marginLeft: 8 }} />
                          )}
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 'bold', color: '#f5222d' }}>¥{item.transferPrice}</div>
                      </div>
                      <Button
                        type="primary"
                        block
                        disabled={item.status !== 'available'}
                        style={{ marginTop: 12 }}
                      >
                        {item.status === 'available' ? '立即联系' : '查看详情'}
                      </Button>
                    </div>
                  }
                />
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
                showSizeChanger
                showTotal={(total) => `共 ${total} 条`}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default UrgentTransferList
