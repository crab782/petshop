<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { 
  Search, 
  MapPin, 
  Calendar, 
  Package, 
  Star, 
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  User,
  MessageSquare
} from 'lucide-vue-next'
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
  type Product 
} from '@/api/user'
import MobileContainer from '@/components/mobile/MobileContainer.vue'
import MobileNavbar from '@/components/mobile/MobileNavbar.vue'
import MobileTabBar from '@/components/mobile/MobileTabBar.vue'
import MobilePullRefresh from '@/components/mobile/MobilePullRefresh.vue'
import MobileInfiniteScroll from '@/components/mobile/MobileInfiniteScroll.vue'
import MobileLoading from '@/components/mobile/MobileLoading.vue'
import RecommendProductsDialog from '../components/RecommendProductsDialog.vue'

const router = useRouter()

const loading = ref(false)
const stats = ref<Array<{ title: string; value: string; icon: any; color: string; route: string }>>([])
const recentActivities = ref<Activity[]>([])
const quickActions = ref<Array<{ title: string; icon: any; color: string; route: string }>>([])
const recommendedServices = ref<Service[]>([])
const recommendProducts = ref<Product[]>([])
const recommendDialogVisible = ref(false)
const merchants = ref<MerchantListItem[]>([])
const merchantsLoading = ref(false)

const goToQuickAction = (route: string) => {
  router.push(route)
}

const goToMerchant = (id: number) => {
  router.push('/user/shop/' + id)
}

const handleViewRecommendProducts = () => {
  recommendDialogVisible.value = true
}

const handleAddToCart = (productIds: number[]) => {
  toast.success(`已添加 ${productIds.length} 件商品到购物车`)
}

const loadHomeData = async () => {
  loading.value = true
  merchantsLoading.value = true
  try {
    const statsData = await getHomeStats()
    if (statsData) {
      stats.value = [
        { title: '我的宠物', value: (statsData.petCount || 0).toString(), icon: Package, color: '#3b82f6', route: '/user/pets' },
        { title: '待处理预约', value: (statsData.pendingAppointments || 0).toString(), icon: Calendar, color: '#f59e0b', route: '/user/appointments' },
        { title: '服务评价', value: (statsData.reviewCount || 0).toString(), icon: Star, color: '#22c55e', route: '/user/reviews' }
      ]
    }

    const activitiesData = await getRecentActivities(5)
    if (activitiesData) {
      recentActivities.value = activitiesData
    }

    const servicesData = await getRecommendedServices(4)
    if (servicesData) {
      recommendedServices.value = servicesData
    }

    quickActions.value = [
      { title: '我的宠物', icon: Package, color: '#3b82f6', route: '/user/pets' },
      { title: '我的预约', icon: Calendar, color: '#22c55e', route: '/user/appointments' },
      { title: '浏览服务', icon: MapPin, color: '#f59e0b', route: '/user/services' },
      { title: '我的订单', icon: Package, color: '#ef4444', route: '/user/orders' }
    ]
  } catch (error) {
    console.error('加载首页数据失败:', error)
  } finally {
    loading.value = false
  }

  try {
    const productResult = await getProducts({ page: 1, pageSize: 4 }) as any
    if (productResult && Array.isArray(productResult)) {
      recommendProducts.value = productResult.slice(0, 4)
    } else if (productResult && Array.isArray(productResult.data)) {
      recommendProducts.value = productResult.data.slice(0, 4)
    }
  } catch (error) {
    console.error('加载推荐商品失败:', error)
  }

  try {
    const merchantResult = await getMerchantList({ page: 1, pageSize: 8 })
    if (merchantResult && Array.isArray(merchantResult.data)) {
      merchants.value = merchantResult.data
    } else if (Array.isArray(merchantResult)) {
      merchants.value = merchantResult
    }
  } catch (error) {
    console.error('加载商家列表失败:', error)
  } finally {
    merchantsLoading.value = false
  }
}

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const renderStars = (rating: number) => {
  return Array(5).fill(0).map((_, i) => i < Math.floor(rating))
}

const currentSlide = ref(0)
const touchStartX = ref(0)
const touchEndX = ref(0)
const isDragging = ref(false)

