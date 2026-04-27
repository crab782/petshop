<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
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
    icon: 'fa fa-ban',
    iconColor: 'red-500',
    path: '/risk-control/sensitive-words',
    description: '管理敏感词库'
  },
  {
    title: '图片审核',
    icon: 'fa fa-image',
    iconColor: 'orange-500',
    path: '/risk-control/image-audits',
    description: '审核违规图片'
  },
  {
    title: '刷单监控',
    icon: 'fa fa-shopping-cart',
    iconColor: 'blue-500',
    path: '/risk-control/brush-orders',
    description: '监控刷单行为'
  },
  {
    title: '规则配置',
    icon: 'fa fa-cog',
    iconColor: 'gray-500',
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

const getLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    'low': 'info',
    'medium': 'warning',
    'high': 'danger',
    'critical': 'danger'
  }
  return typeMap[level] || 'info'
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    'pending': 'warning',
    'processing': 'primary',
    'processed': 'success',
    'ignored': 'info'
  }
  return statusMap[status] || 'info'
}

onMounted(() => {
  currentDate.value = new Date().toLocaleDateString('zh-CN')
  fetchAllData()
})
</script>

<template>
  <div class="risk-control-dashboard">
    <div class="welcome-section">
      <el-card shadow="hover" class="welcome-card">
        <h1 class="welcome-title">风控管理仪表盘</h1>
        <p class="welcome-text">今天是 {{ currentDate }}，请及时处理风险预警！</p>
      </el-card>
    </div>

    <div class="stats-section" v-loading="loading">
      <div class="stats-grid">
        <div v-for="(stat, index) in stats" :key="index" class="stat-item">
          <AdminCard
            :title="stat.title"
            :value="stat.value"
            :subtitle="stat.subtitle"
            :icon="stat.icon"
            :icon-color="stat.iconColor"
          />
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="left-content">
        <div class="warnings-section">
          <el-card shadow="hover" class="warnings-card">
            <template #header>
              <div class="section-header">
                <h2 class="section-title">最新预警</h2>
                <el-button type="primary" link @click="handleQuickAction({ path: '/risk-control' })">
                  查看全部
                </el-button>
              </div>
            </template>
            <div class="warnings-table">
              <el-table :data="recentWarnings" style="width: 100%" v-loading="loading">
                <el-table-column prop="type" label="类型" width="100" />
                <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
                <el-table-column prop="level" label="级别" width="80">
                  <template #default="{ row }">
                    <el-tag :type="getLevelType(row.level)" size="small">
                      {{ row.level === 'low' ? '低' : row.level === 'medium' ? '中' : row.level === 'high' ? '高' : '危急' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="80">
                  <template #default="{ row }">
                    <el-tag :type="getStatusType(row.status)" size="small">
                      {{ row.status === 'pending' ? '待处理' : row.status === 'processing' ? '处理中' : row.status === 'processed' ? '已处理' : '已忽略' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="时间" width="160" />
                <el-table-column label="操作" width="80">
                  <template #default="{ row }">
                    <el-button type="primary" link size="small" @click="handleWarningClick(row)">
                      详情
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-empty v-if="!loading && recentWarnings.length === 0" description="暂无预警信息" />
            </div>
          </el-card>
        </div>
      </div>

      <div class="right-content">
        <div class="distribution-section">
          <el-card shadow="hover" class="distribution-card">
            <template #header>
              <h2 class="section-title">风险类型分布</h2>
            </template>
            <div class="distribution-list">
              <div
                v-for="(item, index) in riskTypeDistribution"
                :key="index"
                class="distribution-item"
              >
                <div class="distribution-info">
                  <span class="distribution-type">{{ item.type }}</span>
                  <span class="distribution-count">{{ item.count }} 个</span>
                </div>
                <el-progress
                  :percentage="item.percentage"
                  :color="index === 0 ? '#F56C6C' : index === 1 ? '#E6A23C' : index === 2 ? '#409EFF' : '#909399'"
                />
              </div>
            </div>
          </el-card>
        </div>

        <div class="quick-actions-section">
          <el-card shadow="hover" class="quick-card">
            <template #header>
              <h2 class="section-title">快捷操作</h2>
            </template>
            <div class="quick-actions">
              <div
                v-for="(action, index) in quickActions"
                :key="index"
                class="quick-action-item"
                @click="handleQuickAction(action)"
              >
                <div class="action-icon" :class="`bg-${action.iconColor}/20`">
                  <i :class="`${action.icon} text-${action.iconColor} text-xl`"></i>
                </div>
                <div class="action-info">
                  <h3 class="action-title">{{ action.title }}</h3>
                  <p class="action-desc">{{ action.description }}</p>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.risk-control-dashboard {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  margin-bottom: 8px;
}

.welcome-card {
  border-radius: 8px;
  overflow: hidden;
}

.welcome-title {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0 0 8px 0;
}

.welcome-text {
  font-size: 16px;
  color: #666666;
  margin: 0;
}

.stats-section {
  margin-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

.left-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.right-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.warnings-card {
  border-radius: 8px;
  overflow: hidden;
}

.warnings-table {
  margin-top: 16px;
}

.distribution-card,
.quick-card {
  border-radius: 8px;
  overflow: hidden;
}

.distribution-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.distribution-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.distribution-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.distribution-type {
  font-size: 14px;
  font-weight: semibold;
  color: #333333;
}

.distribution-count {
  font-size: 13px;
  color: #666666;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 16px;
}

.quick-action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-action-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: var(--el-color-primary);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.action-info {
  text-align: center;
}

.action-title {
  font-size: 14px;
  font-weight: semibold;
  color: #333333;
  margin: 0 0 4px 0;
}

.action-desc {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .right-content {
    flex-direction: row;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .right-content {
    flex-direction: column;
  }
}
</style>
