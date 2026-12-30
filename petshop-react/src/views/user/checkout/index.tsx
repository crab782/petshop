import { useEffect, useMemo, useState , useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AlertTriangle, Store, MapPin } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { DeliveryMethodSelector, type DeliveryMethod } from '@/components/business/DeliveryMethodSelector'
import RecommendProductsDialog, { type RecommendProduct } from '@/components/business/RecommendProductsDialog'
import { getAddresses, createOrder, type Address } from '@/api/user'
import './checkout.css'

interface CheckoutItem {
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  merchantId: number
  merchantName: string
  productType?: 'live_pet' | 'pet_supplies'
  petBreed?: string
  petGender?: 'male' | 'female'
  category?: string
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  prescriptionUploaded?: boolean
  prescriptionImage?: string
  purchaseLimit?: number
  restrictedRegions?: string
  customFields?: string
  customInfo?: string
  customInfoFilled?: boolean
  coldChain?: boolean
  largeSize?: boolean
}

interface DeliveryGroup {
  method: string
  items: CheckoutItem[]
  subtotal: number
  deliveryFee: number
}

const pickupLocation = {
  name: '宠物乐园旗舰店',
  address: '北京市朝阳区宠物街 123 号',
  phone: '010-12345678',
  workingHours: '周一至周日 9:00-21:00',
}

const paymentMethods = [
  { value: 'wechat', label: '微信支付', icon: '💳' },
  { value: 'alipay', label: '支付宝', icon: '💵' },
  { value: 'bank', label: '银行卡', icon: '🏦' },
]

const getDeliveryMethodName = (method: string) =>
  ({ logistics: '标准快递配送', pet_specific_logistics: '专用物流配送', pickup: '线下自提' }[method] || method)

const formatAddress = (addr: Address) =>
  `${addr.province}${addr.city}${addr.district}${addr.detailAddress}`

