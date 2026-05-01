<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { MapPin, Calendar, Package, ArrowRight, Star, MessageSquare, List, Loader2, ShoppingCart, Info } from 'lucide-vue-next'
import { getHomeStats, getRecentActivities, getRecommendedServices, getMerchantList, getProducts, type HomeStats, type Activity, type Service, type MerchantListItem, type Product } from '@/api/user'
import RecommendProductsDialog from '../components/RecommendProductsDialog.vue'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'

const router = useRouter()

const currentDate = computed(() => {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  }
  return now.toLocaleDateString('zh-CN', options)
})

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
  ElMessage.success(`已添加 ${productIds.length} 件商品到购物车`)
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
      { title: '我的订单', icon: List, color: '#ef4444', route: '/user/orders' }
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

onMounted(() => {
  loadHomeData()
})
</script>

<template>
  <div class="user-home max-w-[1200px] mx-auto font-sans p-0 box-border">
    <Card class="welcome-card bg-green-500 text-white mb-6 rounded-lg shadow-lg overflow-hidden">
      <CardContent class="p-8 m-0 box-border">
        <div class="welcome-content">
          <div class="welcome-header flex justify-between items-center mb-2">
            <h1 class="welcome-title text-2xl font-bold m-0">您好，欢迎来到宠物服务平台！</h1>
            <span class="current-date text-sm opacity-90 bg-white/20 py-1.5 px-3 rounded-full">{{ currentDate }}</span>
          </div>
          <p class="welcome-subtitle text-sm m-0 opacity-90">为您提供专业、贴心的宠物服务</p>
        </div>
      </CardContent>
    </Card>

    <div class="section mb-6">
      <div class="section-header flex justify-between items-center mb-4">
        <h2 class="section-title text-lg font-bold text-gray-800 m-0 pb-2 border-b-2 border-green-500 inline-block">商店浏览</h2>
        <router-link to="/user/services/list" class="view-all-link flex items-center gap-1 text-green-500 text-sm no-underline hover:text-green-700 transition-colors">
          查看全部 <ArrowRight class="w-4 h-4" />
        </router-link>
      </div>
      <div v-if="merchantsLoading" class="flex justify-center py-8">
        <Loader2 class="w-8 h-8 animate-spin text-green-500" />
      </div>
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card 
          v-for="merchant in merchants" 
          :key="merchant.id" 
          class="merchant-card cursor-pointer transition-all duration-200 rounded-lg border border-gray-200 overflow-hidden hover:-translate-y-1 hover:shadow-lg"
          @click="goToMerchant(merchant.id)"
        >
          <CardContent class="p-4">
            <div class="merchant-card-content flex flex-col items-center gap-3 relative">
              <Avatar class="merchant-avatar w-16 h-16 bg-green-500 text-white text-2xl font-bold shrink-0">
                {{ merchant.name?.charAt(0) }}
              </Avatar>
              <div class="merchant-info text-center w-full">
                <h3 class="merchant-name text-sm font-bold text-gray-800 m-0 mb-1.5 whitespace-nowrap overflow-hidden text-ellipsis">{{ merchant.name }}</h3>
                <div class="merchant-address flex items-center justify-center gap-1 text-xs text-gray-500 mb-1.5 whitespace-nowrap overflow-hidden text-ellipsis" v-if="merchant.address">
                  <MapPin class="w-3 h-3" />
                  <span class="overflow-hidden text-ellipsis">{{ merchant.address }}</span>
                </div>
                <div class="merchant-rating flex justify-center gap-0.5">
                  <Star v-for="(filled, i) in renderStars(merchant.rating || 0)" :key="i" 
                    class="w-3 h-3" 
                    :class="filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'" 
                  />
                </div>
              </div>
              <Badge variant="secondary" class="merchant-service-badge absolute top-0 right-0 bg-green-100 text-green-800">
                {{ merchant.serviceCount || 0 }}项服务
              </Badge>
            </div>
          </CardContent>
        </Card>
        <div v-if="merchants.length === 0 && !merchantsLoading" class="col-span-full text-center py-8 text-gray-500">
          暂无商家
        </div>
      </div>
    </div>

    <div class="section mb-6">
      <h2 class="section-title text-lg font-bold text-gray-800 m-0 mb-4 pb-2 border-b-2 border-green-500 inline-block">统计概览</h2>
      <div v-if="loading" class="flex justify-center py-8">
        <Loader2 class="w-8 h-8 animate-spin text-green-500" />
      </div>
      <div v-else class="grid grid-cols-3 gap-4">
        <Card 
          v-for="stat in stats" 
          :key="stat.title" 
          class="stat-card transition-all duration-200 rounded-lg border border-gray-200 overflow-hidden min-h-[120px] hover:-translate-y-1 hover:shadow-lg"
        >
          <CardContent class="stat-content flex items-center gap-4 p-4 box-border">
            <div 
              class="stat-icon w-14 h-14 rounded-xl flex items-center justify-center text-white"
              :style="{ backgroundColor: stat.color }"
            >
              <component :is="stat.icon" class="w-8 h-8" />
            </div>
            <div class="stat-info flex-1">
              <span class="stat-value block text-2xl font-bold text-gray-800 mb-1">{{ stat.value }}</span>
              <span class="stat-title text-sm text-gray-600">{{ stat.title }}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <div class="section mb-6">
      <h2 class="section-title text-lg font-bold text-gray-800 m-0 mb-4 pb-2 border-b-2 border-green-500 inline-block">最近活动</h2>
      <Card class="activities-card rounded-lg border border-gray-200">
        <CardContent class="p-4">
          <div v-if="loading" class="flex justify-center py-8">
            <Loader2 class="w-8 h-8 animate-spin text-green-500" />
          </div>
          <div v-else-if="recentActivities.length > 0" class="space-y-4">
            <div 
              v-for="activity in recentActivities" 
              :key="activity.id" 
              class="activity-item flex items-start gap-4 relative pl-6 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:rounded-full before:bg-green-500"
            >
              <div class="activity-content flex-1 flex justify-between items-center py-2">
                <span class="activity-title text-sm text-gray-800 font-medium">{{ activity.title }}</span>
                <Badge :class="getStatusColor(activity.statusColor)" class="text-xs">
                  {{ activity.status }}
                </Badge>
              </div>
              <span class="text-xs text-gray-500">{{ activity.time }}</span>
            </div>
          </div>
          <div v-else class="text-center py-8 text-gray-500">
            暂无活动记录
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="section mb-6">
      <h2 class="section-title text-lg font-bold text-gray-800 m-0 mb-4 pb-2 border-b-2 border-green-500 inline-block">快捷操作</h2>
      <div class="grid grid-cols-4 gap-4">
        <Card 
          v-for="action in quickActions" 
          :key="action.title" 
          class="action-card cursor-pointer transition-all duration-200 rounded-lg border border-gray-200 overflow-hidden min-h-[120px] hover:-translate-y-1 hover:shadow-lg"
          @click="goToQuickAction(action.route)"
        >
          <CardContent class="action-content flex items-center gap-4 p-4 box-border">
            <div 
              class="action-icon w-14 h-14 rounded-xl flex items-center justify-center text-white"
              :style="{ backgroundColor: action.color }"
            >
              <component :is="action.icon" class="w-8 h-8" />
            </div>
            <div class="action-text flex-1 flex items-center justify-between">
              <span class="action-title text-base font-medium text-gray-800">{{ action.title }}</span>
              <ArrowRight class="action-arrow w-5 h-5 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <div class="section mb-6">
      <h2 class="section-title text-lg font-bold text-gray-800 m-0 mb-4 pb-2 border-b-2 border-green-500 inline-block">推荐服务</h2>
      <div v-if="loading" class="flex justify-center py-8">
        <Loader2 class="w-8 h-8 animate-spin text-green-500" />
      </div>
      <div v-else class="grid grid-cols-4 gap-4">
        <Card 
          v-for="service in recommendedServices" 
          :key="service.id" 
          class="service-card transition-all duration-200 rounded-lg border border-gray-200 overflow-hidden min-h-[200px] hover:-translate-y-1 hover:shadow-lg"
        >
          <div class="service-image text-5xl text-center py-4 bg-gray-100">{{ service.image || '🐾' }}</div>
          <CardContent class="service-info p-4">
            <h3 class="service-name text-sm font-medium text-gray-800 m-0 mb-2 text-center">{{ service.name }}</h3>
            <div class="service-meta flex items-center justify-between">
              <span class="service-score flex items-center gap-1 text-xs text-gray-600">
                <Star class="w-3 h-3 text-yellow-500 fill-yellow-500" />
                {{ service.rating || 0 }}
              </span>
              <span class="service-price text-base font-bold text-green-500">¥{{ service.price || 0 }}</span>
            </div>
          </CardContent>
        </Card>
        <div v-if="recommendedServices.length === 0" class="col-span-full text-center py-8 text-gray-500">
          暂无推荐服务
        </div>
      </div>
    </div>

    <div class="section mb-6">
      <div class="section-header flex justify-between items-center mb-4">
        <h2 class="section-title text-lg font-bold text-gray-800 m-0 pb-2 border-b-2 border-green-500 inline-block">💝 精选推荐</h2>
        <Button variant="outline" size="sm" @click="handleViewRecommendProducts" class="flex items-center gap-1">
          查看更多
          <ArrowRight class="w-4 h-4" />
        </Button>
      </div>
      <div v-if="loading" class="flex justify-center py-8">
        <Loader2 class="w-8 h-8 animate-spin text-green-500" />
      </div>
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card 
          v-for="product in recommendProducts" 
          :key="product.id" 
          class="product-card transition-all duration-200 rounded-lg border border-gray-200 overflow-hidden mb-4 hover:-translate-y-1 hover:shadow-lg"
        >
          <CardContent class="product-card-content flex flex-col gap-3">
            <div class="product-image-wrapper">
              <img
                :src="product.image || 'https://via.placeholder.com/200x200'"
                :alt="product.name"
                class="product-image w-full h-[200px] rounded-lg object-cover"
                @error="($event.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200'"
              />
            </div>
            <div class="product-info flex flex-col gap-2">
              <h4 class="product-name text-sm font-bold text-gray-800 m-0 overflow-hidden text-ellipsis line-clamp-2">{{ product.name }}</h4>
              <p class="product-desc text-xs text-gray-500 m-0 overflow-hidden text-ellipsis line-clamp-2 h-[34px]">{{ product.description || '暂无描述' }}</p>
              <div class="product-meta flex justify-between items-center mt-auto">
                <span class="product-price text-lg font-bold text-red-500">¥{{ product.price.toFixed(2) }}</span>
                <Badge :variant="product.stock && product.stock > 0 ? 'default' : 'destructive'" class="text-xs">
                  {{ product.stock && product.stock > 0 ? '有货' : '售罄' }}
                </Badge>
              </div>
              <div class="product-actions mt-3 text-center">
                <Button size="sm" @click="handleViewRecommendProducts" class="flex items-center gap-1 w-full justify-center">
                  <ShoppingCart class="w-4 h-4" />
                  加入购物车
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        <div v-if="recommendProducts.length === 0" class="col-span-full text-center py-8 text-gray-500">
          暂无推荐商品
        </div>
      </div>
    </div>
  </div>

  <RecommendProductsDialog
    v-model="recommendDialogVisible"
    trigger-type="payment_success"
    :products="recommendProducts"
    @add-to-cart="handleAddToCart"
  />
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

@media (max-width: 1200px) {
  .user-home {
    max-width: 100%;
    padding: 0 16px;
  }
}

@media (max-width: 768px) {
  .welcome-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .welcome-card :deep(.p-8) {
    padding: 20px;
  }

  .stat-content,
  .action-content {
    padding: 12px;
    gap: 12px;
  }

  .stat-icon,
  .action-icon {
    width: 48px;
    height: 48px;
  }

  .service-image {
    font-size: 36px;
    padding: 12px 0;
  }

  .merchant-avatar {
    width: 48px !important;
    height: 48px !important;
  }

  .merchant-name {
    font-size: 13px;
  }

  .grid-cols-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .welcome-title {
    font-size: 20px;
  }

  .section-title {
    font-size: 16px;
  }

  .stat-value {
    font-size: 20px;
  }

  .service-name {
    font-size: 12px;
  }

  .service-price {
    font-size: 14px;
  }
}
</style>
