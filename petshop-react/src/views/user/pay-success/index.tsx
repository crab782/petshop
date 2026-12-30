import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { CheckCircle2, Home, Info, Loader2, ShoppingBag } from 'lucide-react'
import { getOrderDetail, getProducts, type OrderDetail, type Product } from '@/api/user'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { formatCurrency, formatDate } from '@/utils/format'

export default function PaySuccessPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = Number(searchParams.get('orderId') || 0)
  const [loading, setLoading] = useState(false)
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null)
  const [recommendProducts, setRecommendProducts] = useState<Product[]>([])

  useEffect(() => {
    const load = async () => {
      if (!orderId) {
        toast.error('订单号不存在')
        return
      }
      setLoading(true)
      try {
        const [detailRes, productRes] = await Promise.allSettled([
          getOrderDetail(orderId),
          getProducts({ page: 0, pageSize: 4 }),
        ])
        if (detailRes.status === 'fulfilled') {
          setOrderDetail((detailRes.value as OrderDetail) || null)
        } else {
          toast.error('获取订单详情失败')
        }
        if (productRes.status === 'fulfilled' && Array.isArray(productRes.value)) {
          setRecommendProducts(productRes.value.slice(0, 4))
        }
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [orderId])

  const paymentTime = orderDetail?.payTime
    ? formatDate(orderDetail.payTime, 'YYYY-MM-DD HH:mm:ss')
    : '-'

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!orderId) {
    return (
      <div className="max-w-[600px] mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Info className="w-12 h-12 mb-3 opacity-40" />
            <div>订单号不存在</div>
            <Button className="mt-4" variant="outline" onClick={() => navigate('/user/orders')}>
              我的订单
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-[900px] mx-auto">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center py-4">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
            <h1 className="text-2xl font-bold text-gray-800 mt-4 m-0">支付成功</h1>
            <p className="text-sm text-gray-500 mt-2">感谢您的购买，我们将尽快为您安排</p>
          </div>

          <div className="my-6 border-t" />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">订单编号</span>
              <span className="text-gray-800">{orderDetail?.orderNo || '-'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">支付时间</span>
              <span className="text-gray-800">{paymentTime}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">支付金额</span>
              <span className="text-red-500 font-bold text-lg">{formatCurrency(Number(orderDetail?.totalPrice) || 0)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Button variant="outline" onClick={() => navigate('/user/home')}>
              <Home className="w-4 h-4 mr-2" />返回首页
            </Button>
            <Button onClick={() => navigate(`/user/orders/detail/${orderId}`)}>
              <Info className="w-4 h-4 mr-2" />查看订单
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => navigate('/user/services/list')}>
              <ShoppingBag className="w-4 h-4 mr-2" />继续购物
            </Button>
          </div>

          {recommendProducts.length > 0 && (
            <>
              <div className="my-6 border-t" />
              <div>
                <h2 className="text-lg font-bold text-gray-800 m-0">为您推荐</h2>
                <p className="text-sm text-gray-500 mt-1">精选好物推荐</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {recommendProducts.map((product) => (
                    <Card
                      key={product.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => navigate(`/user/product/detail/${product.id}`)}
                    >
                      <CardContent className="p-3">
                        <div className="h-32 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-4xl">🦴</span>
                          )}
                        </div>
                        <div className="text-sm font-medium text-gray-800 mt-2 truncate">{product.name}</div>
                        <div className="text-red-500 font-bold mt-1">{formatCurrency(Number(product.price) || 0)}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="my-6 border-t" />

          <div>
            <h3 className="text-base font-bold text-gray-800 m-0">温馨提示</h3>
            <ul className="text-sm text-gray-500 mt-2 space-y-1 list-disc pl-5">
              <li>订单完成后，商家将尽快为您安排发货/服务</li>
              <li>如有任何问题，请随时联系客服</li>
              <li>您可以在“我的订单”中查看订单状态和物流信息</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
