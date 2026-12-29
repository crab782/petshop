// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/checkout/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { AlertTriangle, Truck, Store, MapPin, FileText, Image as ImageIcon } from '@/migration/compat/icons'
import { getAddresses, createOrder, type Address } from '@/api/user'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { DeliveryMethodSelector } from '@/components/business/DeliveryMethodSelector'
import { RecommendProductsDialog } from '@/components/business/RecommendProductsDialog'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface CartItem {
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

interface RecommendProduct {
  id: number
  name: string
  price: number
  image?: string
  productType?: 'live_pet' | 'pet_supplies'
  category?: string
  sales?: number
}

interface DeliveryGroup {
  method: string
  items: CartItem[]
  subtotal: number
  deliveryFee: number
}

const router = getRouter()
const route = getRoute()

const loading = ref(false)
const submitting = ref(false)
const addresses = ref<Address[]>([])
const selectedAddressId = ref<number | null>(null)
const remark = ref('')
const selectedPaymentMethod = ref('wechat')

const cartItems = ref<CartItem[]>([])

const pickupLocation = ref({
  name: '宠物乐园旗舰店',
  address: '北京市朝阳区宠物街 123 号',
  phone: '010-12345678',
  workingHours: '周一至周日 9:00-21:00'
})

const paymentMethods = [
  { value: 'wechat', label: '微信支付', icon: '💳' },
  { value: 'alipay', label: '支付宝', icon: '💵' },
  { value: 'bank', label: '银行卡', icon: '🏦' }
]

const showRecommendDialog = ref(false)
const recommendProducts = ref<RecommendProduct[]>([])
const hasShownRecommend = ref(false)

const hasLivePetInCart = computed(() => {
  return cartItems.value.some(item => item.productType === 'live_pet')
})

const hasLivePets = computed(() => {
  return cartItems.value.some(item => item.productType === 'live_pet')
})

const hasMixedCart = computed(() => {
  const hasPets = cartItems.value.some(item => item.productType === 'live_pet')
  const hasSupplies = cartItems.value.some(item => item.productType === 'pet_supplies')
  return hasPets && hasSupplies
})

const deliveryGroups = computed<DeliveryGroup[]>(() => {
  if (!hasMixedCart.value) {
    const method = hasLivePets.value ? 'pet_specific_logistics' : 'logistics'
    return [{
      method,
      items: cartItems.value,
      subtotal: productTotal.value,
      deliveryFee: shippingFee.value
    }]
  }

  const livePetItems = cartItems.value.filter(item => item.productType === 'live_pet')
  const petSuppliesItems = cartItems.value.filter(item => item.productType === 'pet_supplies')
  const groups: DeliveryGroup[] = []

  if (livePetItems.length > 0) {
    const livePetSubtotal = livePetItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    groups.push({
      method: 'pet_specific_logistics',
      items: livePetItems,
      subtotal: livePetSubtotal,
      deliveryFee: livePetSubtotal > 0 ? 15 : 0
    })
  }

  if (petSuppliesItems.length > 0) {
    const petSuppliesSubtotal = petSuppliesItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    groups.push({
      method: 'logistics',
      items: petSuppliesItems,
      subtotal: petSuppliesSubtotal,
      deliveryFee: petSuppliesSubtotal > 0 ? 10 : 0
    })
  }

  return groups
})

const productTotal = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const shippingFee = computed(() => {
  if (hasMixedCart.value) {
    return deliveryGroups.value.reduce((sum, group) => sum + group.deliveryFee, 0)
  }
  return hasLivePets.value ? 15 : (productTotal.value > 0 ? 10 : 0)
})

const orderTotal = computed(() => {
  return productTotal.value + shippingFee.value
})

const selectedDeliveryMethod = ref('')

const initDeliveryMethod = () => {
  if (hasLivePets.value && !hasMixedCart.value) {
    selectedDeliveryMethod.value = 'pet_specific_logistics'
  } else if (!hasLivePets.value) {
    selectedDeliveryMethod.value = 'logistics'
  } else {
    selectedDeliveryMethod.value = ''
  }
}

const checkAndShowRecommend = () => {
  if (hasShownRecommend.value) return
  
  if (hasLivePetInCart.value) {
    recommendProducts.value = [
      {
        id: 1,
        name: '接猫必备包 - 基础款',
        price: 199.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 1200
      },
      {
        id: 2,
        name: '宠物航空箱',
        price: 158.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 856
      },
      {
        id: 3,
        name: '宠物专用消毒液',
        price: 45.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 2300
      }
    ]
    showRecommendDialog.value = true
    hasShownRecommend.value = true
  }
}

const handleRecommendAddToCart = (productId: number) => {
  console.log('添加推荐商品到购物车:', productId)
}

const handleRecommendClose = () => {
  showRecommendDialog.value = false
}

const getDeliveryMethodName = (method: string) => {
  const map: Record<string, string> = {
    logistics: '标准快递配送',
    pet_specific_logistics: '专用物流配送',
    pickup: '线下自提'
  }
  return map[method] || method
}

const checkRegionRestriction = (item: CartItem, address?: Address): boolean => {
  if (!item.restrictedRegions || !address) return false
  
  const regionStr = `${address.province}${address.city}${address.district}`
  return item.restrictedRegions.split(',').some(region => regionStr.includes(region.trim()))
}

const fetchAddresses = async () => {
  loading.value = true
  try {
    const data = await getAddresses()
    addresses.value = data || []
    if (addresses.value.length > 0 && !selectedAddressId.value) {
      const defaultAddr = addresses.value.find(a => a.isDefault)
      selectedAddressId.value = defaultAddr ? defaultAddr.id! : addresses.value[0].id!
    }
  } catch {
    toast.error('获取收货地址失败')
  } finally {
    loading.value = false
  }
}

const formatAddress = (addr: Address) => {
  return `${addr.province}${addr.city}${addr.district}${addr.detailAddress}`
}

const handleAddAddress = () => {
  router.push('/user/addresses')
}

const handleSubmitOrder = async () => {
  if (!selectedAddressId.value && !deliveryGroups.value.some(g => g.method === 'pickup')) {
    toast.warning('请选择收货地址')
    return
  }
  if (cartItems.value.length === 0) {
    toast.warning('购物车为空')
    return
  }
  submitting.value = true
  try {
    let firstOrderId: number | null = null
    for (const item of cartItems.value) {
      const result = await createOrder({
        productId: item.productId,
        addressId: selectedAddressId.value!,
        quantity: item.quantity
      })
      if (!firstOrderId) {
        firstOrderId = result?.id ?? result
      }
    }
    if (firstOrderId) {
      router.push({
        path: '/user/pay',
        query: {
          orderId: firstOrderId.toString(),
          paymentMethod: selectedPaymentMethod.value
        }
      })
    } else {
      toast.error('订单提交失败')
    }
  } catch {
    toast.error('订单提交失败')
  } finally {
    submitting.value = false
  }
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const placeholder = target.nextElementSibling as HTMLElement
  if (placeholder) {
    placeholder.style.display = 'flex'
  }
}

onMounted(() => {
  fetchAddresses()
  const itemsData = route.query.items
  if (itemsData) {
    try {
      cartItems.value = JSON.parse(itemsData as string)
    } catch {
      cartItems.value = []
    }
  } else {
    const productData = route.query.product
    const quantity = parseInt(route.query.quantity as string) || 1
    if (productData) {
      try {
        const product = JSON.parse(productData as string)
        cartItems.value = [{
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
          largeSize: product.largeSize
        }]
      } catch {
        cartItems.value = []
      }
    }
  }
  initDeliveryMethod()
  
  setTimeout(() => {
    checkAndShowRecommend()
  }, 1000)
})

    return { __jsx: () => (
<div className={"vs-bz01gd max-w-[900px] mx-auto p-5"}><Card ><CardHeader className={"border-b"}><h2 className={"m-0 text-lg font-bold"}>确认订单</h2></CardHeader>
<CardContent className={"p-0"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
<><div className={"flex items-center gap-2 p-4 m-5 mb-0 bg-amber-50 border border-amber-200 rounded-lg text-amber-700"}><AlertTriangle className={"w-5 h-5 flex-shrink-0"} />
<span className={"text-sm"}>注意：活体宠物商品仅支持专用物流配送或线下自提</span></div>
<Card className={"m-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><span className={"text-sm font-bold"}>配送方式</span></CardHeader>
<CardContent className={"p-4"}><>{(deliveryGroups.value)?.map((group) => (<div className={"p-4 mb-5 last:mb-0 border border-gray-200 rounded-lg bg-gray-50"} key={group.method}><div className={"flex items-center gap-2 mb-3 pb-3 border-b border-dashed border-gray-300"}><span className={"text-sm font-bold text-gray-800"}>{getDeliveryMethodName(group.method)}</span>
<span className={"text-xs text-gray-400"}>(
{group.items.length}
件商品)</span></div>
{(group.items)?.map((item) => (<div className={"flex items-center py-2 gap-3"} key={item.productId}><div className={"relative w-15 h-15 rounded overflow-hidden flex-shrink-0 bg-gray-100"}><img className={"w-full h-full object-cover"} src={item.productImage || 'https://placeholder.com/60x60'} alt={item.productName} onError={handleImageError} />
<div className={"absolute inset-0 hidden items-center justify-center bg-gray-100 text-xl"}><span >🐾</span></div></div>
<div className={"flex-1 flex justify-between items-center"}><div className={"flex items-center gap-2 flex-1 min-w-0"}><span className={"text-[13px] font-medium text-gray-800 truncate"}>{item.productName}</span>
<ProductTypeTag type={item.productType || 'pet_supplies'} /></div>
<span className={"text-xs text-gray-400"}>x
{item.quantity}</span></div></div>))}
<div className={"flex justify-between items-center mt-3 pt-3 border-t border-dashed border-gray-300 text-sm text-gray-600"}><span >小计: ¥
{group.subtotal.toFixed(2)}</span>
<span className={"text-amber-500 text-[13px]"}> 运费: ¥
{group.deliveryFee.toFixed(2)}</span></div></div>))}</>
<><DeliveryMethodSelector product-type={"live_pet"} />
null</></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><div className={"flex justify-between items-center"}><span className={"text-sm font-bold"}>收货地址</span>
<Button className={"p-0 h-auto"} variant={"link"} onClick={handleAddAddress}>添加新地址</Button></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex flex-col gap-3"}>{(addresses.value)?.map((addr) => (<label key={addr.id} className={cn("", [
                    'flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all',
                    selectedAddressId.value === addr.id
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ])}><input className={"sr-only"} type={"radio"} value={addr.id} checked={selectedAddressId.value === addr.id} onChange={(e) => { selectedAddressId.value = addr.id }} />
<div className={cn("", [
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5 mr-3 flex-shrink-0',
                    selectedAddressId.value === addr.id
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ])}><div className={"w-1.5 h-1.5 rounded-full bg-white"} /></div>
<div className={"flex flex-col gap-1"}><span className={"font-bold text-gray-800"}>{addr.contactName}</span>
<span className={"text-gray-400 text-sm"}>{addr.phone}</span>
<span className={"text-gray-600 text-sm"}>{formatAddress(addr)}</span></div></label>))}</div>
<div className={"flex flex-col items-center justify-center py-12 text-gray-400"}><MapPin className={"w-12 h-12 mb-3 text-gray-300"} />
<p className={"text-sm"}>暂无收货地址，请添加</p></div></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none bg-blue-50"}><CardHeader className={"border-b py-3 px-4"}><div className={"flex items-center gap-2"}><MapPin className={"w-4 h-4"} />
<span className={"text-sm font-bold"}>自提点信息</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"py-3"}><div className={"text-base font-bold text-gray-800 mb-3"}>{pickupLocation.value?.name}</div>
<div className={"flex items-center gap-2 text-sm text-gray-600 mb-2"}><MapPin className={"w-4 h-4"} />
<span >{pickupLocation.value?.address}</span></div>
<div className={"flex gap-4 text-[13px] text-gray-400"}><span >联系电话: 
{pickupLocation.value?.phone}</span>
<span >营业时间: 
{pickupLocation.value?.workingHours}</span></div></div></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><span className={"text-sm font-bold"}>支付方式</span></CardHeader>
<CardContent className={"p-4"}><div className={"flex flex-col gap-3"}>{(paymentMethods)?.map((method) => (<label key={method.value} className={cn("", [
                    'flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all',
                    selectedPaymentMethod.value === method.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ])}><input className={"sr-only"} type={"radio"} value={method.value} checked={selectedPaymentMethod.value === method.value} onChange={(e) => { selectedPaymentMethod.value = method.value }} />
<div className={cn("", [
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0',
                    selectedPaymentMethod.value === method.value
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ])}><div className={"w-1.5 h-1.5 rounded-full bg-white"} /></div>
<div className={"flex items-center gap-3"}><span className={"text-2xl"}>{method.icon}</span>
<span className={"text-sm text-gray-800"}>{method.label}</span></div></label>))}</div></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><span className={"text-sm font-bold"}>商品清单</span></CardHeader>
<CardContent className={"p-4"}>{(cartItems.value)?.map((item) => (<div className={"flex items-center py-4 border-b border-gray-100 last:border-b-0"} key={item.productId}><div className={"relative w-20 h-20 rounded overflow-hidden flex-shrink-0 bg-gray-100"}><img className={"w-full h-full object-cover"} src={item.productImage || 'https://placeholder.com/80x80'} alt={item.productName} onError={handleImageError} />
<div className={"absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl"}><span >🐾</span></div></div>
<div className={"flex-1 ml-4"}><div className={"flex items-center gap-2"}><h4 className={"m-0 text-sm font-bold text-gray-800"}>{item.productName}</h4>
<ProductTypeTag type={item.productType || 'pet_supplies'} /></div>
<p className={"m-0 mt-1 text-xs text-gray-400"}>{item.merchantName}</p>
<div className={"flex gap-3 mt-1 text-xs text-gray-600"}><span className={"inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"}>品种: 
{item.petBreed}</span>
<span className={"inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"}> 性别: 
{item.petGender === 'male' ? '公' : '母'}</span></div></div>
<div className={"mx-6 text-gray-400 text-sm"}>x
{item.quantity}</div>
<div className={"flex flex-col items-end"}><span className={"text-gray-600 text-sm"}>¥
{item.price}</span>
<span className={"text-red-500 font-bold text-sm"}>小计: ¥
{(item.price * item.quantity).toFixed(2)}</span></div></div>))}
<div className={"flex flex-col items-center justify-center py-12 text-gray-400"}><Store className={"w-12 h-12 mb-3 text-gray-300"} />
<p className={"text-sm"}>购物车为空</p></div></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><span className={"text-sm font-bold"}>费用明细</span></CardHeader>
<CardContent className={"p-4"}><div className={"px-2"}><div className={"flex justify-between py-2 text-sm text-gray-600"}><span >商品总价</span>
<span >¥
{productTotal.value?.toFixed(2)}</span></div>
<>{(deliveryGroups.value)?.map((group) => (<div className={"flex justify-between py-1.5 text-[13px] text-gray-400"} key={group.method}><span >{getDeliveryMethodName(group.method)}
运费</span>
<span >¥
{group.deliveryFee.toFixed(2)}</span></div>))}</>
null
<hr className={"my-3 border-gray-200"} />
<div className={"flex justify-between py-2 text-base font-bold text-gray-800"}><span >总计</span>
<span className={"text-red-500 text-xl"}>¥
{orderTotal.value?.toFixed(2)}</span></div></div>
<div className={"mt-4"}><hr className={"border-gray-200 mb-4"} />
<div className={"text-xs text-gray-400 mb-3"}>商品类型明细</div>
<div className={"flex justify-between items-center py-2"}><div className={"flex items-center gap-2 text-[13px] text-gray-600"}><ProductTypeTag type={"live_pet"} />
<span >活体宠物</span></div>
<span className={"text-sm font-bold text-gray-800"}> ¥
{deliveryGroups.value?.find(g => g.method === 'pet_specific_logistics')?.subtotal.toFixed(2) || '0.00'}</span></div>
<div className={"flex justify-between items-center py-2"}><div className={"flex items-center gap-2 text-[13px] text-gray-600"}><ProductTypeTag type={"pet_supplies"} />
<span >宠物周边</span></div>
<span className={"text-sm font-bold text-gray-800"}> ¥
{deliveryGroups.value?.find(g => g.method === 'logistics')?.subtotal.toFixed(2) || '0.00'}</span></div></div></CardContent></Card>
<Card className={"mx-5 mb-5 border shadow-none"}><CardHeader className={"border-b py-3 px-4"}><span className={"text-sm font-bold"}>备注</span></CardHeader>
<CardContent className={"p-4"}><textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} rows={"3"} placeholder={"请输入订单备注（可选）"} maxLength={"200"} />
<div className={"text-right text-xs text-gray-400 mt-1"}>{remark.value?.length}
/200 </div></CardContent></Card>
<div className={"flex justify-between items-center p-5 bg-gray-50 rounded-lg m-5"}><div className={"text-sm text-gray-600"}> 共 
{cartItems.value?.length}
 件商品，合计： 
<span className={"text-red-500 text-xl font-bold ml-2"}>¥
{orderTotal.value?.toFixed(2)}</span></div>
<Button size={"lg"} loading={submitting.value} disabled={!selectedAddressId.value && selectedDeliveryMethod.value !== 'pickup' || cartItems.value?.length === 0} onClick={handleSubmitOrder}> 提交订单 </Button></div></></CardContent></Card>
<RecommendProductsDialog recommendProducts={recommendProducts.value} title={"接猫必备推荐"} onAddToCart={handleRecommendAddToCart} onClose={handleRecommendClose} /></div>
    ) }
  })
  return __vm.__jsx()
}
