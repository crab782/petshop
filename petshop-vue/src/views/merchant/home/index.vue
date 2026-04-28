<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { RefreshCw, AlertCircle } from 'lucide-vue-next'
import { useAsync } from '@/composables'
import {
  getMerchantDashboard,
  getRecentOrders,
  getRecentReviews,
  type DashboardStats,
  type RecentOrder,
  type RecentReview
} from '@/api/merchant'
import MerchantCard from '@/components/MerchantCard.vue'
import ReviewCard from '@/components/ReviewCard.vue'
import Button from '@/components/ui/button/Button.vue'

const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = useAsync<DashboardStats>(getMerchantDashboard)

const {
  data: ordersData,
  loading: ordersLoading,
  error: ordersError,
  execute: fetchOrders
} = useAsync<RecentOrder[]>(() => getRecentOrders(5))

const {
  data: reviewsData,
  loading: reviewsLoading,
  error: reviewsError,
  execute: fetchReviews
} = useAsync<RecentReview[]>(() => getRecentReviews(5))

const stats = computed(() => {
  if (!dashboardData.value) return []
  
  const data = dashboardData.value
  return [
    {
      title: '今日销售额',
      value: `¥${data.todayRevenue.toLocaleString()}`,
      subtitle: `较上月增长 ${data.revenueGrowth}%`,
      icon: 'fa fa-line-chart',
      iconColor: 'primary'
    },
    {
      title: '今日订单数',
      value: data.todayOrders.toString(),
      subtitle: `较上月增长 ${data.orderGrowth}%`,
      icon: 'fa fa-shopping-cart',
      iconColor: 'secondary'
    },
    {
      title: '待处理预约',
      value: data.pendingAppointments.toString(),
      subtitle: '待确认处理',
      icon: 'fa fa-clock-o',
      iconColor: 'orange-500'
    },
    {
      title: '平均评分',
      value: data.avgRating.toFixed(1),
      subtitle: `基于 ${data.ratingCount} 条评价`,
      icon: 'fa fa-star',
      iconColor: 'blue-500'
    }
  ]
})

const orderStatusMap: Record<string, { text: string; class: string }> = {
  pending: { text: '待处理', class: 'bg-yellow-100 text-yellow-800' },
  confirmed: { text: '已确认', class: 'bg-blue-100 text-blue-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', class: 'bg-gray-100 text-gray-800' }
}

const getOrderStatus = (status: string) => {
  return orderStatusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const loadAllData = async () => {
  await Promise.all([
    fetchDashboard(),
    fetchOrders(),
    fetchReviews()
  ])
}

const retryStats = () => {
  fetchDashboard()
}

const retryOrders = () => {
  fetchOrders()
}

const retryReviews = () => {
  fetchReviews()
}

const showError = (message: string) => {
  toast.error(message)
}

onMounted(() => {
  loadAllData()
})
</script>

<template>
  <div class="merchant-dashboard">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">商家后台首页</h2>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <template v-if="statsLoading">
        <div v-for="i in 4" :key="i" class="bg-white rounded-lg shadow-md p-6">
          <div class="animate-pulse space-y-3">
            <div class="h-4 bg-gray-200 rounded w-1/2"></div>
            <div class="h-8 bg-gray-200 rounded w-3/4"></div>
            <div class="h-3 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </template>
      
      <div v-else-if="statsError" class="col-span-full bg-white rounded-lg shadow-md p-6">
        <div class="text-center text-gray-500">
          <AlertCircle class="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p class="mb-2">加载统计数据失败</p>
          <Button size="sm" @click="retryStats">重试</Button>
        </div>
      </div>
      
      <MerchantCard
        v-else
        v-for="(stat, index) in stats"
        :key="index"
        :title="stat.title"
        :value="stat.value"
        :subtitle="stat.subtitle"
        :icon="stat.icon"
        :icon-color="stat.iconColor"
      />
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-700">最近订单</h3>
          <router-link to="/merchant/appointments" class="text-green-600 hover:underline">查看全部</router-link>
        </div>
        
        <div v-if="ordersLoading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="animate-pulse">
            <div class="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
        
        <div v-else-if="ordersError" class="text-center py-8">
          <AlertCircle class="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p class="text-gray-500 mb-2">加载订单失败</p>
          <Button size="sm" @click="retryOrders">重试</Button>
        </div>
        
        <div v-else-if="!ordersData || ordersData.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <i class="fa fa-inbox text-gray-400 text-2xl"></i>
          </div>
          <p class="text-gray-500">暂无订单数据</p>
        </div>
        
        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">订单号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">客户</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">日期</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">金额</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in ordersData" :key="order.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.customerName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.serviceName }}</td>
                <td class="py-3 px-4">
                  <span 
                    class="px-2 py-1 rounded text-xs font-medium"
                    :class="getOrderStatus(order.status).class"
                  >
                    {{ getOrderStatus(order.status).text }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(order.appointmentTime) }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ formatPrice(order.totalPrice) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-700">最近评价</h3>
          <router-link to="/merchant/reviews" class="text-green-600 hover:underline">查看全部</router-link>
        </div>
        
        <div v-if="reviewsLoading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="animate-pulse space-y-2">
            <div class="h-4 bg-gray-200 rounded w-1/4"></div>
            <div class="h-4 bg-gray-200 rounded w-3/4"></div>
            <div class="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
        
        <div v-else-if="reviewsError" class="text-center py-8">
          <AlertCircle class="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p class="text-gray-500 mb-2">加载评价失败</p>
          <Button size="sm" @click="retryReviews">重试</Button>
        </div>
        
        <div v-else-if="!reviewsData || reviewsData.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <i class="fa fa-comment-o text-gray-400 text-2xl"></i>
          </div>
          <p class="text-gray-500">暂无评价数据</p>
        </div>
        
        <div v-else class="space-y-4">
          <ReviewCard
            v-for="review in reviewsData"
            :key="review.id"
            :name="review.userName"
            :avatar="review.userAvatar"
            :rating="review.rating"
            :date="formatDate(review.reviewTime)"
            :content="review.content"
            :service-type="review.serviceName"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.merchant-dashboard {
  font-family: Arial, sans-serif;
}
</style>
