import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Calendar,
  Package,
  Star,
  MapPin,
  Clock,
  ChevronRight,
  Store,
  ShoppingBag,
  Loader2,
  Inbox,
} from 'lucide-react'
import {
  getHomeStats,
  getRecentActivities,
  getRecommendedServices,
  getMerchantList,
  getProducts,
  type HomeStats,
  type Activity,
  type Service,
  type MerchantListItem,
  type Product,
} from '@/api/user'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/format'

const activityColor = (activity: Activity) => {
  if (activity.statusColor) return activity.statusColor
  return 'bg-blue-100 text-blue-700'
}

export default function UserHomePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<HomeStats | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [merchants, setMerchants] = useState<MerchantListItem[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const loadData = async () => {
    setLoading(true)
    const [statsRes, activityRes, serviceRes, merchantRes, productRes] = await Promise.allSettled([
      getHomeStats(),
      getRecentActivities(5),
      getRecommendedServices(4),
      getMerchantList({ page: 0, pageSize: 8 }),
      getProducts({ page: 0, pageSize: 4 }),
    ])
    if (statsRes.status === 'fulfilled') setStats(statsRes.value || null)
    if (activityRes.status === 'fulfilled') setActivities(Array.isArray(activityRes.value) ? activityRes.value : [])
    if (serviceRes.status === 'fulfilled') setServices(Array.isArray(serviceRes.value) ? serviceRes.value : [])
    if (merchantRes.status === 'fulfilled') setMerchants(merchantRes.value?.data || [])
    if (productRes.status === 'fulfilled') setProducts(Array.isArray(productRes.value) ? productRes.value : [])
    if ([statsRes, activityRes, serviceRes].some((r) => r.status === 'rejected')) {
      toast.error('部分首页数据加载失败')
    }
    setLoading(false)
  }

  useEffect(() => {
    void loadData()
  }, [])

  const statCards = [
    {
      title: '我的宠物',
      value: stats?.petCount ?? 0,
      icon: Package,
      color: 'bg-blue-100 text-blue-600',
      onClick: () => navigate('/user/pets'),
    },
    {
      title: '待处理预约',
      value: stats?.pendingAppointments ?? 0,
      icon: Calendar,
      color: 'bg-amber-100 text-amber-600',
      onClick: () => navigate('/user/appointments'),
    },
    {
      title: '服务评价',
      value: stats?.reviewCount ?? 0,
      icon: Star,
      color: 'bg-green-100 text-green-600',
      onClick: () => navigate('/user/reviews'),
    },
    {
      title: '我的订单',
      value: '查看',
      icon: ShoppingBag,
      color: 'bg-rose-100 text-rose-600',
      onClick: () => navigate('/user/orders'),
    },
  ]

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 m-0">用户首页</h1>
          <p className="text-sm text-gray-500 mt-1">发现周边商家、宠物服务与精选商品</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate('/user/services/list')}>
            <Store className="w-4 h-4 mr-1" />服务列表
          </Button>
          <Button onClick={() => navigate('/user/cart')}>
            <ShoppingBag className="w-4 h-4 mr-1" />购物车
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="cursor-pointer hover:shadow-md transition-shadow" onClick={card.onClick}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-bold text-gray-800">{card.value}</div>
                  <div className="text-xs text-gray-500">{card.title}</div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      <Card>
        <CardHeader className="border-b flex flex-row items-center justify-between">
          <span className="font-bold text-gray-800">推荐服务</span>
          <Button variant="link" size="sm" onClick={() => navigate('/user/services/list')}>
            查看全部 <ChevronRight className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-4">
          {services.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-muted-foreground">
              <Inbox className="w-10 h-10 mb-2 opacity-40" />
              <span className="text-sm">暂无推荐服务</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/user/services/detail/${service.id}`)}
                >
                  <div className="font-medium text-gray-800 truncate">{service.name}</div>
                  <div className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[32px]">
                    {service.description || '暂无描述'}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-red-500 font-bold">formatCurrency(Number(service.price) || 0)</span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {service.duration || 60} 分钟
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="border-b flex flex-row items-center justify-between">
            <span className="font-bold text-gray-800">推荐商家</span>
            <Button variant="link" size="sm" onClick={() => navigate('/user/services/list')}>
              浏览服务 <ChevronRight className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {merchants.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">暂无商家</div>
            ) : (
              merchants.slice(0, 6).map((merchant) => (
                <div
                  key={merchant.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer"
                  onClick={() => navigate(`/user/shop/${merchant.id}`)}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                    {merchant.name?.charAt(0) || '商'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{merchant.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" />
                      {merchant.address || '暂无地址'}
                    </div>
                  </div>
                  {typeof merchant.rating === 'number' && (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="w-3 h-3" /> {merchant.rating}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b flex flex-row items-center justify-between">
            <span className="font-bold text-gray-800">最近动态</span>
            <Button variant="link" size="sm" onClick={() => navigate('/user/notifications')}>
              消息通知 <ChevronRight className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {activities.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">暂无动态</div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 border-b last:border-b-0 pb-3 last:pb-0">
                  <Badge className={activityColor(activity)}>{activity.status}</Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800">{activity.title}</div>
                    <div className="text-xs text-gray-400 mt-1">{activity.time}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b flex flex-row items-center justify-between">
          <span className="font-bold text-gray-800">精选商品</span>
          <Button variant="link" size="sm" onClick={() => navigate('/user/services/list')}>
            更多商品 <ChevronRight className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-4">
          {products.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-muted-foreground">
              <Inbox className="w-10 h-10 mb-2 opacity-40" />
              <span className="text-sm">暂无商品</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/user/product/detail/${product.id}`)}
                >
                  <div className="h-32 bg-gray-100 overflow-hidden">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🐾</div>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-medium text-gray-800 truncate">{product.name}</div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-red-500 font-bold">formatCurrency(Number(product.price) || 0)</span>
                      <span className="text-xs text-gray-400">库存 {product.stock ?? 0}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
