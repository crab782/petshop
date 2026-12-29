// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/product-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ShoppingCart, Star, User, Phone, MapPin, Clock, FileCheck, Upload, ChevronRight, Minus, Plus, AlertTriangle } from '@/migration/compat/icons'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { ImageGallery } from '@/components/business/ImageGallery'
import { VideoPlayer } from '@/components/business/VideoPlayer'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  getProductById,
  addToCart,
  createOrder,
  getAddresses,
  getMerchantInfo,
  getProductReviews,
  addProductFavorite,
  removeProductFavorite,
  checkProductFavorite,
  type Product,
  type Review
} from '@/api/user'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const product = ref<Product | null>(null)
const merchant = ref<any>(null)
const quantity = ref(1)
const activeTab = ref('description')
const addresses = ref<any[]>([])
const selectedAddressId = ref<number | null>(null)
const buyDialogVisible = ref(false)
const reviews = ref<Review[]>([])
const isFavorited = ref(false)
const favoriteLoading = ref(false)

const selectedSpec = ref('')
const selectedSize = ref('')
const customFieldValue = ref('')
const prescriptionImage = ref('')
const prescriptionUploading = ref(false)

const specs = ref([
  { label: '默认规格', value: 'default' },
  { label: '大号', value: 'large' },
  { label: '小号', value: 'small' }
])

const isLivePet = computed(() => product.value?.type === 'live_pet')
const isNearExpiry = computed(() => product.value?.isNearExpiry)
const isPrescriptionRequired = computed(() => product.value?.prescriptionRequired)
const hasSizeOptions = computed(() => {
  return product.value?.sizeOptions && JSON.parse(product.value.sizeOptions || '[]').length > 0
})
const hasCustomFields = computed(() => {
  return product.value?.customFields && JSON.parse(product.value.customFields || '[]').length > 0
})
const sizeOptions = computed(() => {
  if (!product.value?.sizeOptions) return []
  try {
    return JSON.parse(product.value.sizeOptions)
  } catch {
    return []
  }
})
const customFields = computed(() => {
  if (!product.value?.customFields) return []
  try {
    return JSON.parse(product.value.customFields)
  } catch {
    return []
  }
})

const filteredActualPhotos = computed(() => {
  if (!product.value?.actualPhotos) return []
  const photos = product.value.actualPhotos
  if (typeof photos === 'string') {
    try {
      const parsed = JSON.parse(photos)
      return Array.isArray(parsed) ? parsed.filter((p: string) => p && p.trim() !== '') : []
    } catch {
      return []
    }
  }
  return Array.isArray(photos) ? photos.filter((p: string) => p && p.trim() !== '') : []
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0
  const sum = reviews.value.reduce((acc, r) => acc + (r.rating || 0), 0)
  return (sum / reviews.value.length).toFixed(1)
})

const canPurchase = computed(() => {
  if (!product.value || product.value.stock <= 0) return false
  if (isPrescriptionRequired.value && !prescriptionImage.value) return false
  if (hasCustomFields.value && !customFieldValue.value) return false
  return true
})

const purchaseButtonText = computed(() => {
  if (!product.value || product.value.stock <= 0) return '缺货'
  if (isPrescriptionRequired.value && !prescriptionImage.value) return '请上传处方'
  if (hasCustomFields.value && !customFieldValue.value) return '请填写定制信息'
  return '立即购买'
})

const fetchProduct = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    toast.error('无效的商品 ID')
    return
  }
  loading.value = true
  try {
    const res = await getProductById(id)
    product.value = res
    if (product.value.stock > 0) {
      quantity.value = 1
    }
    if (product.value.merchantId) {
      fetchMerchantInfo(product.value.merchantId)
    }
    fetchProductReviews(id)
    checkFavoriteStatus(id)
  } catch {
    toast.error('获取商品详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchantInfo = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    merchant.value = res
  } catch {
    merchant.value = null
  }
}

const fetchProductReviews = async (productId: number) => {
  try {
    const res = await getProductReviews(productId)
    reviews.value = res || []
  } catch {
    reviews.value = []
  }
}

