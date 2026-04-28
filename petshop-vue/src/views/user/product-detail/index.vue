<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ShoppingCart, Star, User, Phone, MapPin, Clock, FileCheck, Upload, ChevronRight, Minus, Plus, AlertTriangle } from 'lucide-vue-next'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import ImageGallery from '@/components/ImageGallery.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import { Card, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Input from '@/components/ui/input/Input.vue'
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

const route = useRoute()
const router = useRouter()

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
</script>

<template>
  <div class="max-w-[1200px] mx-auto">
    <nav class="flex items-center gap-2 text-sm text-gray-500 mb-5">
      <router-link to="/user/shop" class="hover:text-primary">宠物商店</router-link>
      <ChevronRight class="w-4 h-4" />
      <template v-for="(category, index) in getCategoryPath()" :key="index">
        <span>{{ category }}</span>
        <ChevronRight class="w-4 h-4" />
      </template>
      <span class="text-gray-800">商品详情</span>
    </nav>

    <Card class="overflow-hidden">
      <CardContent class="p-5">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="product" class="product-content">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div class="md:col-span-5">
              <img
                :src="product.image || 'https://placeholder.com/400x400'"
                :alt="product.name"
                class="w-full h-[400px] object-cover rounded-lg cursor-pointer"
                @click="$router.push(`/user/product/${product.id}`)"
              />
            </div>
            <div class="md:col-span-7">
              <div class="product-info">
                <div class="flex justify-between items-start gap-4 mb-4">
                  <h2 class="text-2xl font-bold text-gray-800 m-0">{{ product.name }}</h2>
                  <div class="flex items-center gap-3">
                    <ProductTypeTag v-if="product.type" :type="product.type" />
                    <Button
                      :variant="isFavorited ? 'destructive' : 'outline'"
                      :loading="favoriteLoading"
                      @click="handleToggleFavorite"
                      class="flex items-center gap-2"
                    >
                      <Star :class="['w-4 h-4', { 'fill-current': isFavorited }]" />
                      {{ isFavorited ? '已收藏' : '收藏' }}
                    </Button>
                  </div>
                </div>

                <div v-if="isNearExpiry || isPrescriptionRequired || product?.secondHandCondition" class="flex flex-wrap gap-2 mb-4">
                  <Badge v-if="isNearExpiry" class="bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1">
                    <Clock class="w-3 h-3" />
                    临期商品
                  </Badge>
                  <Badge v-if="isPrescriptionRequired" class="bg-red-100 text-red-700 border-red-200">
                    处方商品
                  </Badge>
                  <Badge v-if="product?.secondHandCondition" class="bg-blue-100 text-blue-700 border-blue-200">
                    二手商品 - {{ product.secondHandCondition }}
                  </Badge>
                </div>

                <div class="flex items-center gap-5 mb-4">
                  <span class="text-red-500 text-3xl font-bold">¥{{ product.price }}</span>
                  <span :class="['text-sm', product.stock < 10 ? 'text-amber-500 font-bold' : 'text-gray-400']">
                    库存：{{ product.stock }}
                  </span>
                </div>

                <div v-if="reviews.length > 0" class="flex items-center gap-2 mb-4">
                  <div class="flex items-center gap-1">
                    <Star
                      v-for="(isFilled, index) in getStarArray(Math.round(Number(averageRating)))"
                      :key="index"
                      :class="['w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300']"
                    />
                  </div>
                  <span class="text-sm text-gray-400">({{ reviews.length }}条评价)</span>
                </div>

                <div v-if="merchant" class="bg-gray-50 rounded-lg p-4 mb-4">
                  <div class="flex items-center gap-2 mb-3">
                    <User class="w-4 h-4 text-gray-400" />
                    <span class="font-bold text-gray-800">{{ merchant.name || '未知商家' }}</span>
                  </div>
                  <div class="flex flex-col gap-2">
                    <div class="flex items-center gap-2 text-sm text-gray-600">
                      <Star class="w-4 h-4 text-gray-400" />
                      <span>评分：{{ merchant.rating || '暂无' }}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin class="w-4 h-4 text-gray-400" />
                      <span>{{ merchant.address || '暂无地址' }}</span>
                    </div>
                    <div class="flex items-center gap-2 text-sm text-gray-600">
                      <Phone class="w-4 h-4 text-gray-400" />
                      <span>{{ merchant.phone || '暂无联系方式' }}</span>
                    </div>
                  </div>
                </div>

                <p class="text-gray-600 text-sm leading-relaxed mb-6">{{ product.description || '暂无描述' }}</p>

                <div v-if="hasSizeOptions" class="flex items-center gap-3 mb-5">
                  <span class="text-gray-600 text-sm min-w-[60px]">尺码:</span>
                  <div class="flex gap-2">
                    <Button
                      v-for="size in sizeOptions"
                      :key="size"
                      :variant="selectedSize === size ? 'default' : 'outline'"
                      size="sm"
                      @click="selectedSize = size"
                    >
                      {{ size }}
                    </Button>
                  </div>
                </div>

                <div v-if="hasCustomFields" class="flex items-center gap-3 mb-5">
                  <span class="text-gray-600 text-sm min-w-[60px]">{{ customFields[0]?.label || '定制信息' }}:</span>
                  <Input
                    v-model="customFieldValue"
                    placeholder="请输入定制内容"
                    maxlength="50"
                    class="flex-1"
                  />
                </div>

                <div v-if="isPrescriptionRequired" class="mb-5">
                  <div class="flex items-start gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 mb-3">
                    <AlertTriangle class="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p class="font-medium mb-1">处方药提示</p>
                      <p class="text-sm">根据相关规定，购买处方药需要上传兽医处方。请上传清晰的处方照片或扫描件。</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      @change="handlePrescriptionUpload"
                      class="hidden"
                      id="prescription-upload"
                    />
                    <label for="prescription-upload">
                      <Button :loading="prescriptionUploading" variant="outline" class="flex items-center gap-2">
                        <Upload class="w-4 h-4" />
                        {{ prescriptionImage ? '重新上传处方' : '上传处方' }}
                      </Button>
                    </label>
                    <div v-if="prescriptionImage" class="ml-3">
                      <img
                        :src="prescriptionImage"
                        class="w-[150px] h-[150px] object-cover rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-3 mb-6">
                  <span class="text-gray-600 text-sm">数量:</span>
                  <div class="flex items-center border rounded-lg">
                    <button
                      type="button"
                      class="w-10 h-10 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                      :disabled="product.stock === 0 || quantity <= 1"
                      @click="decreaseQuantity"
                    >
                      <Minus class="w-4 h-4" />
                    </button>
                    <span class="w-16 text-center border-x">{{ quantity }}</span>
                    <button
                      type="button"
                      class="w-10 h-10 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                      :disabled="product.stock === 0 || quantity >= product.stock"
                      @click="increaseQuantity"
                    >
                      <Plus class="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div class="flex gap-4">
                  <Button
                    size="lg"
                    :disabled="!canPurchase"
                    @click="handleBuyNow"
                    class="flex-1"
                  >
                    {{ purchaseButtonText }}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    :disabled="!canPurchase"
                    @click="handleAddToCart"
                    class="flex items-center gap-2"
                  >
                    <ShoppingCart class="w-4 h-4" />
                    加入购物车
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="flex flex-col items-center justify-center py-20 text-gray-400">
          <p>商品不存在</p>
        </div>
      </CardContent>
    </Card>

    <Card class="mt-5">
      <CardContent class="p-0">
        <div class="border-b">
          <div class="flex">
            <button
              :class="['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700']"
              @click="activeTab = 'description'"
            >
              商品介绍
            </button>
            <button
              :class="['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700']"
              @click="activeTab = 'reviews'"
            >
              评价列表
            </button>
          </div>
        </div>

        <div v-if="activeTab === 'description'" class="p-5">
          <div v-if="isLivePet" class="live-pet-detail">
            <div class="border-l-4 border-primary pl-4 mb-6">
              <h3 class="text-base font-medium text-gray-800 mb-2">基本信息</h3>
            </div>
            <div class="grid grid-cols-2 gap-4 mb-6">
              <div v-if="product.petBreed" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">品种:</span>
                <span class="text-gray-800">{{ product.petBreed }}</span>
              </div>
              <div v-if="product.petGender" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">性别:</span>
                <span class="text-gray-800">{{ product.petGender === 'male' ? '公' : '母' }}</span>
              </div>
              <div v-if="product.birthDate" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">出生日期:</span>
                <span class="text-gray-800">{{ product.birthDate }}</span>
              </div>
              <div v-if="product.weight !== undefined && product.weight !== null" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">体重:</span>
                <span class="text-gray-800">{{ product.weight }} kg</span>
              </div>
              <div v-if="product.coatColor" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">毛色:</span>
                <span class="text-gray-800">{{ product.coatColor }}</span>
              </div>
              <div v-if="product.coatPattern" class="flex gap-2">
                <span class="text-gray-400 font-bold whitespace-nowrap">花纹:</span>
                <span class="text-gray-800">{{ product.coatPattern }}</span>
              </div>
            </div>

            <div v-if="product.appearanceDescription" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">品相描述</h3>
              </div>
              <p class="text-gray-600 leading-relaxed">{{ product.appearanceDescription }}</p>
            </div>

            <div v-if="product.bloodlineGrade" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">血统等级</h3>
              </div>
              <p class="text-gray-600 leading-relaxed">{{ product.bloodlineGrade }}</p>
            </div>

            <div v-if="product.parentInfo" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">父母信息</h3>
              </div>
              <p class="text-gray-600 leading-relaxed">{{ product.parentInfo }}</p>
            </div>

            <div class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">健康记录</h3>
              </div>
              <div v-if="product.vaccinationRecords" class="mb-4">
                <h4 class="text-sm font-bold text-gray-800 mb-2">疫苗记录</h4>
                <p class="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{{ product.vaccinationRecords }}</p>
              </div>
              <div v-if="product.dewormingRecords" class="mb-4">
                <h4 class="text-sm font-bold text-gray-800 mb-2">驱虫记录</h4>
                <p class="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{{ product.dewormingRecords }}</p>
              </div>
              <div v-if="product.quarantineCertificate" class="mb-4">
                <h4 class="text-sm font-bold text-gray-800 mb-2">检疫证明</h4>
                <p class="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{{ product.quarantineCertificate }}</p>
              </div>
              <div v-if="product.chipNumber" class="mb-4">
                <h4 class="text-sm font-bold text-gray-800 mb-2">芯片编号</h4>
                <p class="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{{ product.chipNumber }}</p>
              </div>
              <div v-if="product.neutered !== undefined" class="mb-4">
                <h4 class="text-sm font-bold text-gray-800 mb-2">是否绝育</h4>
                <p class="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{{ product.neutered ? '已绝育' : '未绝育' }}</p>
              </div>
            </div>

            <div v-if="filteredActualPhotos.length > 0" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">实拍图片</h3>
              </div>
              <ImageGallery :images="filteredActualPhotos" />
            </div>

            <div v-if="product.shortVideoUrl" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">短视频</h3>
              </div>
              <VideoPlayer :video-url="product.shortVideoUrl" />
            </div>

            <div v-if="product.detailedDescription" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">详细介绍</h3>
              </div>
              <div class="text-gray-600 leading-relaxed whitespace-pre-wrap break-words">{{ product.detailedDescription }}</div>
            </div>

            <div v-if="product.deliveryMethod" class="mb-6">
              <div class="border-l-4 border-primary pl-4 mb-3">
                <h3 class="text-base font-medium text-gray-800">交付方式</h3>
              </div>
              <p class="text-gray-600 leading-relaxed">{{ product.deliveryMethod === 'logistics' ? '物流配送' : '到店自提' }}</p>
            </div>
          </div>

          <div v-else class="text-gray-600 leading-relaxed">
            <p>{{ product?.description || '暂无商品介绍' }}</p>
          </div>
        </div>

        <div v-else class="p-5">
          <div v-if="reviews.length > 0">
            <div class="flex items-center gap-4 mb-4">
              <div class="text-5xl font-bold text-red-500">{{ averageRating }}</div>
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-1">
                  <Star
                    v-for="(isFilled, index) in getStarArray(Math.round(Number(averageRating)))"
                    :key="index"
                    :class="['w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300']"
                  />
                </div>
                <span class="text-sm text-gray-400">{{ reviews.length }}条评价</span>
              </div>
            </div>
            <hr class="border-gray-200 mb-4" />
            <div v-for="review in reviews" :key="review.id" class="py-4 border-b border-gray-100 last:border-b-0">
              <div class="flex justify-between items-start mb-3">
                <div class="flex items-center gap-3">
                  <Avatar class="bg-blue-500 text-white">
                    {{ ((review as any).userName || 'U')?.charAt(0) }}
                  </Avatar>
                  <div class="flex flex-col gap-1">
                    <span class="font-medium text-gray-800">{{ (review as any).userName || '匿名用户' }}</span>
                    <div class="flex gap-0.5">
                      <Star
                        v-for="(isFilled, index) in getStarArray(review.rating || 0)"
                        :key="index"
                        :class="['w-4 h-4', isFilled ? 'text-red-400 fill-red-400' : 'text-gray-300']"
                      />
                    </div>
                  </div>
                </div>
                <span class="text-xs text-gray-400">{{ (review as any).createTime || '' }}</span>
              </div>
              <p class="text-gray-600 text-sm leading-relaxed m-0">{{ review.comment || '暂无评价内容' }}</p>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-10 text-gray-400">
            <p>暂无评价</p>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="buyDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>确认订单</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div class="bg-gray-50 rounded-lg p-4 mb-4">
            <div class="flex justify-between py-2">
              <span class="text-gray-400">商品</span>
              <span class="font-medium text-gray-800">{{ product?.name }}</span>
            </div>
            <div v-if="selectedSize" class="flex justify-between py-2">
              <span class="text-gray-400">规格</span>
              <span class="font-medium text-gray-800">{{ selectedSize }}</span>
            </div>
            <div v-if="customFieldValue" class="flex justify-between py-2">
              <span class="text-gray-400">定制信息</span>
              <span class="font-medium text-gray-800">{{ customFieldValue }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-400">购买数量</span>
              <span class="font-medium text-gray-800">{{ quantity }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-400">单价</span>
              <span class="font-medium text-gray-800">¥{{ product?.price }}</span>
            </div>
            <div class="flex justify-between py-2">
              <span class="text-gray-400">总价</span>
              <span class="text-red-500 text-lg font-bold">¥{{ ((product?.price || 0) * quantity).toFixed(2) }}</span>
            </div>
          </div>

          <div class="space-y-3">
            <label class="text-sm font-medium text-gray-700">收货地址 <span class="text-red-500">*</span></label>
            <Select v-model="selectedAddressId" placeholder="请选择收货地址">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择收货地址" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="addr in addresses"
                  :key="addr.id"
                  :value="addr.id"
                >
                  {{ addr.contactName }} {{ addr.phone }} {{ addr.province }}{{ addr.city }}{{ addr.district }}{{ addr.detailAddress }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="buyDialogVisible = false">取消</Button>
          <Button @click="handleCreateOrder">确认下单</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .product-content .grid {
    gap: 1.5rem;
  }
}
</style>