const banners = [
  { id: 1, image: 'https://via.placeholder.com/750x300/22c55e/ffffff?text=宠物服务', title: '专业宠物服务' },
  { id: 2, image: 'https://via.placeholder.com/750x300/3b82f6/ffffff?text=健康护理', title: '健康护理' },
  { id: 3, image: 'https://via.placeholder.com/750x300/f59e0b/ffffff?text=美容造型', title: '美容造型' }
]

const nextSlide = () => {
  currentSlide.value = (currentSlide.value + 1) % banners.length
}

const prevSlide = () => {
  currentSlide.value = (currentSlide.value - 1 + banners.length) % banners.length
}

const handleTouchStart = (e: TouchEvent) => {
  if (e.touches[0]) {
    touchStartX.value = e.touches[0].clientX
    isDragging.value = true
  }
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value) return
  if (e.touches[0]) {
    touchEndX.value = e.touches[0].clientX
  }
}

const handleTouchEnd = () => {
  if (!isDragging.value) return
  isDragging.value = false
  
  const diff = touchStartX.value - touchEndX.value
  if (Math.abs(diff) > 50) {
    if (diff > 0) {
      nextSlide()
    } else {
      prevSlide()
    }
  }
}

let autoPlayTimer: number | null = null

const startAutoPlay = () => {
  autoPlayTimer = window.setInterval(() => {
    nextSlide()
  }, 3000)
}

const stopAutoPlay = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

const serviceCategories = [
  { id: 1, name: '宠物美容', icon: '✂️', color: 'bg-pink-100' },
  { id: 2, name: '健康护理', icon: '🏥', color: 'bg-blue-100' },
  { id: 3, name: '宠物寄养', icon: '🏠', color: 'bg-green-100' },
  { id: 4, name: '训练服务', icon: '🎯', color: 'bg-yellow-100' },
  { id: 5, name: '宠物医疗', icon: '💊', color: 'bg-red-100' },
  { id: 6, name: '宠物用品', icon: '🛍️', color: 'bg-purple-100' },
  { id: 7, name: '宠物摄影', icon: '📷', color: 'bg-indigo-100' },
  { id: 8, name: '更多服务', icon: '➕', color: 'bg-gray-100' }
]

const productPage = ref(1)
const productLoading = ref(false)
const productFinished = ref(false)
const allProducts = ref<Product[]>([])

const loadMoreProducts = async () => {
  if (productLoading.value || productFinished.value) return
  
  productLoading.value = true
  try {
    const result = await getProducts({ page: productPage.value, pageSize: 10 }) as any
    let newProducts: Product[] = []
    
    if (result && Array.isArray(result)) {
      newProducts = result
    } else if (result && Array.isArray(result.data)) {
      newProducts = result.data
    }
    
    if (newProducts.length === 0) {
      productFinished.value = true
    } else {
      allProducts.value = [...allProducts.value, ...newProducts]
      productPage.value++
    }
  } catch (error) {
    console.error('加载商品失败:', error)
  } finally {
    productLoading.value = false
  }
}

const handleRefresh = async () => {
  await loadHomeData()
  productPage.value = 1
  productFinished.value = false
  allProducts.value = []
  await loadMoreProducts()
}

const tabbarItems = [
  { key: 'home', label: '首页', icon: '🏠', path: '/user/home' },
  { key: 'services', label: '服务', icon: '🛠️', path: '/user/services' },
  { key: 'cart', label: '购物车', icon: '🛒', path: '/user/cart' },
  { key: 'messages', label: '消息', icon: '💬', path: '/user/messages' },
  { key: 'profile', label: '我的', icon: '👤', path: '/user/profile' }
]

const handleTabChange = (index: number, item: any) => {
  console.log('Tab changed:', item.label)
}

const searchKeyword = ref('')
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({ path: '/user/search', query: { keyword: searchKeyword.value } })
  }
}

onMounted(() => {
  loadHomeData()
  loadMoreProducts()
  startAutoPlay()
})

onUnmounted(() => {
  stopAutoPlay()
})
</script>

