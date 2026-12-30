import { useState, useEffect , useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Button, Tabs, Avatar, Rate, message, Spin, Empty, Image, Badge } from 'antd'
import { Star, Phone, MapPin, Package, Wrench, MessageSquare, ShoppingCart, Clock } from 'lucide-react'
import {
  getMerchantInfoById,
  getMerchantServicesById,
  getMerchantProductsById,
  getMerchantReviewsById,
  addFavorite,
  removeFavorite,
  addToCart
} from '../../api/user'
import type { Service, Product, MerchantInfo, MerchantReview } from '../../api/user'

const UserShop: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const shopId = Number(id)
  const hasValidId = Number.isFinite(shopId) && shopId > 0
  
  const [loading, setLoading] = useState(false)
  const [merchantInfo, setMerchantInfo] = useState<MerchantInfo | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [reviews, setReviews] = useState<MerchantReview[]>([])
  const [isFavorited, setIsFavorited] = useState(false)
  const [activeTab, setActiveTab] = useState<'services' | 'products' | 'reviews'>('services')

  const fetchShopInfoRef = useRef<any>(undefined)
  useEffect(() => {
    if (hasValidId) {
      fetchShopInfoRef.current()
    } else {
      setMerchantInfo(null)
      setLoading(false)
    }
  }, [id, hasValidId])

  const fetchShopInfo = async () => {
    if (!hasValidId) return

    setLoading(true)
    try {
      const [infoRes, servicesRes, productsRes, reviewsRes] = await Promise.all([
        getMerchantInfoById(shopId),
        getMerchantServicesById(shopId),
        getMerchantProductsById(shopId),
        getMerchantReviewsById(shopId)
      ])

      setMerchantInfo((infoRes as any).data || null)
      setServices((servicesRes as any).data || [])
      setProducts((productsRes as any).data || [])
      setReviews((reviewsRes as any).data || [])
      
      // Check if favorited
      const favoritesRes = await fetch('/api/user/favorites')
      const favorites = await favoritesRes.json()
      const isFav = (favorites.data || []).some((f: any) => f.merchantId === shopId)
      setIsFavorited(isFav)
    } catch {
      message.error('获取店铺信息失败')
    } finally {
      setLoading(false)
    }
  }
  fetchShopInfoRef.current = fetchShopInfo

  const handleToggleFavorite = async () => {
    try {
      if (isFavorited) {
        await removeFavorite(shopId)
        setIsFavorited(false)
        message.success('已取消收藏')
      } else {
        await addFavorite(shopId)
        setIsFavorited(true)
        message.success('收藏成功')
      }
    } catch {
      message.error('操作失败')
    }
  }

  const handleContact = () => {
    if (merchantInfo?.phone) {
      message.success(`商家电话：${merchantInfo.phone}`)
    }
  }

  const handleBookService = (service: Service) => {
    navigate(`/user/appointments/book?serviceId=${service.id}&merchantId=${merchantInfo?.id}`)
  }

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart({ productId: product.id, quantity: 1 })
      message.success('已加入购物车')
    } catch {
      message.error('加入购物车失败')
    }
  }

  const handleBuyNow = (product: Product) => {
    navigate(`/user/product/detail/${product.id}`)
  }

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!merchantInfo) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60 }}>
        <Empty description="店铺不存在" />
        <Button type="primary" onClick={() => navigate('/user/merchants')} style={{ marginTop: 16 }}>
          返回商家列表
        </Button>
      </div>
    )
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : merchantInfo.rating?.toFixed(1) || '0'

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <Avatar
            src={merchantInfo.logo}
            size={100}
            style={{ fontSize: 40 }}
          >
            {merchantInfo.name?.charAt(0)}
          </Avatar>

          <div style={{ flex: 1, minWidth: 300 }}>
            <h1 style={{ fontSize: 24, fontWeight: 'bold', margin: '0 0 12px' }}>{merchantInfo.name}</h1>
            
            <div style={{ display: 'flex', gap: 16, marginBottom: 12, color: '#666' }}>
              {merchantInfo.address && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={16} />
                  {merchantInfo.address}
                </span>
              )}
              {merchantInfo.phone && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Phone size={16} />
                  {merchantInfo.phone}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Rate disabled defaultValue={Number(avgRating)} />
              <span style={{ fontWeight: 600 }}>{avgRating} 分</span>
              <span style={{ color: '#999' }}>({reviews.length} 条评价)</span>
            </div>

            {merchantInfo.description && (
              <p style={{ margin: 0, color: '#666', lineHeight: 1.6 }}>{merchantInfo.description}</p>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button
              type={isFavorited ? 'primary' : 'default'}
              icon={<Star size={16} fill={isFavorited ? '#faad14' : 'none'} />}
              onClick={handleToggleFavorite}
            >
              {isFavorited ? '已收藏' : '收藏店铺'}
            </Button>
            <Button icon={<Phone size={16} />} onClick={handleContact}>
              联系商家
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as any)}
          items={[
            {
              key: 'services',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Wrench size={16} />
                  服务列表
                </span>
              ),
              children: services.length === 0 ? (
                <Empty description="暂无服务" style={{ padding: 40 }} />
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
                  {services.map(service => (
                    <Card
                      key={service.id}
                      hoverable
                      onClick={() => handleBookService(service)}
                      style={{ cursor: 'pointer' }}
                      cover={
                        <div style={{ height: 120, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                          <Wrench size={48} />
                        </div>
                      }
                    >
                      <Card.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 16 }}>{service.name}</span>
                            <span style={{ color: '#f5222d', fontWeight: 'bold' }}>{formatPrice(service.price)}</span>
                          </div>
                        }
                        description={
                          <div>
                            <p style={{ fontSize: 13, color: '#999', margin: '8px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {service.description || '暂无描述'}
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: 12, color: '#999', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Clock size={12} />
                                {service.duration || 60}分钟
                              </span>
                              <Button type="primary" size="small">立即预约</Button>
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  ))}
                </div>
              )
            },
            {
              key: 'products',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Package size={16} />
                  商品列表
                </span>
              ),
              children: products.length === 0 ? (
                <Empty description="暂无商品" style={{ padding: 40 }} />
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 20 }}>
                  {products.map(product => (
                    <Card
                      key={product.id}
                      hoverable
                      cover={
                        <Image
                          src={product.image || 'https://via.placeholder.com/200x200'}
                          alt={product.name}
                          style={{ height: 140, objectFit: 'cover' }}
                        />
                      }
                    >
                      <Card.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 16 }}>{product.name}</span>
                            <span style={{ color: '#f5222d', fontWeight: 'bold' }}>{formatPrice(product.price)}</span>
                          </div>
                        }
                        description={
                          <div>
                            <p style={{ fontSize: 13, color: '#999', margin: '8px 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {product.description || '暂无描述'}
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                              <span style={{ fontSize: 12, color: '#999' }}>库存：{product.stock}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <Button
                                size="small"
                                block
                                onClick={() => handleAddToCart(product)}
                              >
                                加入购物车
                              </Button>
                              <Button
                                type="primary"
                                size="small"
                                block
                                onClick={() => handleBuyNow(product)}
                              >
                                立即购买
                              </Button>
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  ))}
                </div>
              )
            },
            {
              key: 'reviews',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MessageSquare size={16} />
                  用户评价 ({reviews.length})
                </span>
              ),
              children: (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, background: '#f5f5f5', borderRadius: 8, marginBottom: 24 }}>
                    <div style={{ fontSize: 48, fontWeight: 'bold', color: '#faad14' }}>{avgRating}</div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                        <Rate disabled defaultValue={Number(avgRating)} />
                      </div>
                      <div style={{ color: '#999' }}>{reviews.length} 条评价</div>
                    </div>
                  </div>

                  {reviews.length === 0 ? (
                    <Empty description="暂无评价" style={{ padding: 40 }} />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {reviews.map(review => (
                        <Card key={review.id}>
                          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                            <Avatar size={40}>
                              {review.userName?.charAt(0)}
                            </Avatar>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, marginBottom: 4 }}>{review.userName}</div>
                              <Rate disabled defaultValue={review.rating} style={{ fontSize: 12 }} />
                            </div>
                            <div style={{ color: '#999', fontSize: 13 }}>
                              {new Date(review.createTime).toLocaleDateString('zh-CN')}
                            </div>
                          </div>
                          <p style={{ margin: 0, color: '#666', lineHeight: 1.6 }}>{review.content}</p>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )
            }
          ]}
        />
      </Card>
    </div>
  )
}

export default UserShop
