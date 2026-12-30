import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  CheckCircle2,
  ChevronRight,
  Home,
  Info,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { getOrderDetail, getProducts, type OrderDetail, type Product } from '@/api/user'
import { RecommendProductsDialog } from '@/components/business'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import './pay-success.css'

interface PackageItem {
  id: number
  name: string
  description: string
  price: number
  originalPrice: number
  image: string
  items: string[]
}

const PACKAGES: Record<'vaccine' | 'deworm', PackageItem[]> = {
  vaccine: [
    {
      id: 1,
      name: '基础疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗',
      price: 299,
      originalPrice: 399,
      image: '💉',
      items: ['猫三联疫苗 x1', '狂犬疫苗 x1', '健康检查 x1'],
    },
    {
      id: 2,
      name: '全面疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗 + 体检',
      price: 499,
      originalPrice: 699,
      image: '🏥',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '全面体检 x1', '血常规检查 x1'],
    },
    {
      id: 3,
      name: '幼猫疫苗套餐',
      description: '专为幼猫设计的疫苗方案',
      price: 399,
      originalPrice: 529,
      image: '🐱',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '驱虫服务 x1', '营养咨询 x1'],
    },
  ],
  deworm: [
    {
      id: 4,
      name: '基础驱虫套餐',
      description: '体内驱虫 + 体外驱虫',
      price: 159,
      originalPrice: 199,
      image: '💊',
      items: ['体内驱虫药 x1', '体外驱虫滴剂 x1'],
    },
    {
      id: 5,
      name: '季度驱虫套餐',
      description: '3 个月驱虫保护',
      price: 399,
      originalPrice: 597,
      image: '📅',
      items: ['体内驱虫药 x3', '体外驱虫滴剂 x3', '健康咨询 x1'],
    },
    {
      id: 6,
      name: '年度驱虫套餐',
      description: '全年驱虫保护',
      price: 1299,
      originalPrice: 1988,
      image: '🛡️',
      items: ['体内驱虫药 x12', '体外驱虫滴剂 x12', '定期检查 x4', '健康档案 x1'],
    },
  ],
}

