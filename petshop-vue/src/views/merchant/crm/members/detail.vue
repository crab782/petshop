<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ElCard,
  ElRow,
  ElCol,
  ElDescriptions,
  ElDescriptionsItem,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElMessage,
  ElEmpty,
  ElAvatar,
  ElIcon,
  ElTabs,
  ElTabPane,
  ElSkeleton,
  ElStatistic,
  ElDivider
} from 'element-plus'
import {
  User,
  Phone,
  Email,
  Calendar,
  TrendCharts,
  ShoppingBag,
  Star,
  ArrowLeft,
  Wallet,
  Clock,
  Document
} from '@element-plus/icons-vue'
import {
  getMemberDetail,
  getMemberPoints,
  type Member,
  type MemberPointLog,
  type MemberLevel
} from '@/api/crm'
import { getMemberLevels } from '@/api/crm'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const memberId = computed(() => Number(route.params.id))

const member = ref<Member | null>(null)
const levels = ref<MemberLevel[]>([])
const pointLogs = ref<MemberPointLog[]>([])
const loading = ref(false)
const pointsLoading = ref(false)

const statusMap: Record<string, { text: string; type: 'success' | 'warning' | 'danger' }> = {
  active: { text: '活跃', type: 'success' },
  inactive: { text: '不活跃', type: 'warning' },
  frozen: { text: '冻结', type: 'danger' }
}

const typeMap: Record<string, { text: string; color: string }> = {
  earn: { text: '获得积分', color: '#67c23a' },
  spend: { text: '消耗积分', color: '#f56c6c' },
  adjust: { text: '调整积分', color: '#409eff' },
  expire: { text: '积分过期', color: '#909399' }
}

