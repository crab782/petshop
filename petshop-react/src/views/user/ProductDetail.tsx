import { useState, useEffect , useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Image,
  Descriptions,
  Button,
  Space,
  InputNumber,
  Tabs,
  Rate,
  Avatar,
  Tag,
  message,
  Skeleton
} from 'antd'
import {
  ShoppingCartOutlined,
  ThunderboltOutlined,
  StarOutlined,
  ShopOutlined,
  HeartOutlined,
  HeartFilled,
  LeftOutlined
} from '@ant-design/icons'
import {
  getProductById,
  getProductReviews,
  getMerchantInfoById,
  getMerchantProductsById,
  addToCart,
  addProductFavorite,
  removeProductFavorite,
  checkProductFavorite,
  type Product,
  type MerchantInfo,
  type Review
} from '../../api/user'

const { TabPane } = Tabs

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const productId = Number(id)
  const hasValidId = Number.isFinite(productId) && productId > 0
  const [product, setProduct] = useState<Product | null>(null)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  const loadProductDetailRef = useRef<(productId: number) => Promise<void>>(async () => {})

  useEffect(() => {
    if (hasValidId) {
      void loadProductDetailRef.current(productId)
    } else {
      setProduct(null)
      setLoading(false)
    }
  }, [hasValidId, productId])

  const loadProductDetail = async (productId: number) => {
    try {
      setLoading(true)
      const [productRes, reviewsRes, favoriteRes] = await Promise.all([
        getProductById(productId),
        getProductReviews(productId),
        checkProductFavorite(productId).catch(() => null)
      ])

      if ((productRes as any).code === 200 && (productRes as any).data) {
        setProduct((productRes as any).data)
        loadMerchant((productRes as any).data.merchantId)
        loadRelatedProducts((productRes as any).data.merchantId)
      }

      if ((reviewsRes as any).code === 200) {
        setReviews((reviewsRes as any).data || [])
      }

      if (favoriteRes && favoriteRes.code === 200) {
        setIsFavorited(favoriteRes.data.isFavorited)
      }
    } catch (error) {
      console.error('Failed to load product detail:', error)
      message.error('加载商品详情失败')
    } finally {
      setLoading(false)
    }
  }
  loadProductDetailRef.current = loadProductDetail

  const loadMerchant = async (merchantId: number) => {
    try {
      const response = await getMerchantInfoById(merchantId)
      if ((response as any).code === 200 && (response as any).data) {
        setMerchant((response as any).data)
      }
    } catch (error) {
      console.error('Failed to load merchant:', error)
    }
  }

  const loadRelatedProducts = async (merchantId: number) => {
    try {
      const response = await getMerchantProductsById(merchantId)
      if ((response as any).code === 200 && (response as any).data) {
        setRelatedProducts((response as any).data.slice(0, 4))
      }
    } catch (error) {
      console.error('Failed to load related products:', error)
    }
  }

  const handleAddToCart = async () => {
    if (!product) return
    try {
      const response = await addToCart({
        productId: product.id,
        quantity
      })
      if (response.code === 200) {
        message.success('已添加到购物车')
      }
    } catch (error) {
      console.error('Failed to add to cart:', error)
      message.error('添加失败')
    }
  }

  const handleBuyNow = async () => {
    if (!product) return
    navigate('/user/checkout', {
      state: {
        buyNow: true,
        product: {
          productId: product.id,
          quantity,
          price: product.price
        }
      }
    })
  }

  const handleFavorite = async () => {
    if (!product) return
    setFavoriteLoading(true)
    try {
      if (isFavorited) {
        const response = await removeProductFavorite(product.id)
        if (response.code === 200) {
          setIsFavorited(false)
          message.success('已取消收藏')
        }
      } else {
        const response = await addProductFavorite(product.id)
        if (response.code === 200) {
          setIsFavorited(true)
          message.success('已添加到收藏')
        }
      }
    } catch (error) {
      console.error('Failed to favorite:', error)
      message.error('操作失败')
    } finally {
      setFavoriteLoading(false)
    }
  }

  if (loading) {
    return <Skeleton active paragraph={{ rows: 16 }} />
  }

  if (!product) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <h2>商品不存在</h2>
          <Button type="primary" onClick={() => navigate('/user/services')}>
            返回首页
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <Button
        icon={<LeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        返回
      </Button>

      <Row gutter={[24, 24]}>
        <Col span={12}>
          <Card>
            <Image
              src={product.image || 'https://via.placeholder.com/500x500'}
              width="100%"
              height={500}
              style={{ objectFit: 'cover' }}
              fallback="https://via.placeholder.com/500x500"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>
              {product.name}
            </h1>

            <div style={{ marginBottom: 16 }}>
              <Space>
                <Tag color="blue">
                  {product.type === 'live_pet' ? '活体宠物' : '宠物用品'}
                </Tag>
                {product.petBreed && <Tag>{product.petBreed}</Tag>}
                {product.petGender && (
                  <Tag color={product.petGender === 'male' ? 'blue' : 'pink'}>
                    {product.petGender === 'male' ? '公' : '母'}
                  </Tag>
                )}
              </Space>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 600, color: '#ff4d4f' }}>
                ¥{product.price}
              </div>
              {product.stock > 0 ? (
                <div style={{ color: '#52c41a', marginTop: 4 }}>
                  库存：{product.stock}
                </div>
              ) : (
                <div style={{ color: '#ff4d4f', marginTop: 4 }}>
                  缺货
                </div>
              )}
            </div>

            {product.sales && (
              <div style={{ marginBottom: 16, color: '#999' }}>
                销量：{product.sales}
              </div>
            )}

            {product.rating && (
              <div style={{ marginBottom: 16 }}>
                <Rate disabled defaultValue={product.rating / 20} />
                <span style={{ marginLeft: 8, color: '#999' }}>
                  {product.rating}分
                </span>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>购买数量</div>
              <Space>
                <InputNumber
                  min={1}
                  max={product.stock || 999}
                  value={quantity}
                  onChange={(val) => setQuantity(val || 1)}
                />
                {product.purchaseLimit && (
                  <span style={{ color: '#999', fontSize: 12 }}>
                    限购 {product.purchaseLimit} 件
                  </span>
                )}
              </Space>
            </div>

            <div style={{ marginBottom: 16 }}>
              <Space>
                <Button
                  type="primary"
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                >
                  加入购物车
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<ThunderboltOutlined />}
                  onClick={handleBuyNow}
                  disabled={product.stock === 0}
                >
                  立即购买
                </Button>
                <Button
                  size="large"
                  icon={isFavorited ? <HeartFilled /> : <HeartOutlined />}
                  onClick={handleFavorite}
                  loading={favoriteLoading}
                />
              </Space>
            </div>

            {merchant && (
              <Card
                size="small"
                title={<><ShopOutlined /> 店铺信息</>}
                hoverable
                onClick={() => navigate(`/user/merchant/${merchant.id}`)}
              >
                <Space>
                  <Avatar src={merchant.logo} size={40} icon={<ShopOutlined />} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{merchant.name}</div>
                    <div style={{ fontSize: 12, color: '#999' }}>
                      评分：{merchant.rating || '暂无'} | 
                      服务：{merchant.serviceCount || 0} | 
                      商品：{merchant.productCount || 0}
                    </div>
                  </div>
                </Space>
              </Card>
            )}
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 24 }} title="商品详情">
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
          {product.description || '暂无商品描述'}
        </div>
      </Card>

      {product.type === 'live_pet' && (
        <Card style={{ marginTop: 16 }} title="宠物信息">
          <Descriptions column={2}>
            {product.petBreed && (
              <Descriptions.Item label="品种">{product.petBreed}</Descriptions.Item>
            )}
            {product.petGender && (
              <Descriptions.Item label="性别">
                {product.petGender === 'male' ? '公' : '母'}
              </Descriptions.Item>
            )}
            {product.birthDate && (
              <Descriptions.Item label="出生日期">{product.birthDate}</Descriptions.Item>
            )}
            {product.weight && (
              <Descriptions.Item label="体重">{product.weight}kg</Descriptions.Item>
            )}
            {product.vaccinationRecords && (
              <Descriptions.Item label="疫苗接种">
                <Tag color="green">已接种</Tag>
              </Descriptions.Item>
            )}
            {product.quarantineCertificate && (
              <Descriptions.Item label="检疫证明">
                <Tag color="green">有</Tag>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

      <Card style={{ marginTop: 16 }} title="商品评价">
        {reviews.length > 0 ? (
          <div>
            {reviews.slice(0, 5).map((review, index) => (
              <div key={index} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                <Space>
                  <Avatar>{review.userName?.[0] || 'U'}</Avatar>
                  <div>
                    <div>{review.userName}</div>
                    <Rate disabled defaultValue={review.rating / 20} />
                  </div>
                </Space>
                <div style={{ marginTop: 8, color: '#666' }}>{review.comment}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0', color: '#999' }}>
            暂无评价
          </div>
        )}
      </Card>

      {relatedProducts.length > 0 && (
        <Card style={{ marginTop: 16 }} title="店铺其他商品">
          <Row gutter={16}>
            {relatedProducts.map((p) => (
              <Col span={6} key={p.id}>
                <Card
                  hoverable
                  cover={
                    <Image
                      src={p.image || 'https://via.placeholder.com/200x200'}
                      height={200}
                      style={{ objectFit: 'cover' }}
                      fallback="https://via.placeholder.com/200x200"
                    />
                  }
                  onClick={() => navigate(`/user/products/${p.id}`)}
                >
                  <Card.Meta
                    title={
                      <div style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </div>
                    }
                    description={
                      <div style={{ color: '#ff4d4f', fontWeight: 600, marginTop: 8 }}>
                        ¥{p.price}
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  )
}

export default ProductDetail
