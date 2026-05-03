<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { ArrowLeft, User, ShoppingBag, Clock, TrendingUp, ChartLine, Eye } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getUserDetail,
  getUserPortrait,
  getConsumptionBehavior,
  getActivityStats,
  getUserBehaviors,
  getUserViolations
} from '@/api/admin/crm'
import type { CRMUser, UserPortrait, ConsumptionBehavior, ActivityStats, UserBehavior, ViolationRecord } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const user = ref<CRMUser | null>(null)
const portrait = ref<UserPortrait | null>(null)
const consumption = ref<ConsumptionBehavior | null>(null)
const activityStats = ref<ActivityStats | null>(null)
const behaviors = ref<UserBehavior[]>([])
const violations = ref<ViolationRecord[]>([])

const consumptionChartRef = ref<HTMLElement | null>(null)
const activityChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)
let consumptionChart: echarts.ECharts | null = null
let activityChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null

const behaviorPagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0
})

const loadUserData = async () => {
  const userId = Number(route.params.id)
  if (!userId) {
    toast.error('用户 ID 无效')
    return
  }
  
  loading.value = true
  try {
    user.value = await getUserDetail(userId)
    portrait.value = await getUserPortrait(userId)
    consumption.value = await getConsumptionBehavior(userId)
    activityStats.value = await getActivityStats(userId)
    
    const behaviorResponse = await getUserBehaviors(userId, {
      page: behaviorPagination.current,
      pageSize: behaviorPagination.pageSize
    })
    behaviors.value = behaviorResponse.data
    behaviorPagination.total = behaviorResponse.total
    
    violations.value = await getUserViolations(userId)
    
    await nextTick()
    initCharts()
  } catch (error) {
    toast.error('加载用户数据失败')
    console.error('Error loading user data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!consumptionChartRef.value || !activityChartRef.value || !categoryChartRef.value) return
  
  if (consumptionChart) {
    consumptionChart.dispose()
  }
  consumptionChart = echarts.init(consumptionChartRef.value)
  
  const consumptionOption: EChartsOption = {
    title: {
      text: '消费趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['消费金额', '订单数'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: consumption.value?.consumptionTrend.map(item => item.date) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '金额 (元)',
        position: 'left'
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '消费金额',
        type: 'bar',
        data: consumption.value?.consumptionTrend.map(item => item.amount) || [],
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: consumption.value?.consumptionTrend.map(item => item.orderCount) || [],
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }
  
  consumptionChart.setOption(consumptionOption)
  
  if (activityChart) {
    activityChart.dispose()
  }
  activityChart = echarts.init(activityChartRef.value)
  
  const activityOption: EChartsOption = {
    title: {
      text: '活跃度趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['登录次数', '行为次数'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: activityStats.value?.activityTrend.map(item => item.date) || []
    },
    yAxis: {
      type: 'value',
      name: '次数'
    },
    series: [
      {
        name: '登录次数',
        type: 'line',
        data: activityStats.value?.activityTrend.map(item => item.logins) || [],
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '行为次数',
        type: 'line',
        data: activityStats.value?.activityTrend.map(item => item.actions) || [],
        itemStyle: {
          color: '#F56C6C'
        },
        areaStyle: {
          opacity: 0.3
        }
      }
    ]
  }
  
  activityChart.setOption(activityOption)
  
  if (categoryChart) {
    categoryChart.dispose()
  }
  categoryChart = echarts.init(categoryChartRef.value)
  
  const categoryOption: EChartsOption = {
    title: {
      text: '消费类别偏好',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}元 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '消费金额',
        type: 'pie',
        radius: '60%',
        data: consumption.value?.categoryPreference.map(item => ({
          name: item.category,
          value: item.amount
        })) || [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  categoryChart.setOption(categoryOption)
  
  window.addEventListener('resize', () => {
    consumptionChart?.resize()
    activityChart?.resize()
    categoryChart?.resize()
  })
}

const handleBehaviorPageChange = async (page: number) => {
  const userId = Number(route.params.id)
  if (!userId) return
  
  try {
    const response = await getUserBehaviors(userId, {
      page,
      pageSize: behaviorPagination.pageSize
    })
    behaviors.value = response.data
    behaviorPagination.current = page
    behaviorPagination.total = response.total
  } catch (error) {
    toast.error('加载行为记录失败')
  }
}

const getBehaviorTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    login: '登录',
    view: '浏览',
    order: '订单',
    appointment: '预约',
    review: '评价',
    favorite: '收藏',
    cart: '购物车'
  }
  return typeMap[type] || type
}

const getViolationLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    warning: { variant: 'outline', label: '警告' },
    minor: { variant: 'secondary', label: '轻微' },
    serious: { variant: 'destructive', label: '严重' },
    critical: { variant: 'destructive', label: '危急' }
  }
  return map[level] || { variant: 'outline', label: level }
}

const getViolationLevelLabel = (level: string) => {
  const levelMap: Record<string, string> = {
    warning: '警告',
    minor: '轻微',
    serious: '严重',
    critical: '危急'
  }
  return levelMap[level] || level
}

const handleBack = () => {
  router.back()
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
    inactive: { variant: 'secondary', label: '不活跃' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: '-' }
}

const getChurnRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'outline', label: '-' }
}

