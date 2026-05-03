<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { AlertTriangle, ClipboardList, CheckCircle, TrendingUp, Ban, Image, ShoppingCart, Settings, Eye, ChevronRight } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import AdminCard from '@/components/AdminCard.vue'

const currentDate = ref('')
const loading = ref(false)

const stats = ref([
  {
    title: '今日预警',
    value: '0',
    subtitle: '个风险预警',
    icon: 'fa fa-exclamation-triangle',
    iconColor: 'red-500'
  },
  {
    title: '待处理',
    value: '0',
    subtitle: '个待处理项',
    icon: 'fa fa-tasks',
    iconColor: 'orange-500'
  },
  {
    title: '已处理',
    value: '0',
    subtitle: '个已处理',
    icon: 'fa fa-check-circle',
    iconColor: 'green-500'
  },
  {
    title: '风险趋势',
    value: '0%',
    subtitle: '较昨日',
    icon: 'fa fa-chart-line',
    iconColor: 'blue-500'
  }
])

const recentWarnings = ref<any[]>([])
const riskTypeDistribution = ref([
  { type: '敏感词', count: 0, percentage: 0 },
  { type: '图片违规', count: 0, percentage: 0 },
  { type: '刷单行为', count: 0, percentage: 0 },
  { type: '价格异常', count: 0, percentage: 0 }
])

const quickActions = [
  {
    title: '敏感词管理',
    icon: Ban,
    iconColor: 'text-red-500',
    iconBg: 'bg-red-100',
    path: '/risk-control/sensitive-words',
    description: '管理敏感词库'
  },
  {
    title: '图片审核',
    icon: Image,
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-100',
    path: '/risk-control/image-audits',
    description: '审核违规图片'
  },
  {
    title: '刷单监控',
    icon: ShoppingCart,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-100',
    path: '/risk-control/brush-orders',
    description: '监控刷单行为'
  },
  {
    title: '规则配置',
    icon: Settings,
    iconColor: 'text-gray-500',
    iconBg: 'bg-gray-100',
    path: '/risk-control/rules',
    description: '配置风控规则'
  }
]

const fetchRiskStats = async () => {
  try {
    const response = await fetch('/api/risk-control/dashboard/stats')
    if (!response.ok) throw new Error('获取风控统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = [
        {
          title: '今日预警',
          value: data.data.todayWarnings?.toString() || '0',
          subtitle: '个风险预警',
          icon: 'fa fa-exclamation-triangle',
          iconColor: 'red-500'
        },
        {
          title: '待处理',
          value: data.data.pendingCount?.toString() || '0',
          subtitle: '个待处理项',
          icon: 'fa fa-tasks',
          iconColor: 'orange-500'
        },
        {
          title: '已处理',
          value: data.data.processedCount?.toString() || '0',
          subtitle: '个已处理',
          icon: 'fa fa-check-circle',
          iconColor: 'green-500'
        },
        {
          title: '风险趋势',
          value: (data.data.trend || 0) + '%',
          subtitle: '较昨日',
          icon: 'fa fa-chart-line',
          iconColor: data.data.trend >= 0 ? 'red-500' : 'green-500'
        }
      ]
    }
  } catch (error) {
    console.error('Error fetching risk stats:', error)
  }
}

const fetchRecentWarnings = async () => {
  try {
    const response = await fetch('/api/risk-control/dashboard/recent-warnings?page=0&pageSize=10')
    if (!response.ok) throw new Error('获取最近预警数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data && data.data.data) {
      recentWarnings.value = data.data.data.map((item: any) => ({
        id: item.id,
        type: item.type,
        content: item.content,
        level: item.level,
        status: item.status,
        createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('zh-CN') : ''
      }))
    }
  } catch (error) {
    console.error('Error fetching recent warnings:', error)
  }
}

const fetchRiskTypeDistribution = async () => {
  try {
    const response = await fetch('/api/risk-control/dashboard/type-distribution')
    if (!response.ok) throw new Error('获取风险类型分布失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      riskTypeDistribution.value = data.data.map((item: any) => ({
        type: item.type,
        count: item.count,
        percentage: item.percentage
      }))
    }
  } catch (error) {
    console.error('Error fetching risk type distribution:', error)
  }
}

const handleWarningClick = (warning: any) => {
  console.log('查看预警:', warning)
}

const handleQuickAction = (action: any) => {
  console.log('快捷操作:', action)
}

const fetchAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchRiskStats(),
      fetchRecentWarnings(),
      fetchRiskTypeDistribution()
    ])
  } catch (error) {
    console.error('Error fetching data:', error)
  } finally {
    loading.value = false
  }
}