const checkFavoriteStatus = async (productId: number) => {
  try {
    const res = await checkProductFavorite(productId)
    isFavorited.value = (res as any)?.isFavorited || false
  } catch {
    isFavorited.value = false
  }
}

const fetchAddresses = async () => {
  try {
    const res = await getAddresses()
    addresses.value = res || []
    if (addresses.value.length > 0) {
      selectedAddressId.value = addresses.value[0].id
    }
  } catch {
    addresses.value = []
  }
}

const handleAddToCart = async () => {
  if (!product.value) return
  if (!canPurchase.value) {
    toast.warning(purchaseButtonText.value)
    return
  }
  try {
    await addToCart({ productId: product.value.id, quantity: quantity.value })
    toast.success('已加入购物车')
  } catch {
    toast.error('加入购物车失败')
  }
}

const handleBuyNow = () => {
  if (!canPurchase.value) {
    toast.warning(purchaseButtonText.value)
    return
  }
  fetchAddresses()
  buyDialogVisible.value = true
}

const handleCreateOrder = async () => {
  if (!product.value || !selectedAddressId.value) {
    toast.warning('请选择收货地址')
    return
  }
  try {
    await createOrder({
      productId: product.value.id,
      addressId: selectedAddressId.value,
      quantity: quantity.value
    })
    toast.success('订单创建成功')
    buyDialogVisible.value = false
    router.push('/user/orders')
  } catch {
    toast.error('创建订单失败')
  }
}

const handleToggleFavorite = async () => {
  if (!product.value) return
  favoriteLoading.value = true
  try {
    if (isFavorited.value) {
      await removeProductFavorite(product.value.id)
      isFavorited.value = false
      toast.success('已取消收藏')
    } else {
      await addProductFavorite(product.value.id)
      isFavorited.value = true
      toast.success('收藏成功')
    }
  } catch {
    toast.error('操作失败')
  } finally {
    favoriteLoading.value = false
  }
}

const handlePrescriptionUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    toast.error('图片大小不能超过 5MB')
    return
  }

  prescriptionUploading.value = true
  try {
    const reader = new FileReader()
    reader.onload = (e) => {
      prescriptionImage.value = e.target?.result as string
      prescriptionUploading.value = false
      toast.success('处方上传成功')
    }
    reader.readAsDataURL(file)
  } catch {
    prescriptionUploading.value = false
    toast.error('处方上传失败')
  }
}

const getStarArray = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

