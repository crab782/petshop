// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-shop/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, h } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Star, Phone, MapPin, Package, Wrench, MessageSquare, ShoppingCart, ChevronRight, Search, Clock } from '@/migration/compat/icons'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import {
  getMerchantInfo,
  getMerchantServices,
  getMerchantProducts,
  getMerchantReviews,
  addFavorite,
  removeFavorite,
  getFavorites,
  addToCart,
  type Service as ServiceType,
  type MerchantReview,
  type MerchantInfo,
  type Product
} from '@/api/user'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const error = ref(false)
const merchantInfo = ref<MerchantInfo | null>(null)
const services = ref<ServiceType[]>([])
const products = ref<Product[]>([])
const reviews = ref<MerchantReview[]>([])
const isFavorited = ref(false)

const activeTab = ref<'services' | 'products' | 'reviews'>('services')
const productTypeTab = ref<'all' | 'live_pet' | 'pet_supplies'>('all')

const merchantId = computed(() => {
  return Number(route.params.id)
})

const avgRating = computed(() => {
  if (reviews.value.length === 0) return merchantInfo.value?.rating || 0
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return (sum / reviews.value.length).toFixed(1)
})

const fetchMerchantInfo = async () => {
  if (!merchantId.value) {
    toast.error('店铺ID不存在')
    error.value = true
    return
  }

  loading.value = true
  error.value = false
  try {
    const [infoRes, servicesRes, productsRes, reviewsRes, favoritesRes] = await Promise.all([
      getMerchantInfo(merchantId.value),
      getMerchantServices(merchantId.value),
      getMerchantProducts(merchantId.value),
      getMerchantReviews(merchantId.value),
      getFavorites()
    ])

    merchantInfo.value = infoRes as unknown as MerchantInfo
    services.value = (servicesRes as unknown as ServiceType[]) || []
    products.value = (productsRes as unknown as Product[]) || []
    reviews.value = (reviewsRes as unknown as MerchantReview[]) || []

    const favoriteList = (favoritesRes as unknown as { merchantId: number }[]) || []
    isFavorited.value = favoriteList.some(f => f.merchantId === merchantId.value)
  } catch {
    error.value = true
    toast.error('获取店铺信息失败')
  } finally {
    loading.value = false
  }
}

const handleToggleFavorite = async () => {
  try {
    if (isFavorited.value) {
      await removeFavorite(merchantId.value)
      toast.success('已取消收藏')
      isFavorited.value = false
    } else {
      await addFavorite(merchantId.value)
      toast.success('收藏成功')
      isFavorited.value = true
    }
  } catch {
    toast.error('操作失败')
  }
}

const handleContact = () => {
  if (merchantInfo.value?.phone) {
    toast.success(`商家电话：${merchantInfo.value.phone}`)
  }
}

const handleBookService = (service: ServiceType) => {
  router.push(`/user/appointments/book?serviceId=${service.id}&merchantId=${merchantId.value}`)
}

const handleAddToCart = async (product: Product) => {
  try {
    await addToCart({ productId: product.id, quantity: 1 })
    toast.success('已加入购物车')
  } catch {
    toast.error('加入购物车失败')
  }
}