const getLevelColor = (level: string) => {
  const colorMap: Record<string, string> = {
    'low': 'bg-gray-100 text-gray-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-orange-100 text-orange-800',
    'critical': 'bg-red-100 text-red-800'
  }
  return colorMap[level] || 'bg-gray-100 text-gray-800'
}

const getLevelLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '危急'
  }
  return labelMap[level] || level
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'processing': 'bg-blue-100 text-blue-800',
    'processed': 'bg-green-100 text-green-800',
    'ignored': 'bg-gray-100 text-gray-800'
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'pending': '待处理',
    'processing': '处理中',
    'processed': '已处理',
    'ignored': '已忽略'
  }
  return labelMap[status] || status
}

const getProgressColor = (index: number) => {
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-blue-500', 'bg-gray-500']
  return colors[index] || 'bg-gray-500'
}

onMounted(() => {
  currentDate.value = new Date().toLocaleDateString('zh-CN')
  fetchAllData()
})
</script>

<template>
  <div class="risk-control-dashboard space-y-6">
    <Card>
      <CardContent class="pt-6">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">风控管理仪表盘</h1>
        <p class="text-gray-600">今天是 {{ currentDate }}，请及时处理风险预警！</p>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="(stat, index) in stats" :key="index">
        <AdminCard
          :title="stat.title"
          :value="stat.value"
          :subtitle="stat.subtitle"
          :icon="stat.icon"
          :icon-color="stat.iconColor"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <Card>
          <CardHeader class="pb-2">
            <div class="flex justify-between items-center">
              <CardTitle class="text-lg">最新预警</CardTitle>
              <Button variant="ghost" size="sm" class="text-primary">
                查看全部
                <ChevronRight class="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div class="relative">
              <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                <div class="flex items-center gap-2">
                  <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <span class="text-sm text-muted-foreground">加载中...</span>
                </div>
              </div>
              <table class="w-full text-sm">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="h-10 px-3 text-left align-middle font-medium w-[100px]">类型</th>
                    <th class="h-10 px-3 text-left align-middle font-medium min-w-[200px]">内容</th>
                    <th class="h-10 px-3 text-left align-middle font-medium w-[80px]">级别</th>
                    <th class="h-10 px-3 text-left align-middle font-medium w-[80px]">状态</th>
                    <th class="h-10 px-3 text-left align-middle font-medium w-[160px]">时间</th>
                    <th class="h-10 px-3 text-left align-middle font-medium w-[80px]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="warning in recentWarnings"
                    :key="warning.id"
                    class="border-b transition-colors hover:bg-muted/50"
                  >
                    <td class="p-3">{{ warning.type }}</td>
                    <td class="p-3 truncate max-w-[200px]" :title="warning.content">{{ warning.content }}</td>
                    <td class="p-3">
                      <Badge :class="getLevelColor(warning.level)">
                        {{ getLevelLabel(warning.level) }}
                      </Badge>
                    </td>
                    <td class="p-3">
                      <Badge :class="getStatusColor(warning.status)">
                        {{ getStatusLabel(warning.status) }}
                      </Badge>
                    </td>
                    <td class="p-3 text-muted-foreground">{{ warning.createdAt }}</td>
                    <td class="p-3">
                      <Button variant="ghost" size="sm" @click="handleWarningClick(warning)">
                        <Eye class="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                  <tr v-if="recentWarnings.length === 0 && !loading">
                    <td colspan="6" class="p-8 text-center text-muted-foreground">
                      暂无预警信息
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-6">
        <Card>
          <CardHeader class="pb-2">
            <CardTitle class="text-lg">风险类型分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div
                v-for="(item, index) in riskTypeDistribution"
                :key="index"
                class="space-y-2"
              >
                <div class="flex justify-between items-center text-sm">
                  <span class="font-medium">{{ item.type }}</span>
                  <span class="text-muted-foreground">{{ item.count }} 个</span>
                </div>
                <Progress :model-value="item.percentage" :class="getProgressColor(index)" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-2">
            <CardTitle class="text-lg">快捷操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-3">
              <div
                v-for="(action, index) in quickActions"
                :key="index"
                class="flex flex-col items-center p-4 border rounded-lg cursor-pointer hover:shadow-md hover:border-primary transition-all"
                @click="handleQuickAction(action)"
              >
                <div :class="['w-12 h-12 rounded-full flex items-center justify-center mb-3', action.iconBg]">
                  <component :is="action.icon" :class="['h-6 w-6', action.iconColor]" />
                </div>
                <h3 class="text-sm font-medium text-center">{{ action.title }}</h3>
                <p class="text-xs text-muted-foreground text-center mt-1">{{ action.description }}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
