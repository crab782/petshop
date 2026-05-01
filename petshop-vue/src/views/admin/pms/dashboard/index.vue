<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  BarChart3,
  Calendar,
  Settings,
  ClipboardCheck,
  TrendingUp,
  Star,
  AlertTriangle,
  ChevronRight,
  Wrench,
  Gauge,
  FileText,
  Users,
  DollarSign
} from 'lucide-vue-next'
import { getPmsDashboardData } from '@/api/pms/dashboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

// 统计数据
const dashboardData = ref({
  serviceStats: {
    totalServices: 0,
    pendingAudits: 0,
    activeServices: 0
  },
  appointmentStats: {
    totalToday: 0,
    pendingConfirm: 0,
    exceptions: 0
  },
  projectStats: {
    totalProjects: 0,
    ongoingProjects: 0,
    completedThisMonth: 0
  },
  qualityStats: {
    avgRating: 0,
    totalReviews: 0,
    complaints: 0
  }
})

// 待处理事项
const todoItems = ref([
  { id: 1, title: '待审核服务', count: 5, type: 'service-audit', path: '/pms/service/audit' },
  { id: 2, title: '待处理异常', count: 3, type: 'appointment-exception', path: '/pms/appointment/exception' },
  { id: 3, title: '待处理违规', count: 2, type: 'violation', path: '/pms/service/violation' },
  { id: 4, title: '待处理建议', count: 8, type: 'suggestion', path: '/pms/service/suggestion' }
])

// 快捷操作
const quickActions = ref([
  { icon: Settings, label: '服务审核', path: '/pms/service/audit', color: 'text-blue-500' },
  { icon: Calendar, label: '预约监控', path: '/pms/appointment/monitor', color: 'text-green-500' },
  { icon: Wrench, label: '项目管理', path: '/pms/project/list', color: 'text-amber-500' },
  { icon: Gauge, label: '质量评分', path: '/pms/quality/score', color: 'text-red-500' },
  { icon: TrendingUp, label: '效果统计', path: '/pms/project/statistics', color: 'text-gray-500' },
  { icon: Star, label: '评价汇总', path: '/pms/quality/review-summary', color: 'text-orange-500' }
])

// 模块导航链接
const serviceModuleLinks = [
  { label: '服务审核', path: '/pms/service/audit' },
  { label: '分类管理', path: '/pms/service/category' },
  { label: '服务标准', path: '/pms/service/standard' },
  { label: '定价指导', path: '/pms/service/price-guide' },
  { label: '质量监控', path: '/pms/service/quality-monitor' },
  { label: '违规处理', path: '/pms/service/violation' },
  { label: '优化建议', path: '/pms/service/suggestion' }
]

const appointmentModuleLinks = [
  { label: '预约概览', path: '/pms/appointment/overview' },
  { label: '预约监控', path: '/pms/appointment/monitor' },
  { label: '异常处理', path: '/pms/appointment/exception' },
  { label: '资源统筹', path: '/pms/appointment/resource' }
]

const projectModuleLinks = [
  { label: '项目列表', path: '/pms/project/list' },
  { label: '项目创建', path: '/pms/project/edit' },
  { label: '项目监控', path: '/pms/project/monitor' },
  { label: '效果统计', path: '/pms/project/statistics' }
]

const qualityModuleLinks = [
  { label: '评价汇总', path: '/pms/quality/review-summary' },
  { label: '质量评分', path: '/pms/quality/score' },
  { label: '质量异常', path: '/pms/quality/exception' },
  { label: '标准优化', path: '/pms/quality/standard-optimize' },
  { label: '培训管理', path: '/pms/quality/training' }
]

// 加载数据
const loadDashboardData = async () => {
  try {
    const res = await getPmsDashboardData()
    if (res.code === 200 && res.data) {
      dashboardData.value = res.data
    }
  } catch (error) {
    console.error('加载 PMS 首页数据失败:', error)
    toast.error('加载 PMS 首页数据失败')
  }
}

// 导航到指定路径
const navigateTo = (path: string) => {
  // 这里使用 window.location 或 vue-router，根据实际项目配置
  window.location.href = `#${path}`
}

onMounted(() => {
  loadDashboardData()
})
</script>