const handleBuyNow = (product: Product) => {
  router.push(`/user/product/detail/${product.id}`)
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDate = (date: string) => {
  if (!date) return ''
  const d = new Date(date)
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('zh-CN')
}

const handleRetry = () => {
  fetchMerchantInfo()
}

const filteredProducts = computed(() => {
  if (productTypeTab.value === 'all') return products.value
  return products.value.filter(p => p.type === productTypeTab.value)
})

const renderStars = (rating: number, size: 'sm' | 'md' = 'md') => {
  const stars = []
  const fullStars = Math.round(rating)
  const sizeClass = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'
  for (let i = 0; i < 5; i++) {
    stars.push(
      h(Star, { key: i, class: `${sizeClass} ${i < fullStars ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}` })
    )
  }
  return stars
}

onMounted(() => {
  fetchMerchantInfo()
})

    return { __jsx: () => (
<div className={"vs-b4rown user-shop max-w-[1200px] mx-auto px-5 py-5"}>{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"} /></div>) : ((error.value || !merchantInfo.value ? (<div className={"flex flex-col items-center justify-center py-20 text-gray-400 gap-4"}><Package className={"h-16 w-16 text-gray-300"} />
<span >{error.value ? '获取店铺信息失败' : '店铺不存在'}</span>
{error.value ? (<Button onClick={handleRetry}>重新加载</Button>) : null}</div>) : (<><Card className={"shop-header-card mb-5"}><CardContent className={"p-6"}><div className={"shop-header flex items-start gap-6 flex-wrap"}><div className={"shop-avatar flex-shrink-0"}>{merchantInfo.value?.logo ? (<img className={"w-[100px] h-[100px] rounded-full object-cover border-2 border-gray-200"} src={merchantInfo.value?.logo} alt={merchantInfo.value?.name} />) : (<Avatar className={"w-[100px] h-[100px] bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"}>{merchantInfo.value?.name?.charAt(0)}</Avatar>)}
null</div>
<div className={"shop-info flex-1 min-w-[200px]"}><h1 className={"shop-name text-2xl font-bold text-gray-800 m-0 mb-3"}>{merchantInfo.value?.name}</h1>
<div className={"shop-meta flex flex-col gap-2 mb-3"}><div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><MapPin className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.address || '暂无地址'}</span></div>
<div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><Phone className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.phone || '暂无电话'}</span></div></div>
<div className={"shop-rating flex items-center gap-2 mb-3"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"text-sm font-medium text-gray-700"}>{avgRating.value}
 分</span>
<span className={"review-count text-sm text-gray-400"}>(
{reviews.value?.length}
 条评价)</span></div>
{merchantInfo.value?.description ? (<p className={"shop-desc text-sm text-gray-600 leading-relaxed m-0"}>{merchantInfo.value?.description}</p>) : null}</div>
<div className={"shop-actions flex flex-col gap-3 flex-shrink-0"}><Button variant={isFavorited.value ? 'default' : 'outline'} onClick={handleToggleFavorite} className={cn("flex items-center gap-2", isFavorited.value ? 'bg-amber-500 hover:bg-amber-600' : '')}><Star className={cn("", ['h-4 w-4', { 'fill-amber-400 text-amber-400': isFavorited.value }])} />
 
{isFavorited.value ? '已收藏' : '收藏店铺'}</Button>
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={handleContact}><Phone className={"h-4 w-4"} />
 联系商家 </Button></div></div></CardContent></Card>
<Card className={"shop-content-card"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'services' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'services' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Wrench className={"h-4 w-4"} />
 服务列表 </button>
<button onClick={(e) => { activeTab.value = 'products' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'products' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Package className={"h-4 w-4"} />
 商品列表 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><MessageSquare className={"h-4 w-4"} />
 用户评价 (
{reviews.value?.length}
) </button></div></div>
<div className={"content-section p-5 min-h-[300px]"}><>{services.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Wrench className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无服务</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(services.value)?.map((service) => (<Card className={"service-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer"} key={service.id} onClick={(e) => { handleBookService(service) }}><CardContent className={"p-0"}><div className={"service-image h-[120px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white"}><Wrench className={"h-12 w-12"} /></div>
<div className={"service-info p-4"}><h3 className={"service-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{service.name}</h3>
<p className={"service-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{service.description || '暂无描述'}</p>
<div className={"service-meta flex justify-between items-center mb-3"}><span className={"service-price text-lg font-bold text-red-500"}>{formatPrice(service.price)}</span>
<span className={"service-duration text-xs text-gray-400 flex items-center gap-1"}><Clock className={"h-3 w-3"} />
 
{service.duration || 60}
分钟 </span></div>
<Button className={"w-full"} size={"sm"}>立即预约</Button></div></CardContent></Card>))}</div>)}
null</>
<><div className={"product-type-tabs mb-4 flex gap-2"}>{([
                    { value: 'all', label: '全部' },
                    { value: 'live_pet', label: '活体宠物' },
                    { value: 'pet_supplies', label: '宠物用品' }
                  ])?.map((tab) => (<button key={tab.value} onClick={(e) => { productTypeTab.value = tab.value as any }} className={cn("", [
                    'px-4 py-2 text-sm rounded-full border transition-all',
                    productTypeTab.value === tab.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                  ])}>{tab.label}</button>))}</div>
{filteredProducts.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Package className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无商品</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(filteredProducts.value)?.map((product) => (<Card className={"product-card overflow-hidden hover:shadow-md transition-shadow"} key={product.id}><CardContent className={"p-0"}><div className={"product-image-wrapper relative overflow-hidden rounded-t-lg"}><img className={"product-image w-full h-[140px] object-cover"} src={product.image || 'https://via.placeholder.com/200x200'} alt={product.name} />
{product.type ? (<ProductTypeTag className={"absolute top-2 right-2"} type={product.type} />) : null}</div>
<div className={"product-info p-4"}><h3 className={"product-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{product.name}</h3>
<p className={"product-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{product.description || '暂无描述'}</p>
<div className={"product-meta flex justify-between items-center mb-3"}><span className={"product-price text-lg font-bold text-red-500"}>{formatPrice(product.price)}</span>
<span className={"product-stock text-xs text-gray-400"}>库存: 
{product.stock}</span></div>
<div className={"product-actions flex gap-2"}><Button className={"flex items-center gap-1 flex-1"} variant={"outline"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleAddToCart(product) }}><ShoppingCart className={"h-3 w-3"} />
 加入购物车 </Button>
<Button className={"flex-1"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleBuyNow(product) }}>{product.stock === 0 ? '缺货' : '立即购买'}</Button></div></div></CardContent></Card>))}</div>)}
null</>
<><div className={"rating-summary flex items-center gap-4 p-5 bg-gray-50 rounded-lg mb-5"}><div className={"rating-score text-5xl font-bold text-amber-500"}>{avgRating.value}</div>
<div className={"rating-info flex flex-col gap-1"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"total-reviews text-sm text-gray-400"}>{reviews.value?.length}
 条评价</span></div></div>
{reviews.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><MessageSquare className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无评价</p></div>) : (<div className={"review-list flex flex-col gap-4"}>{(reviews.value)?.map((review) => (<div className={"review-item p-4 border border-gray-200 rounded-lg"} key={review.id}><div className={"review-header flex items-center gap-3 mb-3"}><Avatar className={"bg-gradient-to-br from-indigo-500 to-purple-600 text-white w-10 h-10"}>{review.userName?.charAt(0) || 'U'}</Avatar>
<div className={"review-user-info flex flex-col gap-1 flex-1"}><span className={"review-username font-medium text-gray-800"}>{review.userName}</span>
<div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-3 w-3', i < review.rating ? 'text-red-400 fill-red-400' : 'text-gray-300'])} />))}</div></div>
<span className={"review-time text-xs text-gray-400"}>{formatDate(review.createTime)}</span></div>
<div className={"review-content text-sm text-gray-600 leading-relaxed pl-[52px]"}>{review.content}</div></div>))}</div>)}
null</></div></CardContent></Card></>)))}
{error.value || !merchantInfo.value ? (<div className={"flex flex-col items-center justify-center py-20 text-gray-400 gap-4"}><Package className={"h-16 w-16 text-gray-300"} />
<span >{error.value ? '获取店铺信息失败' : '店铺不存在'}</span>
{error.value ? (<Button onClick={handleRetry}>重新加载</Button>) : null}</div>) : (<><Card className={"shop-header-card mb-5"}><CardContent className={"p-6"}><div className={"shop-header flex items-start gap-6 flex-wrap"}><div className={"shop-avatar flex-shrink-0"}>{merchantInfo.value?.logo ? (<img className={"w-[100px] h-[100px] rounded-full object-cover border-2 border-gray-200"} src={merchantInfo.value?.logo} alt={merchantInfo.value?.name} />) : (<Avatar className={"w-[100px] h-[100px] bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"}>{merchantInfo.value?.name?.charAt(0)}</Avatar>)}
null</div>
<div className={"shop-info flex-1 min-w-[200px]"}><h1 className={"shop-name text-2xl font-bold text-gray-800 m-0 mb-3"}>{merchantInfo.value?.name}</h1>
<div className={"shop-meta flex flex-col gap-2 mb-3"}><div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><MapPin className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.address || '暂无地址'}</span></div>
<div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><Phone className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.phone || '暂无电话'}</span></div></div>
<div className={"shop-rating flex items-center gap-2 mb-3"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"text-sm font-medium text-gray-700"}>{avgRating.value}
 分</span>