const stats = computed(() => {
  if (!member.value) return null
  return {
    totalPoints: member.value.totalPoints || 0,
    availablePoints: member.value.points || 0,
    consumedPoints: (member.value.totalPoints || 0) - (member.value.points || 0),
    consumedAmount: member.value.consumedAmount || 0,
    orderCount: member.value.orderCount || 0
  }
})

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
  } catch (error) {
    console.error('获取会员详情失败:', error)
    ElMessage.error('获取会员详情失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchPointLogs = async () => {
  pointsLoading.value = true
  try {
    const res = await getMemberPoints(memberId.value)
    pointLogs.value = res || []
  } catch (error) {
    console.error('获取积分流水失败:', error)
    ElMessage.error('获取积分流水失败，请稍后重试')
    pointLogs.value = []
  } finally {
    pointsLoading.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const formatDateTime = (date?: string) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return '#909399'
  const colors: Record<string, string> = {
    '普通会员': '#909399',
    '白银会员': '#C0C4CC',
    '黄金会员': '#E6A23C',
    '铂金会员': '#409EFF',
    '钻石会员': '#67C23A'
  }
  return colors[levelName] || '#909399'
}

const handleBack = () => {
  router.back()
}

const handleEditMember = () => {
  router.push(`/merchant/crm/members/edit/${memberId.value}`)
}

const handleViewPoints = () => {
  router.push(`/merchant/crm/points?memberId=${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
  fetchLevels()
  fetchPointLogs()
})
</script>

<template>
  <div class="member-detail">
    <div class="page-header">
      <el-button :icon="ArrowLeft" @click="handleBack">返回</el-button>
      <span class="page-title">会员详情</span>
    </div>

    <el-skeleton :loading="loading" animated :rows="10">
      <template #template>
        <el-card shadow="hover" class="member-card">
          <el-row :gutter="20">
            <el-col :span="6">
              <div style="display: flex; gap: 16px; align-items: center;">
                <el-skeleton-item variant="circle" style="width: 80px; height: 80px;" />
                <div style="flex: 1;">
                  <el-skeleton-item variant="text" style="width: 60%; height: 20px;" />
                  <el-skeleton-item variant="text" style="width: 80%; height: 16px; margin-top: 8px;" />
                </div>
              </div>
            </el-col>
            <el-col :span="18">
              <el-skeleton-item variant="text" style="width: 100%; height: 200px;" />
            </el-col>
          </el-row>
        </el-card>
      </template>

      <template v-if="member">
        <el-row :gutter="20" class="stats-row">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="总积分" :value="stats?.totalPoints || 0">
                <template #prefix>
                  <el-icon class="stat-icon"><Star /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="可用积分" :value="stats?.availablePoints || 0">
                <template #prefix>
                  <el-icon class="stat-icon points-icon"><Wallet /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="已消耗积分" :value="stats?.consumedPoints || 0">
                <template #prefix>
                  <el-icon class="stat-icon consumed-icon"><TrendCharts /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <el-statistic title="消费金额" :value="stats?.consumedAmount || 0" precision="2" suffix="元">
                <template #prefix>
                  <el-icon class="stat-icon amount-icon"><ShoppingBag /></el-icon>
                </template>
              </el-statistic>
            </el-card>
          </el-col>
        </el-row>

        <el-card shadow="hover" class="member-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">基本信息</span>
              <div class="header-actions">
                <el-button type="primary" size="small" @click="handleEditMember">编辑</el-button>
                <el-button type="success" size="small" @click="handleViewPoints">积分管理</el-button>
              </div>
            </div>
          </template>
          
          <div class="member-info">
            <div class="member-avatar-section">
              <el-avatar :src="member.avatar" :size="80">
                <el-icon :size="40"><User /></el-icon>
              </el-avatar>
              <div class="member-level-section">
                <h3 class="member-name">{{ member.username }}</h3>
                <el-tag :color="getLevelColor(member.levelName)" size="large">
                  {{ member.levelName || '普通会员' }}
                </el-tag>
                <el-tag :type="statusMap[member.status]?.type" size="large" style="margin-left: 8px;">
                  {{ statusMap[member.status]?.text }}
                </el-tag>
              </div>
            </div>

            <el-divider />

            <el-descriptions :column="2" border>
              <el-descriptions-item label="会员 ID" label-class-name="label-cell">
                {{ member.id }}
              </el-descriptions-item>
              <el-descriptions-item label="手机号" label-class-name="label-cell">
                <el-icon><Phone /></el-icon>
                {{ member.phone }}
              </el-descriptions-item>
              <el-descriptions-item label="邮箱" label-class-name="label-cell">
                <el-icon><Email /></el-icon>
                {{ member.email || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="生日" label-class-name="label-cell">
                <el-icon><Calendar /></el-icon>
                {{ member.birthday ? formatDate(member.birthday) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="注册时间" label-class-name="label-cell">
                <el-icon><Clock /></el-icon>
                {{ formatDateTime(member.createTime) }}
              </el-descriptions-item>
              <el-descriptions-item label="最后消费" label-class-name="label-cell">
                <el-icon><ShoppingBag /></el-icon>
                {{ member.lastOrderTime ? formatDate(member.lastOrderTime) : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="订单数量" label-class-name="label-cell" :span="2">
                <el-icon><Document /></el-icon>
                {{ member.orderCount }} 单
              </el-descriptions-item>
              <el-descriptions-item label="备注" label-class-name="label-cell" :span="2">
                {{ member.remark || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>

        <el-card shadow="hover" class="points-card" style="margin-top: 20px;">
          <template #header>
            <div class="card-header">
              <span class="card-title">积分流水</span>
              <el-button type="primary" size="small" @click="handleViewPoints">查看全部</el-button>
            </div>
          </template>

          <el-table :data="pointLogs" v-loading="pointsLoading" style="width: 100%" :max-height="400">
            <el-table-column prop="id" label="流水 ID" width="90" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :color="typeMap[row.type]?.color" size="small">
                  {{ typeMap[row.type]?.text }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="points" label="积分" width="100" align="right">
              <template #default="{ row }">
                <span :style="{ color: row.type === 'earn' ? '#67c23a' : '#f56c6c', fontWeight: 'bold' }">
                  {{ row.type === 'earn' ? '+' : '-' }}{{ row.points }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="balance" label="余额" width="100" align="right">
              <template #default="{ row }">
                {{ row.balance }}
              </template>
            </el-table-column>
            <el-table-column prop="source" label="来源" min-width="150" show-overflow-tooltip />
            <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
            <el-table-column prop="createTime" label="时间" width="160">
              <template #default="{ row }">
                {{ formatDateTime(row.createTime) }}
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无积分流水" height="200" />
            </template>
          </el-table>
        </el-card>
      </template>
    </el-skeleton>
  </div>
</template>

<style scoped>
.member-detail {
  padding: 0;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 24px;
  margin-right: 8px;
}

.points-icon {
  color: #67c23a;
}

.consumed-icon {
  color: #f56c6c;
}

.amount-icon {
  color: #409eff;
}

.member-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.member-info {
  padding: 16px 0;
}

.member-avatar-section {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 20px;
}

.member-level-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.member-name {
  margin: 0;
  font-size: 24px;
  color: #303133;
  font-weight: 600;
}

.label-cell {
  width: 120px;
  font-weight: 500;
  color: #606266;
}

:deep(.el-descriptions__label) {
  width: 120px;
}

.points-card {
  border-radius: 12px;
}
</style>