const getCategoryPath = () => {
  if (!product.value?.category) return []
  return product.value.category.split('>')
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const increaseQuantity = () => {
  if (product.value && quantity.value < product.value.stock) {
    quantity.value++
  }
}

onMounted(() => {
  fetchProduct()
})

    return { __jsx: () => (
<div className={"vs-8ekoq max-w-[1200px] mx-auto"}><nav className={"flex items-center gap-2 text-sm text-gray-500 mb-5"}><router-link className={"hover:text-primary"} to={"/user/shop"}>宠物商店</router-link>
<ChevronRight className={"w-4 h-4"} />
{(getCategoryPath())?.map((category, index) => (<><span >{category}</span>
<ChevronRight className={"w-4 h-4"} /></>))}
<span className={"text-gray-800"}>商品详情</span></nav>
<Card className={"overflow-hidden"}><CardContent className={"p-5"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<Card className={"mt-5"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'description' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab.value === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}> 商品介绍 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}> 评价列表 </button></div></div>
<div className={"p-5"}><div className={"live-pet-detail"}><div className={"border-l-4 border-primary pl-4 mb-6"}><h3 className={"text-base font-medium text-gray-800 mb-2"}>基本信息</h3></div>
<div className={"grid grid-cols-2 gap-4 mb-6"}><div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>品种:</span>
<span className={"text-gray-800"}>{product.value?.petBreed}</span></div>
<div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>性别:</span>
<span className={"text-gray-800"}>{product.value?.petGender === 'male' ? '公' : '母'}</span></div>
<div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>出生日期:</span>
<span className={"text-gray-800"}>{product.value?.birthDate}</span></div>
<div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>体重:</span>
<span className={"text-gray-800"}>{product.value?.weight}
 kg</span></div>
<div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>毛色:</span>
<span className={"text-gray-800"}>{product.value?.coatColor}</span></div>
<div className={"flex gap-2"}><span className={"text-gray-400 font-bold whitespace-nowrap"}>花纹:</span>
<span className={"text-gray-800"}>{product.value?.coatPattern}</span></div></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>品相描述</h3></div>
<p className={"text-gray-600 leading-relaxed"}>{product.value?.appearanceDescription}</p></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>血统等级</h3></div>
<p className={"text-gray-600 leading-relaxed"}>{product.value?.bloodlineGrade}</p></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>父母信息</h3></div>
<p className={"text-gray-600 leading-relaxed"}>{product.value?.parentInfo}</p></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>健康记录</h3></div>
<div className={"mb-4"}><h4 className={"text-sm font-bold text-gray-800 mb-2"}>疫苗记录</h4>
<p className={"text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400"}>{product.value?.vaccinationRecords}</p></div>
<div className={"mb-4"}><h4 className={"text-sm font-bold text-gray-800 mb-2"}>驱虫记录</h4>
<p className={"text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400"}>{product.value?.dewormingRecords}</p></div>
<div className={"mb-4"}><h4 className={"text-sm font-bold text-gray-800 mb-2"}>检疫证明</h4>
<p className={"text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400"}>{product.value?.quarantineCertificate}</p></div>
<div className={"mb-4"}><h4 className={"text-sm font-bold text-gray-800 mb-2"}>芯片编号</h4>
<p className={"text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400"}>{product.value?.chipNumber}</p></div>
<div className={"mb-4"}><h4 className={"text-sm font-bold text-gray-800 mb-2"}>是否绝育</h4>
<p className={"text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400"}>{product.value?.neutered ? '已绝育' : '未绝育'}</p></div></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>实拍图片</h3></div>
<ImageGallery images={filteredActualPhotos.value} /></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>短视频</h3></div>
<VideoPlayer videoUrl={product.value?.shortVideoUrl} /></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>详细介绍</h3></div>
<div className={"text-gray-600 leading-relaxed whitespace-pre-wrap break-words"}>{product.value?.detailedDescription}</div></div>
<div className={"mb-6"}><div className={"border-l-4 border-primary pl-4 mb-3"}><h3 className={"text-base font-medium text-gray-800"}>交付方式</h3></div>
<p className={"text-gray-600 leading-relaxed"}>{product.value?.deliveryMethod === 'logistics' ? '物流配送' : '到店自提'}</p></div></div>
null</div>
null</CardContent></Card>
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >确认订单</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"bg-gray-50 rounded-lg p-4 mb-4"}><div className={"flex justify-between py-2"}><span className={"text-gray-400"}>商品</span>
<span className={"font-medium text-gray-800"}>{product.value?.name}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>规格</span>
<span className={"font-medium text-gray-800"}>{selectedSize.value}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>定制信息</span>
<span className={"font-medium text-gray-800"}>{customFieldValue.value}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>购买数量</span>
<span className={"font-medium text-gray-800"}>{quantity.value}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>单价</span>
<span className={"font-medium text-gray-800"}>¥
{product.value?.price}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>总价</span>
<span className={"text-red-500 text-lg font-bold"}>¥
{((product.value?.price || 0) * quantity.value).toFixed(2)}</span></div></div>
<div className={"space-y-3"}><label className={"text-sm font-medium text-gray-700"}>收货地址 
<span className={"text-red-500"}>*</span></label>
<Select placeholder={"请选择收货地址"}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择收货地址"} /></SelectTrigger>
<SelectContent >{(addresses.value)?.map((addr) => (<SelectItem key={addr.id} value={addr.id}>{addr.contactName}
 
{addr.phone}
 
{addr.province}
{addr.city}
{addr.district}
{addr.detailAddress}</SelectItem>))}</SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { buyDialogVisible.value = false }}>取消</Button>
<Button onClick={handleCreateOrder}>确认下单</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