<span className={"review-count text-sm text-gray-400"}>(
{reviews.value?.length}
 条评价)</span></div>
{merchantInfo.value?.description ? (<p className={"shop-desc text-sm text-gray-600 leading-relaxed m-0"}>{merchantInfo.value?.description}</p>) : null}</div>
<div className={"shop-actions flex flex-col gap-3 flex-shrink-0"}><Button variant={isFavorited.value ? 'default' : 'outline'} onClick={handleToggleFavorite} className={cn("flex items-center gap-2", isFavorited.value ? 'bg-amber-500 hover:bg-amber-600' : '')}><Star className={cn("", ['h-4 w-4', { 'fill-amber-400 text-amber-400': isFavorited.value }])} />
 
{isFavorited.value ? '已收藏' : '收藏店铺'}</Button>
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={handleContact}><Phone className={"h-4 w-4"} />
 联系商家 </Button></div></div></CardContent></Card>
<Card className={"shop-content-card"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'services' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'services' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Wrench className={"h-4 w-4"} />
 服务列表 </button>
<button onClick={(e) => { activeTab.value = 'products' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'products' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Package className={"h-4 w-4"} />
 商品列表 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><MessageSquare className={"h-4 w-4"} />
 用户评价 (
{reviews.value?.length}
) </button></div></div>
<div className={"content-section p-5 min-h-[300px]"}><>{services.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Wrench className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无服务</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(services.value)?.map((service) => (<Card className={"service-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer"} key={service.id} onClick={(e) => { handleBookService(service) }}><CardContent className={"p-0"}><div className={"service-image h-[120px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white"}><Wrench className={"h-12 w-12"} /></div>
<div className={"service-info p-4"}><h3 className={"service-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{service.name}</h3>
<p className={"service-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{service.description || '暂无描述'}</p>
<div className={"service-meta flex justify-between items-center mb-3"}><span className={"service-price text-lg font-bold text-red-500"}>{formatPrice(service.price)}</span>
<span className={"service-duration text-xs text-gray-400 flex items-center gap-1"}><Clock className={"h-3 w-3"} />
 
{service.duration || 60}
分钟 </span></div>
<Button className={"w-full"} size={"sm"}>立即预约</Button></div></CardContent></Card>))}</div>)}
null</>
<><div className={"product-type-tabs mb-4 flex gap-2"}>{([
                    { value: 'all', label: '全部' },
                    { value: 'live_pet', label: '活体宠物' },
                    { value: 'pet_supplies', label: '宠物用品' }
                  ])?.map((tab) => (<button key={tab.value} onClick={(e) => { productTypeTab.value = tab.value as any }} className={cn("", [
                    'px-4 py-2 text-sm rounded-full border transition-all',
                    productTypeTab.value === tab.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                  ])}>{tab.label}</button>))}</div>
{filteredProducts.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Package className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无商品</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(filteredProducts.value)?.map((product) => (<Card className={"product-card overflow-hidden hover:shadow-md transition-shadow"} key={product.id}><CardContent className={"p-0"}><div className={"product-image-wrapper relative overflow-hidden rounded-t-lg"}><img className={"product-image w-full h-[140px] object-cover"} src={product.image || 'https://via.placeholder.com/200x200'} alt={product.name} />
{product.type ? (<ProductTypeTag className={"absolute top-2 right-2"} type={product.type} />) : null}</div>
<div className={"product-info p-4"}><h3 className={"product-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{product.name}</h3>
<p className={"product-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{product.description || '暂无描述'}</p>
<div className={"product-meta flex justify-between items-center mb-3"}><span className={"product-price text-lg font-bold text-red-500"}>{formatPrice(product.price)}</span>
<span className={"product-stock text-xs text-gray-400"}>库存: 
{product.stock}</span></div>
<div className={"product-actions flex gap-2"}><Button className={"flex items-center gap-1 flex-1"} variant={"outline"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleAddToCart(product) }}><ShoppingCart className={"h-3 w-3"} />
 加入购物车 </Button>
<Button className={"flex-1"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleBuyNow(product) }}>{product.stock === 0 ? '缺货' : '立即购买'}</Button></div></div></CardContent></Card>))}</div>)}
null</>
<><div className={"rating-summary flex items-center gap-4 p-5 bg-gray-50 rounded-lg mb-5"}><div className={"rating-score text-5xl font-bold text-amber-500"}>{avgRating.value}</div>
<div className={"rating-info flex flex-col gap-1"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"total-reviews text-sm text-gray-400"}>{reviews.value?.length}
 条评价</span></div></div>
{reviews.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><MessageSquare className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无评价</p></div>) : (<div className={"review-list flex flex-col gap-4"}>{(reviews.value)?.map((review) => (<div className={"review-item p-4 border border-gray-200 rounded-lg"} key={review.id}><div className={"review-header flex items-center gap-3 mb-3"}><Avatar className={"bg-gradient-to-br from-indigo-500 to-purple-600 text-white w-10 h-10"}>{review.userName?.charAt(0) || 'U'}</Avatar>
<div className={"review-user-info flex flex-col gap-1 flex-1"}><span className={"review-username font-medium text-gray-800"}>{review.userName}</span>
<div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-3 w-3', i < review.rating ? 'text-red-400 fill-red-400' : 'text-gray-300'])} />))}</div></div>
<span className={"review-time text-xs text-gray-400"}>{formatDate(review.createTime)}</span></div>
<div className={"review-content text-sm text-gray-600 leading-relaxed pl-[52px]"}>{review.content}</div></div>))}</div>)}
null</></div></CardContent></Card></>)}
<><Card className={"shop-header-card mb-5"}><CardContent className={"p-6"}><div className={"shop-header flex items-start gap-6 flex-wrap"}><div className={"shop-avatar flex-shrink-0"}>{merchantInfo.value?.logo ? (<img className={"w-[100px] h-[100px] rounded-full object-cover border-2 border-gray-200"} src={merchantInfo.value?.logo} alt={merchantInfo.value?.name} />) : (<Avatar className={"w-[100px] h-[100px] bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"}>{merchantInfo.value?.name?.charAt(0)}</Avatar>)}
null</div>
<div className={"shop-info flex-1 min-w-[200px]"}><h1 className={"shop-name text-2xl font-bold text-gray-800 m-0 mb-3"}>{merchantInfo.value?.name}</h1>
<div className={"shop-meta flex flex-col gap-2 mb-3"}><div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><MapPin className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.address || '暂无地址'}</span></div>
<div className={"meta-item flex items-center gap-2 text-gray-600 text-sm"}><Phone className={"h-4 w-4 text-gray-400"} />
<span >{merchantInfo.value?.phone || '暂无电话'}</span></div></div>
<div className={"shop-rating flex items-center gap-2 mb-3"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"text-sm font-medium text-gray-700"}>{avgRating.value}
 分</span>