<template>
  <div class="pms-dashboard min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
    <!-- 页面标题 -->
    <div class="page-header mb-6">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">PMS 管理平台</h2>
      <p class="text-gray-600">平台管理系统 - 统一管控服务项目、预约、运营项目和服务质量</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
      <!-- 服务项目统计 -->
      <Card class="stat-card service-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <CardContent class="p-5 flex items-center gap-5">
          <div class="stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <BarChart3 :size="40" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">服务项目</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ dashboardData.serviceStats.totalServices }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>待审核：{{ dashboardData.serviceStats.pendingAudits }}</span>
              <span>已上架：{{ dashboardData.serviceStats.activeServices }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 预约统计 -->
      <Card class="stat-card appointment-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <CardContent class="p-5 flex items-center gap-5">
          <div class="stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0">
            <Calendar :size="40" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">预约管理</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ dashboardData.appointmentStats.totalToday }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>待确认：{{ dashboardData.appointmentStats.pendingConfirm }}</span>
              <span>异常：{{ dashboardData.appointmentStats.exceptions }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 运营项目统计 -->
      <Card class="stat-card project-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <CardContent class="p-5 flex items-center gap-5">
          <div class="stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Wrench :size="40" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">运营项目</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ dashboardData.projectStats.totalProjects }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>进行中：{{ dashboardData.projectStats.ongoingProjects }}</span>
              <span>本月完成：{{ dashboardData.projectStats.completedThisMonth }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 服务质量统计 -->
      <Card class="stat-card quality-card hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <CardContent class="p-5 flex items-center gap-5">
          <div class="stat-icon w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <Gauge :size="40" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">服务质量</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ dashboardData.qualityStats.avgRating }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>评价数：{{ dashboardData.qualityStats.totalReviews }}</span>
              <span>投诉：{{ dashboardData.qualityStats.complaints }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 快捷操作和待处理事项 -->
    <div class="content-row grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
      <!-- 快捷操作 -->
      <Card class="lg:col-span-2 shadow-md">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <TrendingUp class="text-blue-500" :size="20" />
            快捷操作
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="quick-actions grid grid-cols-3 gap-5">
            <div
              v-for="action in quickActions"
              :key="action.path"
              class="quick-action-item flex flex-col items-center p-5 rounded-lg bg-gray-100 cursor-pointer hover:bg-blue-50 hover:-translate-y-1 transition-all duration-300"
              @click="navigateTo(action.path)"
            >
              <component :is="action.icon" :size="32" :class="action.color" />
              <span class="action-label mt-2 text-sm text-gray-700">{{ action.label }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- 待处理事项 -->
      <Card class="shadow-md">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <AlertTriangle class="text-amber-500" :size="20" />
            待处理事项
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="space-y-3">
            <div
              v-for="item in todoItems"
              :key="item.id"
              class="todo-item cursor-pointer"
              @click="navigateTo(item.path)"
            >
              <div class="todo-content flex justify-between items-center p-3 rounded-md bg-gray-100 hover:bg-blue-50 transition-all duration-300">
                <div class="flex items-center gap-2">
                  <Badge v-if="item.count > 0" variant="destructive" class="px-2 py-1">
                    {{ item.count }}
                  </Badge>
                  <span class="text-sm text-gray-700">{{ item.title }}</span>
                </div>
                <ChevronRight :size="16" class="text-gray-400" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 模块导航 -->
    <div class="module-row grid grid-cols-1 md:grid-cols-2 gap-5">
      <!-- 服务项目管控 -->
      <Card class="module-card shadow-md hover:shadow-lg transition-shadow">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <BarChart3 class="text-blue-500" :size="20" />
            服务项目管控
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="module-links flex flex-wrap gap-2">
            <Button
              v-for="link in serviceModuleLinks"
              :key="link.path"
              variant="secondary"
              size="sm"
              class="hover:bg-blue-100"
              @click="navigateTo(link.path)"
            >
              {{ link.label }}
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- 预约全局管理 -->
      <Card class="module-card shadow-md hover:shadow-lg transition-shadow">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <Calendar class="text-green-500" :size="20" />
            预约全局管理
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="module-links flex flex-wrap gap-2">
            <Button
              v-for="link in appointmentModuleLinks"
              :key="link.path"
              variant="secondary"
              size="sm"
              class="hover:bg-green-100"
              @click="navigateTo(link.path)"
            >
              {{ link.label }}
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- 运营项目管理 -->
      <Card class="module-card shadow-md hover:shadow-lg transition-shadow">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <Wrench class="text-amber-500" :size="20" />
            运营项目管理
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="module-links flex flex-wrap gap-2">
            <Button
              v-for="link in projectModuleLinks"
              :key="link.path"
              variant="secondary"
              size="sm"
              class="hover:bg-amber-100"
              @click="navigateTo(link.path)"
            >
              {{ link.label }}
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- 服务质量管控 -->
      <Card class="module-card shadow-md hover:shadow-lg transition-shadow">
        <CardHeader class="border-b">
          <CardTitle class="flex items-center gap-2 text-lg">
            <Gauge class="text-red-500" :size="20" />
            服务质量管控
          </CardTitle>
        </CardHeader>
        <CardContent class="p-5">
          <div class="module-links flex flex-wrap gap-2">
            <Button
              v-for="link in qualityModuleLinks"
              :key="link.path"
              variant="secondary"
              size="sm"
              class="hover:bg-red-100"
              @click="navigateTo(link.path)"
            >
              {{ link.label }}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 自定义样式补充 */
</style>