<template>
  <MobileContainer :max-width="'max-w-full'" :padding="'p-0'" :full-height="true">
    <div class="mobile-home flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <MobileNavbar 
        :title="'宠物服务平台'" 
        :show-back="false" 
        :fixed="true"
        class="bg-white dark:bg-gray-800"
      >
        <template #right>
          <button 
            @click="router.push('/user/messages')"
            class="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <MessageSquare class="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </template>
      </MobileNavbar>

      <div class="flex-1 pt-14 pb-16 overflow-y-auto">
        <MobilePullRefresh @refresh="handleRefresh">
          <div class="mobile-content">
            <div class="search-section px-4 py-3 bg-white dark:bg-gray-800">
              <div 
                class="search-box flex items-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-full"
                @click="router.push('/user/search')"
              >
                <Search class="w-5 h-5 text-gray-400" />
                <input
                  v-model="searchKeyword"
                  type="text"
                  placeholder="搜索宠物服务、商品..."
                  class="flex-1 bg-transparent outline-none text-sm text-gray-600 dark:text-gray-300"
                  @keyup.enter="handleSearch"
                />
              </div>
            </div>

            <div 
              class="carousel-section relative overflow-hidden bg-white dark:bg-gray-800"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="handleTouchEnd"
            >
              <div 
                class="carousel-track flex transition-transform duration-300 ease-out"
                :style="{ transform: `translateX(-${currentSlide * 100}%)` }"
              >
                <div 
                  v-for="banner in banners" 
                  :key="banner.id"
                  class="carousel-slide flex-shrink-0 w-full"
                >
                  <img 
                    :src="banner.image" 
                    :alt="banner.title"
                    class="w-full h-40 object-cover"
                  />
                </div>
              </div>
              
              <button 
                @click="prevSlide"
                class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded-full shadow-md"
              >
                <ChevronLeft class="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              
              <button 
                @click="nextSlide"
                class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-white/80 dark:bg-gray-800/80 rounded-full shadow-md"
              >
                <ChevronRight class="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              
              <div class="carousel-indicators absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                <button 
                  v-for="(banner, index) in banners" 
                  :key="banner.id"
                  @click="currentSlide = index"
                  class="w-2 h-2 rounded-full transition-all"
                  :class="currentSlide === index ? 'bg-white w-4' : 'bg-white/50'"
                />
              </div>
            </div>

            <div class="categories-section px-4 py-4 bg-white dark:bg-gray-800 mt-2">
              <h3 class="section-title text-base font-bold text-gray-800 dark:text-gray-200 mb-3">
                服务分类
              </h3>
              <div class="grid grid-cols-4 gap-3">
                <button 
                  v-for="category in serviceCategories" 
                  :key="category.id"
                  @click="router.push('/user/services')"
                  class="category-item flex flex-col items-center gap-2 p-3 rounded-lg transition-transform active:scale-95"
                >
                  <div 
                    class="category-icon w-12 h-12 flex items-center justify-center rounded-full text-2xl"
                    :class="category.color"
                  >
                    {{ category.icon }}
                  </div>
                  <span class="text-xs text-gray-700 dark:text-gray-300">{{ category.name }}</span>
                </button>
              </div>
            </div>

            <div class="quick-actions-section px-4 py-4 bg-white dark:bg-gray-800 mt-2">
              <h3 class="section-title text-base font-bold text-gray-800 dark:text-gray-200 mb-3">
                快捷操作
              </h3>
              <div class="grid grid-cols-4 gap-3">
                <button 
                  v-for="action in quickActions" 
                  :key="action.title"
                  @click="goToQuickAction(action.route)"
                  class="action-item flex flex-col items-center gap-2 p-3 rounded-lg transition-transform active:scale-95"
                >
                  <div 
                    class="action-icon w-12 h-12 flex items-center justify-center rounded-full text-white"
                    :style="{ backgroundColor: action.color }"
                  >
                    <component :is="action.icon" class="w-6 h-6" />
                  </div>
                  <span class="text-xs text-gray-700 dark:text-gray-300">{{ action.title }}</span>
                </button>
              </div>
            </div>

            <div class="merchants-section px-4 py-4 bg-white dark:bg-gray-800 mt-2">
              <div class="section-header flex justify-between items-center mb-3">
                <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">
                  推荐商家
                </h3>
                <button 
                  @click="router.push('/user/services/list')"
                  class="text-sm text-green-500 dark:text-green-400"
                >
                  查看全部
                </button>
              </div>
              
              <div v-if="merchantsLoading" class="flex justify-center py-8">
                <MobileLoading />
              </div>
              
              <div v-else class="merchants-grid grid grid-cols-2 gap-3">
                <button 
                  v-for="merchant in merchants.slice(0, 4)" 
                  :key="merchant.id"
                  @click="goToMerchant(merchant.id)"
                  class="merchant-card bg-gray-50 dark:bg-gray-700 rounded-lg p-3 text-left transition-transform active:scale-95"
                >
                  <div class="flex items-center gap-3 mb-2">
                    <div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      {{ merchant.name?.charAt(0) }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <h4 class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                        {{ merchant.name }}
                      </h4>
                      <div class="flex items-center gap-1 mt-1">
                        <Star class="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        <span class="text-xs text-gray-600 dark:text-gray-400">
                          {{ merchant.rating || 0 }}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div v-if="merchant.address" class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <MapPin class="w-3 h-3" />
                    <span class="truncate">{{ merchant.address }}</span>
                  </div>
                </button>
              </div>
            </div>

            <div class="products-section px-4 py-4 bg-white dark:bg-gray-800 mt-2">
              <div class="section-header flex justify-between items-center mb-3">
                <h3 class="text-base font-bold text-gray-800 dark:text-gray-200">
                  精选商品
                </h3>
                <button 
                  @click="handleViewRecommendProducts"
                  class="text-sm text-green-500 dark:text-green-400"
                >
                  查看更多
                </button>
              </div>
              
              <MobileInfiniteScroll
                :loading="productLoading"
                :finished="productFinished"
                @load="loadMoreProducts"
              >
                <div class="products-grid grid grid-cols-2 gap-3">
                  <button 
                    v-for="product in allProducts" 
                    :key="product.id"
                    class="product-card bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden text-left transition-transform active:scale-95"
                  >
                    <img 
                      :src="product.image || 'https://via.placeholder.com/200x200'"
                      :alt="product.name"
                      class="w-full h-32 object-cover"
                      @error="($event.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200'"
                    />
                    <div class="p-3">
                      <h4 class="text-sm font-medium text-gray-800 dark:text-gray-200 truncate mb-1">
                        {{ product.name }}
                      </h4>
                      <p class="text-xs text-gray-500 dark:text-gray-400 truncate mb-2">
                        {{ product.description || '暂无描述' }}
                      </p>
                      <div class="flex items-center justify-between">
                        <span class="text-base font-bold text-red-500">
                          ¥{{ product.price.toFixed(2) }}
                        </span>
                        <button 
                          @click.stop="handleViewRecommendProducts"
                          class="w-8 h-8 flex items-center justify-center bg-green-500 rounded-full"
                        >
                          <ShoppingCart class="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>
                  </button>
                </div>
              </MobileInfiniteScroll>
            </div>
          </div>
        </MobilePullRefresh>
      </div>

      <MobileTabBar 
        :items="tabbarItems"
        :fixed="true"
        @change="handleTabChange"
      />
    </div>
  </MobileContainer>

  <RecommendProductsDialog
    v-model="recommendDialogVisible"
    trigger-type="payment_success"
    :products="recommendProducts"
    @add-to-cart="handleAddToCart"
  />
</template>

<style scoped>
.mobile-home {
  min-height: 100vh;
  min-height: -webkit-fill-available;
}

.search-box {
  min-height: 44px;
}

.carousel-section {
  touch-action: pan-y;
}

.carousel-slide img {
  pointer-events: none;
}

.category-item,
.action-item,
.merchant-card,
.product-card {
  min-height: 44px;
  touch-action: manipulation;
}

.products-grid {
  min-height: 200px;
}

@media (max-width: 320px) {
  .grid-cols-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 768px) {
  .carousel-slide img {
    height: 240px;
  }
}
</style>