const ProductImage = ({ item }: { item: CheckoutItem }) => {
  const [failed, setFailed] = useState(false)
  return (
    <div className="relative w-20 h-20 rounded overflow-hidden flex-shrink-0 bg-gray-100">
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center text-3xl"><span>🐾</span></div>
      ) : (
        <img
          src={item.productImage || 'https://placeholder.com/80x80'}
          alt={item.productName}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [remark, setRemark] = useState('')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('wechat')
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState('')
  const [cartItems, setCartItems] = useState<CheckoutItem[]>([])
  const [showRecommendDialog, setShowRecommendDialog] = useState(false)
  const [recommendProducts, setRecommendProducts] = useState<RecommendProduct[]>([])
  const [hasShownRecommend, setHasShownRecommend] = useState(false)

  const hasLivePets = useMemo(() => cartItems.some((item) => item.productType === 'live_pet'), [cartItems])
  const hasMixedCart = useMemo(
    () => cartItems.some((item) => item.productType === 'live_pet') &&
      cartItems.some((item) => item.productType === 'pet_supplies'),
    [cartItems]
  )

  const productTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  )

  const nonMixedShippingFee = hasLivePets ? 15 : (productTotal > 0 ? 10 : 0)

  const deliveryGroups = useMemo<DeliveryGroup[]>(() => {
    if (!hasMixedCart) {
      const method = hasLivePets ? 'pet_specific_logistics' : 'logistics'
      return [{ method, items: cartItems, subtotal: productTotal, deliveryFee: nonMixedShippingFee }]
    }
    const livePetItems = cartItems.filter((item) => item.productType === 'live_pet')
    const petSuppliesItems = cartItems.filter((item) => item.productType === 'pet_supplies')
    const groups: DeliveryGroup[] = []
    if (livePetItems.length > 0) {
      const subtotal = livePetItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      groups.push({ method: 'pet_specific_logistics', items: livePetItems, subtotal, deliveryFee: subtotal > 0 ? 15 : 0 })
    }
    if (petSuppliesItems.length > 0) {
      const subtotal = petSuppliesItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      groups.push({ method: 'logistics', items: petSuppliesItems, subtotal, deliveryFee: subtotal > 0 ? 10 : 0 })
    }
    return groups
  }, [cartItems, hasLivePets, hasMixedCart, productTotal, nonMixedShippingFee])

  const shippingFee = hasMixedCart
    ? deliveryGroups.reduce((sum, group) => sum + group.deliveryFee, 0)
    : nonMixedShippingFee

  const orderTotal = productTotal + shippingFee

  const fetchAddresses = async () => {
    setLoading(true)
    try {
      const data = await getAddresses()
      const list = data || []
      setAddresses(list)
      if (list.length > 0) {
        const defaultAddr = list.find((a) => a.isDefault)
        setSelectedAddressId(defaultAddr ? defaultAddr.id! : list[0].id!)
      }
    } catch {
      toast.error('获取收货地址失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchAddressesRef = useRef(fetchAddresses)
  fetchAddressesRef.current = fetchAddresses

  useEffect(() => {
    void fetchAddressesRef.current()

    let initialItems: CheckoutItem[] = []
    const itemsData = searchParams.get('items')
    if (itemsData) {
      try {
        const parsed = JSON.parse(itemsData)
        initialItems = Array.isArray(parsed) ? parsed : []
      } catch {
        initialItems = []
      }
    } else {
      const productData = searchParams.get('product')
      const quantity = parseInt(searchParams.get('quantity') || '') || 1
      if (productData) {
        try {
          const product = JSON.parse(productData)
          if (!product || typeof product !== 'object') throw new Error('invalid product')
          initialItems = [{
            productId: product.productId || product.id,
            productName: product.productName || product.name,
            productImage: product.productImage || product.image,
            price: product.price,
            quantity,
            merchantId: product.merchantId,
            merchantName: product.merchantName,
            productType: product.productType,
            petBreed: product.petBreed,
            petGender: product.petGender,
            category: product.category,
            expiryDate: product.expiryDate,
            isNearExpiry: product.isNearExpiry,
            prescriptionRequired: product.prescriptionRequired,
            prescriptionUploaded: product.prescriptionUploaded,
            prescriptionImage: product.prescriptionImage,
            purchaseLimit: product.purchaseLimit,
            restrictedRegions: product.restrictedRegions,
            customFields: product.customFields,
            customInfo: product.customInfo,
            customInfoFilled: product.customInfoFilled,
            coldChain: product.coldChain,
            largeSize: product.largeSize,
          }]
        } catch {
          initialItems = []
        }
      }
    }
    setCartItems(initialItems)

    const initialHasLivePets = initialItems.some((item) => item.productType === 'live_pet')
    const initialHasMixedCart = initialHasLivePets &&
      initialItems.some((item) => item.productType === 'pet_supplies')

    if (initialHasLivePets && !initialHasMixedCart) setSelectedDeliveryMethod('pet_specific_logistics')
    else if (!initialHasLivePets) setSelectedDeliveryMethod('logistics')
    else setSelectedDeliveryMethod('')

    const timer = window.setTimeout(() => {
      if (hasShownRecommend) return
      if (initialHasLivePets) {
        setRecommendProducts([
          { id: 1, name: '接猫必备包 - 基础款', price: 199.00, image: 'https://placeholder.com/80x80', productType: 'pet_supplies', category: '用品', sales: 1200 },
          { id: 2, name: '宠物航空箱', price: 158.00, image: 'https://placeholder.com/80x80', productType: 'pet_supplies', category: '用品', sales: 856 },
          { id: 3, name: '宠物专用消毒液', price: 45.00, image: 'https://placeholder.com/80x80', productType: 'pet_supplies', category: '用品', sales: 2300 },
        ])
        setShowRecommendDialog(true)
        setHasShownRecommend(true)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
    // 页面初始化 only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmitOrder = async () => {
    if (!selectedAddressId && !deliveryGroups.some((g) => g.method === 'pickup')) {
      toast.warning('请选择收货地址')
      return
    }
    if (cartItems.length === 0) {
      toast.warning('购物车为空')
      return
    }
    setSubmitting(true)
    try {
      let firstOrderId: number | null = null
      for (const item of cartItems) {
        const result = await createOrder({
          productId: item.productId,
          addressId: selectedAddressId!,
          quantity: item.quantity,
        })
        if (!firstOrderId) {
          firstOrderId = result?.id ?? result
        }
      }
      if (firstOrderId) {
        navigate({
          pathname: '/user/pay',
          search: `?orderId=${firstOrderId}&paymentMethod=${selectedPaymentMethod}`,
        })
      } else {
        toast.error('订单提交失败')
      }
    } catch {
      toast.error('订单提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-[900px] mx-auto p-5 checkout-page">
      <Card>
        <CardHeader className="border-b"><h2 className="m-0 text-lg font-bold">确认订单</h2></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : (
            <>
              {hasLivePets && (
                <div className="flex items-center gap-2 p-4 m-5 mb-0 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">注意：活体宠物商品仅支持专用物流配送或线下自提</span>
                </div>
              )}

              <Card className="m-5 mb-5 border shadow-none">
                <CardHeader className="border-b py-3 px-4"><span className="text-sm font-bold">配送方式</span></CardHeader>
                <CardContent className="p-4">
                  {hasMixedCart ? (
                    deliveryGroups.map((group) => (
                      <div key={group.method} className="p-4 mb-5 last:mb-0 border border-gray-200 rounded-lg bg-gray-50">
                        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-dashed border-gray-300">
                          <span className="text-sm font-bold text-gray-800">{getDeliveryMethodName(group.method)}</span>
                          <span className="text-xs text-gray-400">({group.items.length}件商品)</span>
                        </div>
                        {group.items.map((item) => (
                          <div key={item.productId} className="flex items-center py-2 gap-3">
                            <ProductImage item={item} />
                            <div className="flex-1 flex justify-between items-center">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <span className="text-[13px] font-medium text-gray-800 truncate">{item.productName}</span>
                                <ProductTypeTag type={item.productType || 'pet_supplies'} />
                              </div>
                              <span className="text-xs text-gray-400">x{item.quantity}</span>
                            </div>
                          </div>
                        ))}
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-dashed border-gray-300 text-sm text-gray-600">
                          <span>小计: ¥{group.subtotal.toFixed(2)}</span>
                          {group.deliveryFee > 0 && <span className="text-amber-500 text-[13px]">运费: ¥{group.deliveryFee.toFixed(2)}</span>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <DeliveryMethodSelector
                      productType={hasLivePets ? 'live_pet' : 'pet_supplies'}
                      value={selectedDeliveryMethod as DeliveryMethod}
                      onChange={(val) => setSelectedDeliveryMethod(val)}
                    />
                  )}
                </CardContent>
              </Card>

              {selectedDeliveryMethod !== 'pickup' && (
                <Card className="mx-5 mb-5 border shadow-none">
                  <CardHeader className="border-b py-3 px-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold">收货地址</span>
                      <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/user/addresses')}>添加新地址</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedAddressId === addr.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            value={addr.id}
                            checked={selectedAddressId === addr.id}
                            className="sr-only"
                            onChange={() => setSelectedAddressId(addr.id!)}
                          />
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5 mr-3 flex-shrink-0 ${
                            selectedAddressId === addr.id ? 'border-primary bg-primary' : 'border-gray-300 bg-white'
                          }`}>
                            {selectedAddressId === addr.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-gray-800">{addr.contactName}</span>
                            <span className="text-gray-400 text-sm">{addr.phone}</span>
                            <span className="text-gray-600 text-sm">{formatAddress(addr)}</span>
                          </div>
                        </label>
                      ))}
                    </div>
                    {addresses.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <MapPin className="w-12 h-12 mb-3 text-gray-300" />
                        <p className="text-sm">暂无收货地址，请添加</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {(selectedDeliveryMethod === 'pickup' || (hasMixedCart && deliveryGroups.some((g) => g.method === 'pickup'))) && (
                <Card className="mx-5 mb-5 border shadow-none bg-blue-50">
                  <CardHeader className="border-b py-3 px-4">
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /><span className="text-sm font-bold">自提点信息</span></div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="py-3">
                      <div className="text-base font-bold text-gray-800 mb-3">{pickupLocation.name}</div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2"><MapPin className="w-4 h-4" /><span>{pickupLocation.address}</span></div>
                      <div className="flex gap-4 text-[13px] text-gray-400">
                        <span>联系电话: {pickupLocation.phone}</span>
                        <span>营业时间: {pickupLocation.workingHours}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="mx-5 mb-5 border shadow-none">
                <CardHeader className="border-b py-3 px-4"><span className="text-sm font-bold">支付方式</span></CardHeader>
                <CardContent className="p-4">
                  <div className="flex flex-col gap-3">
                    {paymentMethods.map((method) => (
                      <label
                        key={method.value}
                        className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedPaymentMethod === method.value ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          value={method.value}
                          checked={selectedPaymentMethod === method.value}
                          className="sr-only"
                          onChange={() => setSelectedPaymentMethod(method.value)}
                        />
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0 ${
                          selectedPaymentMethod === method.value ? 'border-primary bg-primary' : 'border-gray-300 bg-white'
                        }`}>
                          {selectedPaymentMethod === method.value && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{method.icon}</span>
                          <span className="text-sm text-gray-800">{method.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="mx-5 mb-5 border shadow-none">
                <CardHeader className="border-b py-3 px-4"><span className="text-sm font-bold">商品清单</span></CardHeader>
                <CardContent className="p-4">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex items-center py-4 border-b border-gray-100 last:border-b-0">
                      <ProductImage item={item} />
                      <div className="flex-1 ml-4">
                        <div className="flex items-center gap-2">
                          <h4 className="m-0 text-sm font-bold text-gray-800">{item.productName}</h4>
                          <ProductTypeTag type={item.productType || 'pet_supplies'} />
                        </div>
                        <p className="m-0 mt-1 text-xs text-gray-400">{item.merchantName}</p>
                        {item.productType === 'live_pet' && (
                          <div className="flex gap-3 mt-1 text-xs text-gray-600">
                            {item.petBreed && <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">品种: {item.petBreed}</span>}
                            {item.petGender && <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">性别: {item.petGender === 'male' ? '公' : '母'}</span>}
                          </div>
                        )}
                      </div>
                      <div className="mx-6 text-gray-400 text-sm">x{item.quantity}</div>
                      <div className="flex flex-col items-end">
                        <span className="text-gray-600 text-sm">¥{item.price}</span>
                        <span className="text-red-500 font-bold text-sm">小计: ¥{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                  {cartItems.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                      <Store className="w-12 h-12 mb-3 text-gray-300" />
                      <p className="text-sm">购物车为空</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="mx-5 mb-5 border shadow-none">
                <CardHeader className="border-b py-3 px-4"><span className="text-sm font-bold">费用明细</span></CardHeader>
                <CardContent className="p-4">
                  <div className="px-2">
                    <div className="flex justify-between py-2 text-sm text-gray-600"><span>商品总价</span><span>¥{productTotal.toFixed(2)}</span></div>
                    {hasMixedCart ? (
                      deliveryGroups.map((group) => (
                        <div key={group.method} className="flex justify-between py-1.5 text-[13px] text-gray-400">
                          <span>{getDeliveryMethodName(group.method)}运费</span>
                          <span>¥{group.deliveryFee.toFixed(2)}</span>
                        </div>
                      ))
                    ) : (
                      <div className="flex justify-between py-2 text-sm text-gray-600"><span>运费</span><span>¥{shippingFee.toFixed(2)}</span></div>
                    )}
                    <hr className="my-3 border-gray-200" />
                    <div className="flex justify-between py-2 text-base font-bold text-gray-800">
                      <span>总计</span><span className="text-red-500 text-xl">¥{orderTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  {hasMixedCart && (
                    <div className="mt-4">
                      <hr className="border-gray-200 mb-4" />
                      <div className="text-xs text-gray-400 mb-3">商品类型明细</div>
                      <div className="flex justify-between items-center py-2">
                        <div className="flex items-center gap-2 text-[13px] text-gray-600"><ProductTypeTag type="live_pet" /><span>活体宠物</span></div>
                        <span className="text-sm font-bold text-gray-800">¥{deliveryGroups.find((g) => g.method === 'pet_specific_logistics')?.subtotal.toFixed(2) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <div className="flex items-center gap-2 text-[13px] text-gray-600"><ProductTypeTag type="pet_supplies" /><span>宠物周边</span></div>
                        <span className="text-sm font-bold text-gray-800">¥{deliveryGroups.find((g) => g.method === 'logistics')?.subtotal.toFixed(2) || '0.00'}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="mx-5 mb-5 border shadow-none">
                <CardHeader className="border-b py-3 px-4"><span className="text-sm font-bold">备注</span></CardHeader>
                <CardContent className="p-4">
                  <textarea
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                    rows={3}
                    placeholder="请输入订单备注（可选）"
                    maxLength={200}
                  />
                  <div className="text-right text-xs text-gray-400 mt-1">{remark.length}/200</div>
                </CardContent>
              </Card>

              <div className="flex justify-between items-center p-5 bg-gray-50 rounded-lg m-5">
                <div className="text-sm text-gray-600">
                  共 {cartItems.length} 件商品，合计：
                  <span className="text-red-500 text-xl font-bold ml-2">¥{orderTotal.toFixed(2)}</span>
                </div>
                <Button
                  size="lg"
                  loading={submitting}
                  disabled={(!selectedAddressId && selectedDeliveryMethod !== 'pickup') || cartItems.length === 0}
                  onClick={handleSubmitOrder}
                >
                  提交订单
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <RecommendProductsDialog
        open={showRecommendDialog}
        recommendProducts={recommendProducts}
        title="接猫必备推荐"
        onAddToCart={(productId) => console.log('添加推荐商品到购物车:', productId)}
        onClose={() => setShowRecommendDialog(false)}
      />
    </div>
  )
}
