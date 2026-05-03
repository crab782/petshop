<script setup lang="ts">
import { ref, onMounted, computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Star, Phone, MapPin, Package, Wrench, MessageSquare, ShoppingCart, ChevronRight, Search, Clock } from 'lucide-vue-next'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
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
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import { cn } from '@/lib/utils'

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
</script>

<template>
  <div class="user-shop max-w-[1200px] mx-auto px-5 py-5">
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></div>
    </div>

    <div v-else-if="error || !merchantInfo" class="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
      <Package class="h-16 w-16 text-gray-300" />
      <span>{{ error ? '获取店铺信息失败' : '店铺不存在' }}</span>
      <Button v-if="error" @click="handleRetry">重新加载</Button>
    </div>

    <template v-else>
      <Card class="shop-header-card mb-5">
        <CardContent class="p-6">
          <div class="shop-header flex items-start gap-6 flex-wrap">
            <div class="shop-avatar flex-shrink-0">
              <img
                v-if="merchantInfo.logo"
                :src="merchantInfo.logo"
                :alt="merchantInfo.name"
                class="w-[100px] h-[100px] rounded-full object-cover border-2 border-gray-200"
              />
              <Avatar v-else class="w-[100px] h-[100px] bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl">
                {{ merchantInfo.name?.charAt(0) }}
              </Avatar>
            </div>
            <div class="shop-info flex-1 min-w-[200px]">
              <h1 class="shop-name text-2xl font-bold text-gray-800 m-0 mb-3">{{ merchantInfo.name }}</h1>
              <div class="shop-meta flex flex-col gap-2 mb-3">
                <div class="meta-item flex items-center gap-2 text-gray-600 text-sm">
                  <MapPin class="h-4 w-4 text-gray-400" />
                  <span>{{ merchantInfo.address || '暂无地址' }}</span>
                </div>
                <div class="meta-item flex items-center gap-2 text-gray-600 text-sm">
                  <Phone class="h-4 w-4 text-gray-400" />
                  <span>{{ merchantInfo.phone || '暂无电话' }}</span>
                </div>
              </div>
              <div class="shop-rating flex items-center gap-2 mb-3">
                <div class="flex items-center gap-0.5">
                  <component
                    v-for="(_, i) in 5"
                    :key="i"
                    :is="Star"
                    :class="['h-4 w-4', i < Number(avgRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300']"
                  />
                </div>
                <span class="text-sm font-medium text-gray-700">{{ avgRating }} 分</span>
                <span class="review-count text-sm text-gray-400">({{ reviews.length }} 条评价)</span>
              </div>
              <p v-if="merchantInfo.description" class="shop-desc text-sm text-gray-600 leading-relaxed m-0">
                {{ merchantInfo.description }}
              </p>
            </div>
            <div class="shop-actions flex flex-col gap-3 flex-shrink-0">
              <Button
                :variant="isFavorited ? 'default' : 'outline'"
                :class="isFavorited ? 'bg-amber-500 hover:bg-amber-600' : ''"
                class="flex items-center gap-2"
                @click="handleToggleFavorite"
              >
                <Star :class="['h-4 w-4', { 'fill-amber-400 text-amber-400': isFavorited }]" />
                {{ isFavorited ? '已收藏' : '收藏店铺' }}
              </Button>
              <Button
                variant="outline"
                class="flex items-center gap-2"
                @click="handleContact"
              >
                <Phone class="h-4 w-4" />
                联系商家
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="shop-content-card">
        <CardContent class="p-0">
          <div class="border-b">
            <div class="flex">
              <button
                :class="[
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab === 'services' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ]"
                @click="activeTab = 'services'"
              >
                <Wrench class="h-4 w-4" />
                服务列表
              </button>
              <button
                :class="[
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab === 'products' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ]"
                @click="activeTab = 'products'"
              >
                <Package class="h-4 w-4" />
                商品列表
              </button>
              <button
                :class="[
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  activeTab === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                ]"
                @click="activeTab = 'reviews'"
              >
                <MessageSquare class="h-4 w-4" />
                用户评价 ({{ reviews.length }})
              </button>
            </div>
          </div>

          <div class="content-section p-5 min-h-[300px]">
            <template v-if="activeTab === 'services'">
              <div v-if="services.length === 0" class="flex flex-col items-center justify-center py-16 text-gray-400">
                <Wrench class="h-12 w-12 mb-3 text-gray-300" />
                <p>暂无服务</p>
              </div>
              <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                <Card
                  v-for="service in services"
                  :key="service.id"
                  class="service-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  @click="handleBookService(service)"
                >
                  <CardContent class="p-0">
                    <div class="service-image h-[120px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                      <Wrench class="h-12 w-12" />
                    </div>
                    <div class="service-info p-4">
                      <h3 class="service-name text-base font-medium text-gray-800 m-0 mb-2 truncate">{{ service.name }}</h3>
                      <p class="service-desc text-xs text-gray-400 m-0 mb-3 truncate">{{ service.description || '暂无描述' }}</p>
                      <div class="service-meta flex justify-between items-center mb-3">
                        <span class="service-price text-lg font-bold text-red-500">{{ formatPrice(service.price) }}</span>
                        <span class="service-duration text-xs text-gray-400 flex items-center gap-1">
                          <Clock class="h-3 w-3" />
                          {{ service.duration || 60 }}分钟
                        </span>
                      </div>
                      <Button size="sm" class="w-full">立即预约</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </template>

            <template v-else-if="activeTab === 'products'">
              <div class="product-type-tabs mb-4 flex gap-2">
                <button
                  v-for="tab in [
                    { value: 'all', label: '全部' },
                    { value: 'live_pet', label: '活体宠物' },
                    { value: 'pet_supplies', label: '宠物用品' }
                  ]"
                  :key="tab.value"
                  :class="[
                    'px-4 py-2 text-sm rounded-full border transition-all',
                    productTypeTab === tab.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                  ]"
                  @click="productTypeTab = tab.value as any"
                >
                  {{ tab.label }}
                </button>
              </div>

              <div v-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center py-16 text-gray-400">
                <Package class="h-12 w-12 mb-3 text-gray-300" />
                <p>暂无商品</p>
              </div>
              <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                <Card
                  v-for="product in filteredProducts"
                  :key="product.id"
                  class="product-card overflow-hidden hover:shadow-md transition-shadow"
                >
                  <CardContent class="p-0">
                    <div class="product-image-wrapper relative overflow-hidden rounded-t-lg">
                      <img
                        :src="product.image || 'https://via.placeholder.com/200x200'"
                        :alt="product.name"
                        class="product-image w-full h-[140px] object-cover"
                      />
                      <ProductTypeTag v-if="product.type" :type="product.type" class="absolute top-2 right-2" />
                    </div>
                    <div class="product-info p-4">
                      <h3 class="product-name text-base font-medium text-gray-800 m-0 mb-2 truncate">{{ product.name }}</h3>
                      <p class="product-desc text-xs text-gray-400 m-0 mb-3 truncate">{{ product.description || '暂无描述' }}</p>
                      <div class="product-meta flex justify-between items-center mb-3">
                        <span class="product-price text-lg font-bold text-red-500">{{ formatPrice(product.price) }}</span>
                        <span class="product-stock text-xs text-gray-400">库存: {{ product.stock }}</span>
                      </div>
                      <div class="product-actions flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          :disabled="product.stock === 0"
                          class="flex items-center gap-1 flex-1"
                          @click="handleAddToCart(product)"
                        >
                          <ShoppingCart class="h-3 w-3" />
                          加入购物车
                        </Button>
                        <Button
                          size="sm"
                          :disabled="product.stock === 0"
                          class="flex-1"
                          @click="handleBuyNow(product)"
                        >
                          {{ product.stock === 0 ? '缺货' : '立即购买' }}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </template>

            <template v-else>
              <div class="rating-summary flex items-center gap-4 p-5 bg-gray-50 rounded-lg mb-5">
                <div class="rating-score text-5xl font-bold text-amber-500">{{ avgRating }}</div>
                <div class="rating-info flex flex-col gap-1">
                  <div class="flex items-center gap-0.5">
                    <component
                      v-for="(_, i) in 5"
                      :key="i"
                      :is="Star"
                      :class="['h-4 w-4', i < Number(avgRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300']"
                    />
                  </div>
                  <span class="total-reviews text-sm text-gray-400">{{ reviews.length }} 条评价</span>
                </div>
              </div>

              <div v-if="reviews.length === 0" class="flex flex-col items-center justify-center py-16 text-gray-400">
                <MessageSquare class="h-12 w-12 mb-3 text-gray-300" />
                <p>暂无评价</p>
              </div>
              <div v-else class="review-list flex flex-col gap-4">
                <div
                  v-for="review in reviews"
                  :key="review.id"
                  class="review-item p-4 border border-gray-200 rounded-lg"
                >
                  <div class="review-header flex items-center gap-3 mb-3">
                    <Avatar class="bg-gradient-to-br from-indigo-500 to-purple-600 text-white w-10 h-10">
                      {{ review.userName?.charAt(0) || 'U' }}
                    </Avatar>
                    <div class="review-user-info flex flex-col gap-1 flex-1">
                      <span class="review-username font-medium text-gray-800">{{ review.userName }}</span>
                      <div class="flex items-center gap-0.5">
                        <component
                          v-for="(_, i) in 5"
                          :key="i"
                          :is="Star"
                          :class="['h-3 w-3', i < review.rating ? 'text-red-400 fill-red-400' : 'text-gray-300']"
                        />
                      </div>
                    </div>
                    <span class="review-time text-xs text-gray-400">{{ formatDate(review.createTime) }}</span>
                  </div>
                  <div class="review-content text-sm text-gray-600 leading-relaxed pl-[52px]">{{ review.content }}</div>
                </div>
              </div>
            </template>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>

<style scoped>
.user-shop {
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .shop-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .shop-meta {
    align-items: center;
  }

  .shop-actions {
    flex-direction: row;
    width: 100%;
    justify-content: center;
  }

  .rating-summary {
    flex-direction: column;
    text-align: center;
  }

  .product-actions {
    flex-direction: column;
  }
}
</style>
