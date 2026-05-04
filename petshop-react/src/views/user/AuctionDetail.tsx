import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { message, Card, Button, Tag, Row, Col, Image, Divider, Skeleton, Empty, InputNumber, Timeline, Avatar, List } from 'antd'
import { ArrowLeft, Clock, User, Gavel, TrendingUp, Loader2 } from 'lucide-react'
import { getAuctionDetail, placeBid } from '../../api/user'

interface AuctionBid {
  id: number
  userId: number
  userName: string
  userAvatar: string
  amount: number
  createdAt: string
}

interface AuctionItem {
  id: number
  title: string
  description: string
  images: string[]
  startPrice: number
  currentPrice: number
  reservePrice: number
  bidIncrement: number
  status: string
  startTime: string
  endTime: string
  seller: {
    id: number
    name: string
    avatar: string
    rating: number
  }
  bids: AuctionBid[]
  bidCount: number
  watcherCount: number
  isWatching: boolean
}

const AuctionDetail: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(true)
  const [bidding, setBidding] = useState(false)
  const [item, setItem] = useState<AuctionItem | null>(null)
  const [bidAmount, setBidAmount] = useState<number>(0)
  const [countdown, setCountdown] = useState('')

  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: '待开始', color: 'default' },
    active: { text: '进行中', color: 'green' },
    ended: { text: '已结束', color: 'red' },
    cancelled: { text: '已取消', color: 'default' }
  }

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY'
    }).format(amount)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  useEffect(() => {
    if (id) {
      loadAuctionDetail()
    }
  }, [id])

  useEffect(() => {
    if (item && item.status === 'active') {
      const timer = setInterval(() => {
        const now = new Date().getTime()
        const end = new Date(item.endTime).getTime()
        const diff = end - now

        if (diff <= 0) {
          setCountdown('已结束')
          clearInterval(timer)
        } else {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24))
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
          const seconds = Math.floor((diff % (1000 * 60)) / 1000)
          setCountdown(`${days}天 ${hours}时 ${minutes}分 ${seconds}秒`)
        }
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [item])

  const loadAuctionDetail = async () => {
    setLoading(true)
    try {
      const data = await getAuctionDetail(parseInt(id!))
      setItem(data)
      setBidAmount(data.currentPrice + data.bidIncrement)
    } catch {
      message.error('加载拍卖详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleBid = async () => {
    if (!item) return

    if (bidAmount <= item.currentPrice) {
      message.warning('出价必须高于当前价格')
      return
    }

    setBidding(true)
    try {
      await placeBid({
        auctionId: item.id,
        amount: bidAmount
      })
      message.success('出价成功！')
      loadAuctionDetail()
    } catch {
      message.error('出价失败')
    } finally {
      setBidding(false)
    }
  }

  const handleWatch = () => {
    message.info('关注功能待实现')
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

  if (!item) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 32 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Empty description="拍卖不存在" />
        </div>
      </div>
    )
  }

  const statusInfo = statusMap[item.status] || { text: item.status, color: 'default' }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={20} />}
            onClick={() => navigate(-1)}
          />
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>拍卖详情</h2>
        </div>

        <Row gutter={24}>
          <Col xs={24} lg={14}>
            <Card>
              {item.images && item.images.length > 0 ? (
                <Image.PreviewGroup>
                  <div style={{ marginBottom: 16 }}>
                    <Image
                      src={item.images[0]}
                      alt={item.title}
                      style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 8 }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {item.images.slice(1).map((img, index) => (
                      <Image
                        key={index}
                        src={img}
                        alt={`${item.title}-${index + 1}`}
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
                  🏷️
                </div>
              )}

              <Divider />

              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>商品描述</h3>
                <p style={{ color: '#6b7280', lineHeight: 1.6 }}>{item.description || '暂无描述'}</p>
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={10}>
            <Card>
              <div style={{ marginBottom: 16 }}>
                <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
              </div>

              <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 16 }}>{item.title}</h3>

              <div style={{ background: '#f0fdf4', padding: 16, borderRadius: 8, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>当前价格</span>
                  <span style={{ fontSize: 28, fontWeight: 700, color: '#16a34a' }}>
                    {formatMoney(item.currentPrice)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6b7280', fontSize: 12 }}>起拍价</span>
                  <span style={{ color: '#9ca3af', textDecoration: 'line-through' }}>
                    {formatMoney(item.startPrice)}
                  </span>
                </div>
              </div>

              {item.status === 'active' && (
                <div style={{ background: '#fef3c7', padding: 16, borderRadius: 8, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Clock size={20} style={{ color: '#d97706' }} />
                    <span style={{ color: '#92400e', fontWeight: 500 }}>剩余时间：{countdown}</span>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>加价幅度</span>
                  <span style={{ fontWeight: 500 }}>{formatMoney(item.bidIncrement)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: '#6b7280' }}>出价次数</span>
                  <span style={{ fontWeight: 500 }}>{item.bidCount} 次</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>关注人数</span>
                  <span style={{ fontWeight: 500 }}>{item.watcherCount} 人</span>
                </div>
              </div>

              <Divider />

              {item.status === 'active' && (
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontWeight: 600, marginBottom: 12 }}>出价</h4>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <InputNumber
                      style={{ flex: 1 }}
                      value={bidAmount}
                      onChange={val => setBidAmount(val || 0)}
                      min={item.currentPrice + item.bidIncrement}
                      step={item.bidIncrement}
                      formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={value => value!.replace(/\¥\s?|(,*)/g, '') as any}
                    />
                    <Button
                      type="primary"
                      loading={bidding}
                      onClick={handleBid}
                      icon={<Gavel size={16} />}
                    >
                      出价
                    </Button>
                  </div>
                  <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 8 }}>
                    最低出价：{formatMoney(item.currentPrice + item.bidIncrement)}
                  </p>
                </div>
              )}

              <Button
                block
                type={item.isWatching ? 'default' : 'primary'}
                ghost={!item.isWatching}
                onClick={handleWatch}
              >
                {item.isWatching ? '已关注' : '关注拍卖'}
              </Button>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <h4 style={{ fontWeight: 600, marginBottom: 16 }}>卖家信息</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar src={item.seller.avatar} size={48}>
                  {item.seller.name.charAt(0)}
                </Avatar>
                <div>
                  <p style={{ fontWeight: 500, margin: 0 }}>{item.seller.name}</p>
                  <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
                    信用评分：{item.seller.rating} 分
                  </p>
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        <Card style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>出价记录</h3>
          {item.bids && item.bids.length > 0 ? (
            <List
              dataSource={item.bids}
              renderItem={(bid, index) => (
                <List.Item>
                  <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 12 }}>
                    <div style={{ width: 32, textAlign: 'center', fontWeight: 600, color: '#6b7280' }}>
                      {index + 1}
                    </div>
                    <Avatar src={bid.userAvatar} size={32}>
                      {bid.userName.charAt(0)}
                    </Avatar>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 500 }}>{bid.userName}</span>
                      {index === 0 && (
                        <Tag color="green" style={{ marginLeft: 8 }}>领先</Tag>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, color: '#16a34a' }}>{formatMoney(bid.amount)}</div>
                      <div style={{ fontSize: 12, color: '#9ca3af' }}>{formatDate(bid.createdAt)}</div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="暂无出价记录" />
          )}
        </Card>
      </div>
    </div>
  )
}

export default AuctionDetail
