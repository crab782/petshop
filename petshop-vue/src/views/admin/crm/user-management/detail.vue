<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Back, User, ShoppingBag, Clock, TrendCharts, DataLine } from '@element-plus/icons-vue'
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
    ElMessage.error('用户 ID 无效')
    return
  }
  
  loading.value = true
  try {
    // 加载用户详情
    user.value = await getUserDetail(userId)
    
    // 加载用户画像
    portrait.value = await getUserPortrait(userId)
    
    // 加载消费行为
    consumption.value = await getConsumptionBehavior(userId)
    
    // 加载活跃度统计
    activityStats.value = await getActivityStats(userId)
    
    // 加载行为记录
    const behaviorResponse = await getUserBehaviors(userId, {
      page: behaviorPagination.current,
      pageSize: behaviorPagination.pageSize
    })
    behaviors.value = behaviorResponse.data
    behaviorPagination.total = behaviorResponse.total
    
    // 加载违规记录
    violations.value = await getUserViolations(userId)
    
    // 初始化图表
    await nextTick()
    initCharts()
  } catch (error) {
    ElMessage.error('加载用户数据失败')
    console.error('Error loading user data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!consumptionChartRef.value || !activityChartRef.value || !categoryChartRef.value) return
  
  // 消费趋势图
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
  
  // 活跃度趋势图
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
  
  // 类别偏好图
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
  
  // 窗口大小变化时重新渲染图表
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
    ElMessage.error('加载行为记录失败')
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

const getViolationLevelType = (level: string) => {
  const levelMap: Record<string, string> = {
    warning: 'info',
    minor: 'warning',
    serious: 'danger',
    critical: 'danger'
  }
  return levelMap[level] || 'info'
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
  <div class="user-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ name: 'admin-crm-users' }">用户管理</el-breadcrumb-item>
      <el-breadcrumb-item>用户详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="back-card">
      <el-button @click="handleBack" :icon="Back">
        返回
      </el-button>
    </el-card>

    <div v-loading="loading" class="content">
      <template v-if="user">
        <!-- 用户基本信息 -->
        <el-card shadow="hover" class="info-card">
          <template #header>
            <div class="card-header">
              <el-icon><User /></el-icon>
              <span>用户基本信息</span>
            </div>
          </template>
          
          <el-descriptions :column="3" border>
            <el-descriptions-item label="用户 ID">{{ user.id }}</el-descriptions-item>
            <el-descriptions-item label="用户名">{{ user.username }}</el-descriptions-item>
            <el-descriptions-item label="性别">
              {{ user.gender === 'male' ? '男' : user.gender === 'female' ? '女' : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="手机号">{{ user.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ user.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生日">{{ user.birthday || '-' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="user.status === 'active' ? 'success' : user.status === 'frozen' ? 'danger' : 'info'">
                {{ user.status === 'active' ? '正常' : user.status === 'frozen' ? '冻结' : '不活跃' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="风险等级">
              <el-tag :type="user.riskLevel === 'high' ? 'danger' : user.riskLevel === 'medium' ? 'warning' : 'success'" v-if="user.riskLevel">
                {{ user.riskLevel === 'high' ? '高' : user.riskLevel === 'medium' ? '中' : '低' }}
              </el-tag>
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="注册时间">{{ user.createTime }}</el-descriptions-item>
          </el-descriptions>
          
          <div class="tags-section" v-if="user.tags && user.tags.length > 0">
            <span class="tags-label">用户标签：</span>
            <el-tag
              v-for="tag in user.tags"
              :key="tag.id"
              size="small"
              :style="{ backgroundColor: tag.color, borderColor: tag.color, color: '#fff' }"
              style="margin-right: 8px; margin-bottom: 8px;"
            >
              {{ tag.name }}
            </el-tag>
          </div>
        </el-card>

        <!-- 用户画像 -->
        <el-card shadow="hover" class="portrait-card" v-if="portrait">
          <template #header>
            <div class="card-header">
              <el-icon><DataLine /></el-icon>
              <span>用户画像</span>
            </div>
          </template>
          
          <el-descriptions :column="4" border>
            <el-descriptions-item label="总消费">
              <span class="highlight">¥{{ portrait.totalConsumption.toFixed(2) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="订单数">
              <span>{{ portrait.orderCount }} 单</span>
            </el-descriptions-item>
            <el-descriptions-item label="平均客单价">
              <span>¥{{ portrait.avgOrderValue.toFixed(2) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="访问频率">
              <span>{{ portrait.visitFrequency || 0 }} 次/月</span>
            </el-descriptions-item>
            <el-descriptions-item label="流失风险">
              <el-tag :type="portrait.churnRisk === 'high' ? 'danger' : portrait.churnRisk === 'medium' ? 'warning' : 'success'">
                {{ portrait.churnRisk === 'high' ? '高' : portrait.churnRisk === 'medium' ? '中' : '低' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="年龄段">{{ portrait.ageRange || '-' }}</el-descriptions-item>
            <el-descriptions-item label="活跃时段">
              {{ portrait.activeTimeSlots?.join('、') || '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 消费行为统计 -->
        <el-card shadow="hover" class="stats-card" v-if="consumption">
          <template #header>
            <div class="card-header">
              <el-icon><ShoppingBag /></el-icon>
              <span>消费行为统计</span>
            </div>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="6">
              <el-statistic title="总消费金额" :value="consumption.totalConsumption" precision="2">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="本月消费" :value="consumption.monthConsumption" precision="2">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="本周消费" :value="consumption.weekConsumption" precision="2">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
            <el-col :span="6">
              <el-statistic title="平均订单" :value="consumption.avgOrderValue" precision="2">
                <template #prefix>¥</template>
              </el-statistic>
            </el-col>
          </el-row>
          
          <div ref="consumptionChartRef" class="chart" style="height: 300px; margin-top: 20px;"></div>
        </el-card>

        <!-- 消费类别偏好 -->
        <el-card shadow="hover" class="category-card" v-if="consumption">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>消费类别偏好</span>
            </div>
          </template>
          
          <div ref="categoryChartRef" class="chart" style="height: 300px;"></div>
        </el-card>

        <!-- 活跃度统计 -->
        <el-card shadow="hover" class="activity-card" v-if="activityStats">
          <template #header>
            <div class="card-header">
              <el-icon><Clock /></el-icon>
              <span>活跃度统计</span>
            </div>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="6">
              <el-statistic title="总登录次数" :value="activityStats.totalLogins" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="本月登录" :value="activityStats.monthLogins" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="本周登录" :value="activityStats.weekLogins" />
            </el-col>
            <el-col :span="6">
              <el-statistic title="活跃天数" :value="activityStats.activeDays" />
            </el-col>
          </el-row>
          
          <div ref="activityChartRef" class="chart" style="height: 300px; margin-top: 20px;"></div>
        </el-card>

        <!-- 用户行为记录 -->
        <el-card shadow="hover" class="behavior-card">
          <template #header>
            <div class="card-header">
              <el-icon><DataLine /></el-icon>
              <span>用户行为记录</span>
            </div>
          </template>
          
          <el-table :data="behaviors" stripe>
            <el-table-column prop="type" label="行为类型" width="100">
              <template #default="{ row }">
                <el-tag size="small">{{ getBehaviorTypeLabel(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="action" label="行为描述" min-width="200" />
            <el-table-column prop="targetName" label="目标对象" min-width="150">
              <template #default="{ row }">
                {{ row.targetName || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="ipAddress" label="IP 地址" width="140">
              <template #default="{ row }">
                {{ row.ipAddress || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="device" label="设备" width="120">
              <template #default="{ row }">
                {{ row.device || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" width="180" />
          </el-table>
          
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="behaviorPagination.current"
              :page-size="behaviorPagination.pageSize"
              :total="behaviorPagination.total"
              layout="prev, pager, next"
              @current-change="handleBehaviorPageChange"
            />
          </div>
        </el-card>

        <!-- 违规记录 -->
        <el-card shadow="hover" class="violation-card" v-if="violations && violations.length > 0">
          <template #header>
            <div class="card-header">
              <el-icon><View /></el-icon>
              <span>违规记录 ({{ violations.length }})</span>
            </div>
          </template>
          
          <el-table :data="violations" stripe>
            <el-table-column prop="type" label="违规类型" width="100" />
            <el-table-column prop="description" label="描述" min-width="200" />
            <el-table-column prop="level" label="等级" width="80">
              <template #default="{ row }">
                <el-tag :type="getViolationLevelType(row.level)" size="small">
                  {{ getViolationLevelLabel(row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'processed' ? 'success' : 'warning'" size="small">
                  {{ row.status === 'pending' ? '待处理' : row.status === 'processed' ? '已处理' : '已申诉' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="penalty" label="处罚" min-width="150">
              <template #default="{ row }">
                {{ row.penalty || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" width="180" />
          </el-table>
        </el-card>
      </template>
    </div>
  </div>
</template>

<style scoped>
.user-detail {
  padding: 0;
}

.back-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card,
.portrait-card,
.stats-card,
.category-card,
.activity-card,
.behavior-card,
.violation-card {
  margin-bottom: 0;
}

.tags-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.tags-label {
  font-weight: bold;
  margin-right: 8px;
}

.highlight {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}

.chart {
  width: 100%;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