<span className={"review-count text-sm text-gray-400"}>(
{reviews.value?.length}
 条评价)</span></div>
{merchantInfo.value?.description ? (<p className={"shop-desc text-sm text-gray-600 leading-relaxed m-0"}>{merchantInfo.value?.description}</p>) : null}</div>
<div className={"shop-actions flex flex-col gap-3 flex-shrink-0"}><Button variant={isFavorited.value ? 'default' : 'outline'} onClick={handleToggleFavorite} className={cn("flex items-center gap-2", isFavorited.value ? 'bg-amber-500 hover:bg-amber-600' : '')}><Star className={cn("", ['h-4 w-4', { 'fill-amber-400 text-amber-400': isFavorited.value }])} />
 
{isFavorited.value ? '已收藏' : '收藏店铺'}</Button>
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={handleContact}><Phone className={"h-4 w-4"} />
 联系商家 </Button></div></div></CardContent></Card>
<Card className={"shop-content-card"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'services' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'services' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Wrench className={"h-4 w-4"} />
 服务列表 </button>
<button onClick={(e) => { activeTab.value = 'products' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'products' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><Package className={"h-4 w-4"} />
 商品列表 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", [
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ])}><MessageSquare className={"h-4 w-4"} />
 用户评价 (
{reviews.value?.length}
) </button></div></div>
<div className={"content-section p-5 min-h-[300px]"}><>{services.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Wrench className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无服务</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(services.value)?.map((service) => (<Card className={"service-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer"} key={service.id} onClick={(e) => { handleBookService(service) }}><CardContent className={"p-0"}><div className={"service-image h-[120px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white"}><Wrench className={"h-12 w-12"} /></div>
<div className={"service-info p-4"}><h3 className={"service-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{service.name}</h3>
<p className={"service-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{service.description || '暂无描述'}</p>
<div className={"service-meta flex justify-between items-center mb-3"}><span className={"service-price text-lg font-bold text-red-500"}>{formatPrice(service.price)}</span>
<span className={"service-duration text-xs text-gray-400 flex items-center gap-1"}><Clock className={"h-3 w-3"} />
 
{service.duration || 60}
分钟 </span></div>
<Button className={"w-full"} size={"sm"}>立即预约</Button></div></CardContent></Card>))}</div>)}
null</>
<><div className={"product-type-tabs mb-4 flex gap-2"}>{([
                    { value: 'all', label: '全部' },
                    { value: 'live_pet', label: '活体宠物' },
                    { value: 'pet_supplies', label: '宠物用品' }
                  ])?.map((tab) => (<button key={tab.value} onClick={(e) => { productTypeTab.value = tab.value as any }} className={cn("", [
                    'px-4 py-2 text-sm rounded-full border transition-all',
                    productTypeTab.value === tab.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                  ])}>{tab.label}</button>))}</div>
{filteredProducts.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><Package className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无商品</p></div>) : (<div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"}>{(filteredProducts.value)?.map((product) => (<Card className={"product-card overflow-hidden hover:shadow-md transition-shadow"} key={product.id}><CardContent className={"p-0"}><div className={"product-image-wrapper relative overflow-hidden rounded-t-lg"}><img className={"product-image w-full h-[140px] object-cover"} src={product.image || 'https://via.placeholder.com/200x200'} alt={product.name} />
{product.type ? (<ProductTypeTag className={"absolute top-2 right-2"} type={product.type} />) : null}</div>
<div className={"product-info p-4"}><h3 className={"product-name text-base font-medium text-gray-800 m-0 mb-2 truncate"}>{product.name}</h3>
<p className={"product-desc text-xs text-gray-400 m-0 mb-3 truncate"}>{product.description || '暂无描述'}</p>
<div className={"product-meta flex justify-between items-center mb-3"}><span className={"product-price text-lg font-bold text-red-500"}>{formatPrice(product.price)}</span>
<span className={"product-stock text-xs text-gray-400"}>库存: 
{product.stock}</span></div>
<div className={"product-actions flex gap-2"}><Button className={"flex items-center gap-1 flex-1"} variant={"outline"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleAddToCart(product) }}><ShoppingCart className={"h-3 w-3"} />
 加入购物车 </Button>
