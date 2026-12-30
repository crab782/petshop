import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, MapPin, Phone, Star, Store, Clock, Loader2, Inbox } from 'lucide-react'
import {
  getMerchantInfoById,
  getMerchantServicesById,
  type MerchantInfo,
  type Service,
} from '@/api/user'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/format'

export default function UserMerchantPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const merchantId = Number(id)
  const [loading, setLoading] = useState(false)
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null)
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    const load = async () => {
      if (!merchantId || Number.isNaN(merchantId)) {
        toast.error('无效的商家编号')
        return
      }
      setLoading(true)
      try {
        const [merchantRes, serviceRes] = await Promise.allSettled([
          getMerchantInfoById(merchantId),
          getMerchantServicesById(merchantId),
        ])
        if (merchantRes.status === 'fulfilled') setMerchant(merchantRes.value || null)
        else toast.error('商家信息加载失败')
        if (serviceRes.status === 'fulfilled') setServices(Array.isArray(serviceRes.value) ? serviceRes.value : [])
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [merchantId])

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
              返回服务列表
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[950px] mx-auto space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回
      </Button>

      <Card>
        <CardContent className="p-6 flex flex-col sm:flex-row gap-4">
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
              <Button size="sm" onClick={() => navigate(`/user/shop/${merchant.id}`)}>
                进入店铺
              </Button>
            </div>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
              {typeof merchant.rating === 'number' && (
                <span className="flex items-center gap-1 text-amber-600">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {merchant.rating}
                </span>
              )}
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <span className="font-bold text-gray-800">商家服务（{services.length}）</span>
        </CardHeader>
        <CardContent className="p-4">
          {services.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-muted-foreground">
              <Inbox className="w-10 h-10 mb-2 opacity-40" />
              <span className="text-sm">该商家暂无服务</span>
            </div>
          ) : (
            <div className="space-y-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center gap-4 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                  onClick={() => navigate(`/user/services/detail/${service.id}`)}
                >
                  <div className="w-16 h-16 rounded bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                    {service.image ? (
                      <img src={service.image} alt={service.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">🐾</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 truncate">{service.name}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {service.duration || 60} 分钟
                    </div>
                    <div className="text-sm text-gray-500 mt-1 line-clamp-1">{service.description || '暂无描述'}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-red-500 font-bold">{formatCurrency(Number(service.price) || 0)}</div>
                    <Badge variant="outline" className="mt-1">
                      查看详情
                    </Badge>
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
