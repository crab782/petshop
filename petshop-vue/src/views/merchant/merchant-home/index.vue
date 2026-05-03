<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import {
  ShoppingCart,
  CalendarCheck,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  Bell,
  Package,
  Stethoscope,
  ClipboardList,
  BedDouble,
  Calendar
} from 'lucide-vue-next'
import { getMerchantDashboard, type MerchantDashboardData } from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const router = useRouter()

const loading = ref(false)
const dashboardData = ref<MerchantDashboardData | null>(null)

const todayAppointments = computed(() => dashboardData.value?.todayAppointments || [])
const pendingOrders = computed(() => dashboardData.value?.pendingOrders || [])
const recentNotifications = computed(() => dashboardData.value?.recentNotifications || [])

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return amount.toLocaleString()
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const loadDashboard = async () => {
  loading.value = true
  try {
    dashboardData.value = await getMerchantDashboard()
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const navigateTo = (path: string) => {
  router.push(path)
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div class="merchant-home p-6">
    <div class="page-header mb-6">
      <h1 class="text-2xl font-semibold">商家工作台</h1>
      <p class="text-muted-foreground mt-1">欢迎回来，祝您工作顺利！</p>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer" @click="navigateTo('/merchant/orders')">
          <div class="flex items-center justify-between mb-3">
            <ShoppingCart class="w-8 h-8 text-blue-500" />
            <Badge variant="secondary">{{ dashboardData?.todayOrders || 0 }}</Badge>
          </div>
          <div class="text-2xl font-bold">{{ dashboardData?.todayOrders || 0 }}</div>
          <div class="text-sm text-muted-foreground mt-1">今日订单</div>
        </div>

        <div class="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer" @click="navigateTo('/merchant/appointments')">
          <div class="flex items-center justify-between mb-3">
            <CalendarCheck class="w-8 h-8 text-green-500" />
            <Badge variant="secondary">{{ dashboardData?.todayAppointments?.length || 0 }}</Badge>
          </div>
          <div class="text-2xl font-bold">{{ dashboardData?.todayAppointments?.length || 0 }}</div>
          <div class="text-sm text-muted-foreground mt-1">今日预约</div>
        </div>

        <div class="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer" @click="navigateTo('/merchant/customers')">
          <div class="flex items-center justify-between mb-3">
            <Users class="w-8 h-8 text-purple-500" />
            <TrendingUp class="w-4 h-4 text-green-500" />
          </div>
          <div class="text-2xl font-bold">{{ dashboardData?.totalCustomers || 0 }}</div>
          <div class="text-sm text-muted-foreground mt-1">累计客户</div>
        </div>

        <div class="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer" @click="navigateTo('/merchant/finance')">
          <div class="flex items-center justify-between mb-3">
            <DollarSign class="w-8 h-8 text-orange-500" />
            <TrendingUp class="w-4 h-4 text-green-500" />
          </div>
          <div class="text-2xl font-bold">¥{{ formatMoney(dashboardData?.monthlyRevenue || 0) }}</div>
          <div class="text-sm text-muted-foreground mt-1">本月营收</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="p-6 rounded-lg border bg-card">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-semibold flex items-center gap-2">
                <Calendar class="w-5 h-5" />
                今日预约
              </h3>
              <Button variant="ghost" size="sm" @click="navigateTo('/merchant/appointments')">
                查看全部
                <ArrowRight class="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div v-if="todayAppointments.length === 0" class="text-center py-8 text-muted-foreground">
              今日暂无预约
            </div>

            <div v-else class="space-y-3">
              <div
                v-for="appointment in todayAppointments.slice(0, 5)"
                :key="appointment.id"
                class="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Clock class="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div class="font-medium">{{ appointment.petName }}</div>
                    <div class="text-sm text-muted-foreground">{{ appointment.serviceName }}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-medium">{{ formatTime(appointment.appointmentTime) }}</div>
                  <Badge :variant="appointment.status === 'confirmed' ? 'success' : 'warning'" class="mt-1">
                    {{ appointment.status === 'confirmed' ? '已确认' : '待确认' }}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div class="p-6 rounded-lg border bg-card">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-semibold flex items-center gap-2">
                <ClipboardList class="w-5 h-5" />
                待处理订单
              </h3>
              <Button variant="ghost" size="sm" @click="navigateTo('/merchant/orders')">
                查看全部
                <ArrowRight class="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div v-if="pendingOrders.length === 0" class="text-center py-8 text-muted-foreground">
              暂无待处理订单
            </div>

            <div v-else class="space-y-3">
              <div
                v-for="order in pendingOrders.slice(0, 5)"
                :key="order.id"
                class="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                    <Package class="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <div class="font-medium">{{ order.orderNo }}</div>
                    <div class="text-sm text-muted-foreground">{{ order.customerName }}</div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-medium">¥{{ order.amount }}</div>
                  <Badge variant="warning" class="mt-1">{{ order.status }}</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="p-6 rounded-lg border bg-card">
            <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
              <Stethoscope class="w-5 h-5" />
              快捷操作
            </h3>
            <div class="grid grid-cols-2 gap-3">
              <Button variant="outline" class="h-auto py-4 flex-col" @click="navigateTo('/merchant/examination/new')">
                <ClipboardList class="w-6 h-6 mb-2" />
                <span class="text-sm">新建检查</span>
              </Button>
              <Button variant="outline" class="h-auto py-4 flex-col" @click="navigateTo('/merchant/prescription/new')">
                <Package class="w-6 h-6 mb-2" />
                <span class="text-sm">开处方</span>
              </Button>
              <Button variant="outline" class="h-auto py-4 flex-col" @click="navigateTo('/merchant/hospitalization/admit')">
                <BedDouble class="w-6 h-6 mb-2" />
                <span class="text-sm">办理住院</span>
              </Button>
              <Button variant="outline" class="h-auto py-4 flex-col" @click="navigateTo('/merchant/appointments/new')">
                <Calendar class="w-6 h-6 mb-2" />
                <span class="text-sm">新建预约</span>
              </Button>
            </div>
          </div>

          <div class="p-6 rounded-lg border bg-card">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-semibold flex items-center gap-2">
                <Bell class="w-5 h-5" />
                系统通知
              </h3>
              <Badge variant="secondary">{{ recentNotifications.length }}</Badge>
            </div>

            <div v-if="recentNotifications.length === 0" class="text-center py-6 text-muted-foreground text-sm">
              暂无新通知
            </div>

            <div v-else class="space-y-3">
              <div
                v-for="notification in recentNotifications.slice(0, 5)"
                :key="notification.id"
                class="p-3 rounded-lg bg-gray-50/50"
              >
                <div class="text-sm font-medium">{{ notification.title }}</div>
                <div class="text-xs text-muted-foreground mt-1">{{ notification.content }}</div>
                <div class="text-xs text-muted-foreground mt-2">{{ notification.time }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.merchant-home {
  max-width: 1400px;
  margin: 0 auto;
}
</style>