const totalBehaviorPages = () => Math.ceil(behaviorPagination.total / behaviorPagination.pageSize)

onMounted(() => {
  loadUserData()
})

onBeforeUnmount(() => {
  consumptionChart?.dispose()
  activityChart?.dispose()
  categoryChart?.dispose()
})
</script>

<template>
  <div class="user-detail space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <router-link :to="{ name: 'admin-crm-users' }" class="hover:text-foreground">用户管理</router-link>
      <span>/</span>
      <span class="text-foreground">用户详情</span>
    </nav>

    <Card>
      <CardContent class="pt-6">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" /> 返回
        </Button>
      </CardContent>
    </Card>

    <div v-if="loading" class="text-center py-8 text-muted-foreground">
      加载中...
    </div>

    <template v-else-if="user">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <User class="h-5 w-5" /> 用户基本信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">用户 ID</span>
              <p class="font-medium">{{ user.id }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">用户名</span>
              <p class="font-medium">{{ user.username }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">性别</span>
              <p class="font-medium">{{ user.gender === 'male' ? '男' : user.gender === 'female' ? '女' : '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">手机号</span>
              <p class="font-medium">{{ user.phone || '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">邮箱</span>
              <p class="font-medium">{{ user.email || '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">生日</span>
              <p class="font-medium">{{ user.birthday || '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">状态</span>
              <Badge :variant="getStatusBadge(user.status).variant">
                {{ getStatusBadge(user.status).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">风险等级</span>
              <Badge v-if="user.riskLevel" :variant="getRiskBadge(user.riskLevel).variant">
                {{ getRiskBadge(user.riskLevel).label }}
              </Badge>
              <span v-else>-</span>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">注册时间</span>
              <p class="font-medium">{{ user.createTime }}</p>
            </div>
          </div>
          
          <div v-if="user.tags && user.tags.length > 0" class="mt-4 pt-4 border-t">
            <span class="text-sm font-medium mr-2">用户标签：</span>
            <div class="flex flex-wrap gap-2 mt-2">
              <Badge
                v-for="tag in user.tags"
                :key="tag.id"
                :style="{ backgroundColor: tag.color, color: '#fff' }"
              >
                {{ tag.name }}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="portrait">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <ChartLine class="h-5 w-5" /> 用户画像
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">总消费</span>
              <p class="font-medium text-lg text-red-500">¥{{ portrait.totalConsumption.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">订单数</span>
              <p class="font-medium">{{ portrait.orderCount }} 单</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">平均客单价</span>
              <p class="font-medium">¥{{ portrait.avgOrderValue.toFixed(2) }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">访问频率</span>
              <p class="font-medium">{{ portrait.visitFrequency || 0 }} 次/月</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">流失风险</span>
              <Badge :variant="getChurnRiskBadge(portrait.churnRisk).variant">
                {{ getChurnRiskBadge(portrait.churnRisk).label }}
              </Badge>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">年龄段</span>
              <p class="font-medium">{{ portrait.ageRange || '-' }}</p>
            </div>
            <div class="space-y-1">
              <span class="text-sm text-muted-foreground">活跃时段</span>
              <p class="font-medium">{{ portrait.activeTimeSlots?.join('、') || '-' }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card v-if="consumption">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <ShoppingBag class="h-5 w-5" /> 消费行为统计
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">总消费金额</p>
              <p class="text-2xl font-bold text-primary">¥{{ consumption.totalConsumption.toFixed(2) }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">本月消费</p>
              <p class="text-2xl font-bold text-primary">¥{{ consumption.monthConsumption.toFixed(2) }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">本周消费</p>
              <p class="text-2xl font-bold text-primary">¥{{ consumption.weekConsumption.toFixed(2) }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">平均订单</p>
              <p class="text-2xl font-bold text-primary">¥{{ consumption.avgOrderValue.toFixed(2) }}</p>
            </div>
          </div>
          <div ref="consumptionChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card v-if="consumption">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <TrendingUp class="h-5 w-5" /> 消费类别偏好
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="categoryChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card v-if="activityStats">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Clock class="h-5 w-5" /> 活跃度统计
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">总登录次数</p>
              <p class="text-2xl font-bold">{{ activityStats.totalLogins }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">本月登录</p>
              <p class="text-2xl font-bold">{{ activityStats.monthLogins }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">本周登录</p>
              <p class="text-2xl font-bold">{{ activityStats.weekLogins }}</p>
            </div>
            <div class="text-center p-4 bg-muted/50 rounded-lg">
              <p class="text-sm text-muted-foreground">活跃天数</p>
              <p class="text-2xl font-bold">{{ activityStats.activeDays }}</p>
            </div>
          </div>
          <div ref="activityChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <ChartLine class="h-5 w-5" /> 用户行为记录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="border rounded-lg overflow-hidden">
            <table class="w-full">
              <thead class="bg-muted/50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium">行为类型</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">行为描述</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">目标对象</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">IP 地址</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">设备</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">时间</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="behavior in behaviors" :key="behavior.id" class="hover:bg-muted/50">
                  <td class="px-4 py-3">
                    <Badge variant="outline">{{ getBehaviorTypeLabel(behavior.type) }}</Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ behavior.action }}</td>
                  <td class="px-4 py-3 text-sm">{{ behavior.targetName || '-' }}</td>
                  <td class="px-4 py-3 text-sm">{{ behavior.ipAddress || '-' }}</td>
                  <td class="px-4 py-3 text-sm">{{ behavior.device || '-' }}</td>
                  <td class="px-4 py-3 text-sm">{{ behavior.createTime }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="flex items-center justify-end gap-2 mt-4">
            <Button
              variant="outline"
              size="icon"
              :disabled="behaviorPagination.current === 1"
              @click="handleBehaviorPageChange(behaviorPagination.current - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="text-sm">
              {{ behaviorPagination.current }} / {{ totalBehaviorPages() }}
            </span>
            <Button
              variant="outline"
              size="icon"
              :disabled="behaviorPagination.current >= totalBehaviorPages()"
              @click="handleBehaviorPageChange(behaviorPagination.current + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card v-if="violations && violations.length > 0">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Eye class="h-5 w-5" /> 违规记录 ({{ violations.length }})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="border rounded-lg overflow-hidden">
            <table class="w-full">
              <thead class="bg-muted/50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium">违规类型</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">处罚</th>
                  <th class="px-4 py-3 text-left text-sm font-medium">时间</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="violation in violations" :key="violation.id" class="hover:bg-muted/50">
                  <td class="px-4 py-3 text-sm">{{ violation.type }}</td>
                  <td class="px-4 py-3 text-sm">{{ violation.description }}</td>
                  <td class="px-4 py-3">
                    <Badge :variant="getViolationLevelBadge(violation.level).variant">
                      {{ getViolationLevelLabel(violation.level) }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <Badge :variant="violation.status === 'processed' ? 'default' : 'secondary'">
                      {{ violation.status === 'pending' ? '待处理' : violation.status === 'processed' ? '已处理' : '已申诉' }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ violation.penalty || '-' }}</td>
                  <td class="px-4 py-3 text-sm">{{ violation.createTime }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>