const PaySuccessPage = () => {
  const navigate = useNavigate()
  const { orderId: paramOrderId } = useParams<{ orderId?: string }>()
  const [searchParams] = useSearchParams()

  const queryOrderId = Number(searchParams.get('orderId'))
  const paramParsedOrderId = Number(paramOrderId)
  const orderId =
    Number.isFinite(queryOrderId) && queryOrderId > 0
      ? queryOrderId
      : Number.isFinite(paramParsedOrderId) && paramParsedOrderId > 0
        ? paramParsedOrderId
        : 0
  const timers = useRef<number[]>([])

  const [loading, setLoading] = useState(false)
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null)
  const [recommendDialogVisible, setRecommendDialogVisible] = useState(false)
  const [recommendProducts, setRecommendProducts] = useState<Product[]>([])
  const [packageDialogVisible, setPackageDialogVisible] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState<'vaccine' | 'deworm'>('vaccine')

  const orderNo = orderDetail?.orderNo || '-'
  const paymentTime = orderDetail?.payTime
    ? new Date(orderDetail.payTime).toLocaleString('zh-CN')
    : new Date().toLocaleString('zh-CN')
  const paymentAmount = orderDetail?.totalPrice || 0
  const isLivePetOrder = orderDetail?.orderType === 'live_pet'

  const tips = useMemo(
    () => [
      '订单完成后，商家将尽快为您安排发货/服务',
      '如有任何问题，请随时联系客服',
      ...(isLivePetOrder ? ['活体宠物订单：我们会确保宠物健康，并提供相关健康证明'] : []),
      '您可以在"我的订单"中查看订单状态和物流信息',
    ],
    [isLivePetOrder]
  )

  useEffect(() => {
    let active = true
    const schedule = (fn: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        if (active) fn()
      }, delay)
      timers.current.push(timer)
    }

    if (!orderId) {
      toast.error('订单号不存在')
      setOrderDetail(null)
    } else {
      setLoading(true)
      setOrderDetail(null)
      getOrderDetail(orderId)
        .then((res) => {
          if (!active) return
          const detail = res as OrderDetail
          setOrderDetail(detail)
          if (detail?.orderType === 'live_pet') {
            schedule(() => setRecommendDialogVisible(true), 1000)
          }
        })
        .catch((error) => {
          if (!active) return
          console.error('获取订单详情失败:', error)
          toast.error('获取订单详情失败')
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    getProducts({ page: 1, pageSize: 8 })
      .then((result) => {
        if (!active) return
        if (Array.isArray(result)) setRecommendProducts(result.slice(0, 8))
      })
      .catch((error) => {
        if (!active) return
        console.error('加载推荐商品失败:', error)
      })

    return () => {
      active = false
      timers.current.forEach((timer) => window.clearTimeout(timer))
      timers.current = []
    }
  }, [orderId])

  const handleViewOrder = () => {
    if (orderId) navigate(`/user/orders/${orderId}`)
  }

  const handleBackHome = () => navigate('/user/home')
  const handleBuyMore = () => navigate('/user/services/list')

  const handleViewPackages = (type: 'vaccine' | 'deworm') => {
    setSelectedPackage(type)
    setPackageDialogVisible(true)
  }

  const handleSelectPackage = (pkg: PackageItem) => {
    toast.success(`已选择${pkg.name}，将为您跳转到预约页面`)
    setPackageDialogVisible(false)
    const timer = window.setTimeout(() => {
      navigate(
        `/user/services?packageId=${pkg.id}&packageType=${selectedPackage}`
      )
    }, 500)
    timers.current.push(timer)
  }

  return (
    <div className="pay-success">
      <Card>
        <CardContent className="p-6">
          <div className="success-header">
            <CheckCircle2 className="h-20 w-20 text-[#67c23a]" />
            <h1 className="success-title">支付成功！</h1>
            <p className="success-subtitle">感谢您的购买，我们将尽快为您安排</p>
          </div>

          <div className="my-6 border-t" />

          <div className="order-info">
            <div className="info-row">
              <span className="label">订单编号：</span>
              <span className="value">{orderNo}</span>
            </div>
            <div className="info-row">
              <span className="label">支付时间：</span>
              <span className="value">{paymentTime}</span>
            </div>
            <div className="info-row">
              <span className="label">支付金额：</span>
              <span className="value amount">¥{paymentAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="action-buttons">
            <Button variant="outline" onClick={handleBackHome}>
              <Home className="w-4 h-4 mr-2" />
              返回首页
            </Button>
            <Button onClick={handleViewOrder}>
              <Info className="w-4 h-4 mr-2" />
              查看订单
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleBuyMore}>
              <ShoppingBag className="w-4 h-4 mr-2" />
              继续购物
            </Button>
          </div>

          {isLivePetOrder && <div className="my-6 border-t" />}

          {isLivePetOrder && (
            <div className="recommend-section">
              <h2 className="section-title">🎉 恭喜您成为新晋铲屎官！</h2>
              <p className="section-subtitle">新手养猫必备好物，让爱宠健康成长</p>

              <div className="package-cards">
                <Card className="package-card hover:shadow-md" onClick={() => handleViewPackages('vaccine')}>
                  <CardContent className="package-card-content">
                    <div className="package-icon">💉</div>
                    <h3 className="package-title">疫苗套餐</h3>
                    <p className="package-desc">为爱宠提供全面的疫苗保护</p>
                    <div className="package-price">
                      <span className="price">¥299 起</span>
                      <Badge variant="destructive">限时优惠</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="package-card hover:shadow-md" onClick={() => handleViewPackages('deworm')}>
                  <CardContent className="package-card-content">
                    <div className="package-icon">💊</div>
                    <h3 className="package-title">驱虫套餐</h3>
                    <p className="package-desc">定期驱虫，健康保障</p>
                    <div className="package-price">
                      <span className="price">¥159 起</span>
                      <Badge variant="destructive">超值推荐</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {!isLivePetOrder && <div className="my-6 border-t" />}

          {!isLivePetOrder && (
            <div className="recommend-section">
              <h2 className="section-title">💝 为您推荐</h2>
              <p className="section-subtitle">根据您的购买记录，为您精选的好物</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {recommendProducts.slice(0, 4).map((product) => (
                  <Card key={product.id} className="product-card hover:shadow-md">
                    <CardContent className="product-card-content">
                      <img
                        src={product.image || 'https://via.placeholder.com/200x200'}
                        alt={product.name}
                        className="product-image"
                      />
                      <div className="product-info">
                        <h4 className="product-name">{product.name}</h4>
                        <div className="product-meta">
                          <span className="product-price">¥{product.price.toFixed(2)}</span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }, (_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${i < (product.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="view-more-btn">
                <Button variant="outline" onClick={() => setRecommendDialogVisible(true)}>
                  查看更多推荐
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          <div className="my-6 border-t" />

          <div className="tips-section">
            <h3 className="tips-title">温馨提示</h3>
            <ul className="tips-list">
              {tips.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          </div>
        </CardContent>
      </Card>

      <RecommendProductsDialog
        open={recommendDialogVisible}
        onOpenChange={setRecommendDialogVisible}
        triggerType={isLivePetOrder ? 'live_pet' : 'payment_success'}
        products={recommendProducts}
        orderId={orderId}
        onBatchAddToCart={(ids) => console.log('已添加到购物车的商品:', ids)}
      />

      <Modal
        open={packageDialogVisible}
        onCancel={() => setPackageDialogVisible(false)}
        title={selectedPackage === 'vaccine' ? '💉 疫苗套餐' : '💊 驱虫套餐'}
        width={900}
        footer={<Button onClick={() => setPackageDialogVisible(false)}>关闭</Button>}
      >
        <div className="package-list">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {PACKAGES[selectedPackage].map((pkg) => (
              <Card
                key={pkg.id}
                className="package-item-card hover:shadow-md cursor-pointer"
                onClick={() => handleSelectPackage(pkg)}
              >
                <CardContent className="package-item-content">
                  <div className="package-item-icon">{pkg.image}</div>
                  <div className="package-item-info">
                    <h4 className="package-item-name">{pkg.name}</h4>
                    <p className="package-item-desc">{pkg.description}</p>
                    <ul className="package-item-list">
                      {pkg.items.map((item, index) => (
                        <li key={index}>
                          <CheckCircle2 className="w-4 h-4 text-[#67c23a] shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="package-item-price">
                      <span className="current-price">¥{pkg.price}</span>
                      <span className="original-price">¥{pkg.originalPrice}</span>
                      <Badge variant="destructive">省¥{pkg.originalPrice - pkg.price}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default PaySuccessPage
