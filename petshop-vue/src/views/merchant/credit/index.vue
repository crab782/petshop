<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Star, TrendingUp, AlertCircle, Clock } from 'lucide-vue-next'
import {
  getCreditByMerchantId,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog
} from '@/api/merchant/merchant-credit'

const router = useRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const logs = ref<CreditScoreLog[]>([])

const merchantId = computed(() => 1)

const scorePercentage = computed(() => {
  if (!credit.value) return 0
  return Math.round((credit.value.creditScore / 100) * 100)
})

const fetchCredit = async () => {
  loading.value = true
  try {
    credit.value = await getCreditByMerchantId(merchantId.value)
  } catch (error) {
    toast.error('获取信用信息失败')
  } finally {
    loading.value = false
  }
}

const fetchLogs = async () => {
  try {
    logs.value = await getCreditLogs(merchantId.value)
  } catch (error) {
    toast.error('获取信用日志失败')
  }
}

const viewDetail = () => {
  router.push(`/merchant/credit/detail/${credit.value?.id}`)
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCredit()
  fetchLogs()
})
</script>

<template>
  <div class="merchant-credit">
    <div class="page-header">
      <h2 class="page-title">商户信用查看</h2>
    </div>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <template v-else-if="credit">
      <div class="credit-overview mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="score-card">
            <div class="score-circle" :style="{ borderColor: getCreditLevelColor(credit.creditLevel) }">
              <div class="score-value">{{ credit.creditScore }}</div>
              <div class="score-label">信用分</div>
            </div>
            <div class="mt-3 text-center">
              <el-tag :type="getCreditLevelTagType(credit.creditLevel)" size="large">
                {{ getCreditLevelName(credit.creditLevel) }}
              </el-tag>
            </div>
          </div>

          <div class="info-card">
            <h3 class="info-title">信用指标</h3>
            <div class="info-grid">
              <div class="info-item">
                <div class="item-label">履约率</div>
                <div class="item-value">{{ credit.completionRate }}%</div>
                <el-progress :percentage="credit.completionRate" :color="getCreditLevelColor('EXCELLENT')" />
              </div>
              <div class="info-item">
                <div class="item-label">投诉率</div>
                <div class="item-value">{{ credit.complaintRate }}%</div>
                <el-progress :percentage="credit.complaintRate" :color="getCreditLevelColor('GOOD')" />
              </div>
              <div class="info-item">
                <div class="item-label">服务质量</div>
                <div class="item-value">{{ credit.serviceQualityScore }}%</div>
                <el-progress :percentage="credit.serviceQualityScore" :color="getCreditLevelColor('AVERAGE')" />
              </div>
              <div class="info-item">
                <div class="item-label">合规经营</div>
                <div class="item-value">{{ credit.complianceScore }}%</div>
                <el-progress :percentage="credit.complianceScore" :color="getCreditLevelColor('POOR')" />
              </div>
            </div>
          </div>

          <div class="time-card">
            <h3 class="time-title">信用信息</h3>
            <div class="time-grid">
              <div class="time-item">
                <Clock class="icon" />
                <div>
                  <div class="item-label">上次计算</div>
                  <div class="item-value">{{ formatDateTime(credit.lastCalculationTime || '') }}</div>
                </div>
              </div>
              <div class="time-item">
                <Star class="icon" />
                <div>
                  <div class="item-label">手动调整</div>
                  <div class="item-value">{{ credit.manualAdjustScore || 0 }} 分</div>
                </div>
              </div>
            </div>
            <el-button type="primary" class="mt-4" @click="viewDetail">
              查看详情
            </el-button>
          </div>
        </div>
      </div>

      <div class="credit-logs">
        <h3 class="logs-title">
          <AlertCircle class="icon" />
          信用变更日志
        </h3>
        <el-table :data="logs" border>
          <el-table-column prop="eventDescription" label="事件描述" />
          <el-table-column prop="previousScore" label="变更前" width="100" />
          <el-table-column prop="newScore" label="变更后" width="100" />
          <el-table-column label="等级变化" width="150">
            <template #default="{ row }">
              <div class="level-change">
                <el-tag :type="getCreditLevelTagType(row.previousLevel)" size="small">
                  {{ getCreditLevelName(row.previousLevel) }}
                </el-tag>
                <span class="arrow">→</span>
                <el-tag :type="getCreditLevelTagType(row.newLevel)" size="small">
                  {{ getCreditLevelName(row.newLevel) }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="scoreChange" label="分数变化" width="100">
            <template #default="{ row }">
              <span :class="{ 'text-positive': row.scoreChange > 0, 'text-negative': row.scoreChange < 0 }">
                {{ row.scoreChange > 0 ? '+' : '' }}{{ row.scoreChange }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="createdTime" label="时间" width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.createdTime || '') }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.merchant-credit {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.credit-overview {
  margin-bottom: 24px;
}

.score-card,
.info-card,
.time-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.score-value {
  font-size: 36px;
  font-weight: bold;
  color: #303133;
}

.score-label {
  font-size: 12px;
  color: #909399;
}

.info-title,
.time-title,
.logs-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-label {
  font-size: 12px;
  color: #909399;
}

.item-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.time-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time-item .icon {
  width: 20px;
  height: 20px;
  color: #409eff;
}

.credit-logs {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.level-change {
  display: flex;
  align-items: center;
  gap: 8px;
}

.arrow {
  color: #909399;
}

.text-positive {
  color: #67c23a;
}

.text-negative {
  color: #f56c6c;
}
</style>
