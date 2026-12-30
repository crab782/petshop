import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Heart,
  MapPin,
  Phone,
  Star,
  Clock,
  ShoppingCart,
  CalendarPlus,
  Store,
  Loader2,
  Inbox,
} from 'lucide-react'
import {
  getMerchantInfoById,
  getMerchantServicesById,
  getMerchantProductsById,
  getMerchantReviewsById,
  addFavorite,
  removeFavorite,
  addToCart,
  type MerchantInfo,
  type Service,
  type Product,
  type MerchantReview,
} from '@/api/user'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { formatCurrency } from '@/utils/format'

export default function UserShopPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const merchantId = Number(id)

  const [loading, setLoading] = useState(false)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [reviews, setReviews] = useState<MerchantReview[]>([])
  const [favorited, setFavorited] = useState(false)
  const [cartProductId, setCartProductId] = useState<number | null>(null)

  useEffect(() => {
    const load = async () => {
      if (!merchantId || Number.isNaN(merchantId)) {
        toast.error('无效的商家编号')
        return
      }
      setLoading(true)
      try {
        const [merchantRes, serviceRes, productRes, reviewRes] = await Promise.allSettled([
          getMerchantInfoById(merchantId),
          getMerchantServicesById(merchantId),
          getMerchantProductsById(merchantId),
          getMerchantReviewsById(merchantId),
        ])
        if (merchantRes.status === 'fulfilled') {
          setMerchant(merchantRes.value || null)
          setFavorited(!!merchantRes.value?.isFavorited)
        } else {
          toast.error('商家信息加载失败')
        }
        if (serviceRes.status === 'fulfilled') setServices(Array.isArray(serviceRes.value) ? serviceRes.value : [])
        if (productRes.status === 'fulfilled') setProducts(Array.isArray(productRes.value) ? productRes.value : [])
        if (reviewRes.status === 'fulfilled') setReviews(Array.isArray(reviewRes.value) ? reviewRes.value : [])
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [merchantId])

  const toggleFavorite = async () => {
    try {
      if (favorited) {
        await removeFavorite(merchantId)
        setFavorited(false)
        toast.success('已取消收藏')
      } else {
        await addFavorite(merchantId)
        setFavorited(true)
        toast.success('已收藏商家')
      }
    } catch {
      toast.error('收藏操作失败')
    }
  }

  const handleAddToCart = async (product: Product) => {
    setCartProductId(product.id)
    try {
      await addToCart({ productId: product.id, quantity: 1 })
      toast.success('已加入购物车')
    } catch {
      toast.error('加入购物车失败')
    } finally {
      setCartProductId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!merchant) {
    return (
      <div className="max-w-[900px] mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Store className="w-12 h-12 mb-3 opacity-40" />
            <div>商家不存在或已下线</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/services/list')}>
              浏览服务
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[1050px] mx-auto space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回
      </Button>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
              {merchant.logo ? (
                <img src={merchant.logo} alt={merchant.name} className="w-full h-full object-cover" />
              ) : (
                <Store className="w-9 h-9 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl font-bold text-gray-800 m-0">{merchant.name}</h1>
                <Button variant="outline" size="sm" onClick={toggleFavorite}>
                  <Heart className={`w-4 h-4 mr-1 ${favorited ? 'fill-red-500 text-red-500' : ''}`} />
                  {favorited ? '已收藏' : '收藏商家'}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600">
                {typeof merchant.rating === 'number' && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {merchant.rating}
                  </span>
                )}
                {merchant.reviewCount != null && <span>{merchant.reviewCount} 条评价</span>}
                {merchant.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {merchant.phone}
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {merchant.address || '暂无地址'}
              </div>
              {merchant.description && <p className="text-sm text-gray-600 mt-2">{merchant.description}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="services">
        <TabsList>
          <TabsTrigger value="services">服务（{services.length}）</TabsTrigger>
          <TabsTrigger value="products">商品（{products.length}）</TabsTrigger>
          <TabsTrigger value="reviews">评价（{reviews.length}）</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="mt-4">
          {services.length === 0 ? (
            <EmptyBlock text="该商家暂未上架服务" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <Card key={service.id}>
                  <CardContent className="p-4 flex gap-4">
                    <div className="w-24 h-24 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                      {service.image ? (
                        <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-4xl">🐾</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-800 truncate">{service.name}</div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[32px]">
                        {service.description || '暂无描述'}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-red-500 font-bold">{formatCurrency(Number(service.price) || 0)}</span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {service.duration || 60} 分钟
                        </span>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/user/services/detail/${service.id}`)}
                        >
                          详情
                        </Button>
                        <Button size="sm" onClick={() => navigate(`/user/appointments/book?serviceId=${service.id}`)}>
                          <CalendarPlus className="w-3.5 h-3.5 mr-1" />预约
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="products" className="mt-4">
          {products.length === 0 ? (
            <EmptyBlock text="该商家暂未上架商品" />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => (
                <Card key={product.id}>
                  <CardContent className="p-3">
                    <div
                      className="h-36 bg-gray-100 rounded overflow-hidden cursor-pointer"
                      onClick={() => navigate(`/user/product/detail/${product.id}`)}
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl">🦴</div>
                      )}
                    </div>
                    <div
                      className="text-sm font-medium text-gray-800 mt-2 truncate cursor-pointer"
                      onClick={() => navigate(`/user/product/detail/${product.id}`)}
                    >
                      {product.name}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-red-500 font-bold">{formatCurrency(Number(product.price) || 0)}</span>
                      <span className="text-xs text-gray-400">库存 {product.stock ?? 0}</span>
                    </div>
                    <Button
                      size="sm"
                      className="w-full mt-2"
                      disabled={cartProductId === product.id || (product.stock ?? 0) <= 0}
                      onClick={() => void handleAddToCart(product)}
                    >
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                      {cartProductId === product.id ? '加入中...' : (product.stock ?? 0) <= 0 ? '已售罄' : '加入购物车'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reviews" className="mt-4">
          <Card>
            <CardHeader className="border-b">
              <span className="font-bold text-gray-800">用户评价</span>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center text-sm text-muted-foreground py-8">暂无评价</div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="border-b last:border-b-0 pb-4 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800">{review.userName || '匿名用户'}</span>
                      <span className="flex items-center text-amber-500 text-sm">
                        <Star className="w-4 h-4 fill-amber-400 mr-1" />
                        {review.rating ?? 0}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{review.content || '暂无评价内容'}</p>
                    <div className="text-xs text-gray-400 mt-1">{review.createTime || ''}</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EmptyBlock({ text }: { text: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center py-12 text-muted-foreground">
        <Inbox className="w-10 h-10 mb-2 opacity-40" />
        <span className="text-sm">{text}</span>
      </CardContent>
    </Card>
  )
}