<Button className={"flex-1"} size={"sm"} disabled={product.stock === 0} onClick={(e) => { handleBuyNow(product) }}>{product.stock === 0 ? '缺货' : '立即购买'}</Button></div></div></CardContent></Card>))}</div>)}
null</>
<><div className={"rating-summary flex items-center gap-4 p-5 bg-gray-50 rounded-lg mb-5"}><div className={"rating-score text-5xl font-bold text-amber-500"}>{avgRating.value}</div>
<div className={"rating-info flex flex-col gap-1"}><div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-4 w-4', i < Number(avgRating.value) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"total-reviews text-sm text-gray-400"}>{reviews.value?.length}
 条评价</span></div></div>
{reviews.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-gray-400"}><MessageSquare className={"h-12 w-12 mb-3 text-gray-300"} />
<p >暂无评价</p></div>) : (<div className={"review-list flex flex-col gap-4"}>{(reviews.value)?.map((review) => (<div className={"review-item p-4 border border-gray-200 rounded-lg"} key={review.id}><div className={"review-header flex items-center gap-3 mb-3"}><Avatar className={"bg-gradient-to-br from-indigo-500 to-purple-600 text-white w-10 h-10"}>{review.userName?.charAt(0) || 'U'}</Avatar>
<div className={"review-user-info flex flex-col gap-1 flex-1"}><span className={"review-username font-medium text-gray-800"}>{review.userName}</span>
<div className={"flex items-center gap-0.5"}>{(5)?.map((_, i) => (<DynamicComponent key={i} is={Star} className={cn("", ['h-3 w-3', i < review.rating ? 'text-red-400 fill-red-400' : 'text-gray-300'])} />))}</div></div>
<span className={"review-time text-xs text-gray-400"}>{formatDate(review.createTime)}</span></div>
<div className={"review-content text-sm text-gray-600 leading-relaxed pl-[52px]"}>{review.content}</div></div>))}</div>)}
null</></div></CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}
