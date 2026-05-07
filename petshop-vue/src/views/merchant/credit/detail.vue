<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, TrendingUp, Star, AlertCircle, Clock, User, FileText } from 'lucide-vue-next'
import {
  getCreditScoreDetail,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog
} from '@/api/merchant/merchant-credit'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const logs = ref<CreditScoreLog[]>([])

const creditId = computed(() => Number(route.params.id))

const scorePercentage = computed(() => {
  if (!credit.value) return 0
  return Math.round((credit.value.creditScore / 100) * 100)
})

const indicators = computed(() => {
  if (!credit.value) return []
  return [
    {
      name: '履约率',
      value: credit.value.completionRate,
      weight: '30%',
      color: getCreditLevelColor('EXCELLENT'),
      icon: '✓'
    },
    {
      name: '投诉率',
      value: credit.value.complaintRate,
      weight: '25%',
      color: getCreditLevelColor('GOOD'),
      icon: '!'
    },
    {
      name: '服务质量',
      value: credit.value.serviceQualityScore,
      weight: '25%',
      color: getCreditLevelColor('AVERAGE'),
      icon: '★'
    },
    {
      name: '合规经营',
      value: credit.value.complianceScore,
      weight: '20%',
      color: getCreditLevelColor('POOR'),
      icon: '⚖'
    }
  ]
})

const fetchCreditDetail = async () => {
  loading.value = true
  try {
    credit.value = await getCreditScoreDetail(creditId.value)
  } catch (error) {
    toast.error('获取信用详情失败')
  } finally {
    loading.value = false
  }
}

const fetchLogs = async () => {
  try {
    logs.value = await getCreditLogs(creditId.value)
  } catch (error) {
    toast.error('获取信用日志失败')
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCreditDetail()
  fetchLogs()
})
</script>

<template>
  <div class="credit-detail">
    <div class="page-header">
      <Button variant="outline" size="sm" @click="goBack">
        <ArrowLeft class="w-4 h-4 mr-1" />
        返回
      </Button>
      <h2 class="page-title">信用分数详情</h2>
    </div>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <template v-else-if="credit">
      <Card class="mb-6">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Star class="w-5 h-5" />
            信用总览
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="score-section">
              <div class="score-circle" :style="{ borderColor: getCreditLevelColor(credit.creditLevel) }">
                <div class="score-value">{{ credit.creditScore }}</div>
                <div class="score-label">信用分</div>
              </div>
              <div class="mt-3 text-center">
                <el-tag :type="getCreditLevelTagType(credit.creditLevel)" size="large">
                  {{ getCreditLevelName(credit.creditLevel) }}
                </el-tag>
              </div>
              <p class="score-description mt-2 text-sm text-gray-500 text-center">
                信用分数范围：0-100 分
              </p>
            </div>

            <div class="detail-section col-span-2">
              <h3 class="section-title">评分构成</h3>
              <div class="indicator-grid">
                <div v-for="indicator in indicators" :key="indicator.name" class="indicator-card">
                  <div class="indicator-header">
                    <span class="indicator-icon" :style="{ color: indicator.color }">{{ indicator.icon }}</span>
                    <span class="indicator-name">{{ indicator.name }}</span>
                    <span class="indicator-weight">权重 {{ indicator.weight }}</span>
                  </div>
                  <div class="indicator-value">{{ indicator.value }}%</div>
                  <el-progress :percentage="indicator.value" :color="indicator.color" :show-text="false" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Clock class="w-5 h-5" />
              计算信息
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="info-grid">
              <div class="info-row">
                <span class="label">上次计算时间</span>
                <span class="value">{{ formatDateTime(credit.lastCalculationTime || '') }}</span>
              </div>
              <div class="info-row">
                <span class="label">手动调整分数</span>
                <span class="value">{{ credit.manualAdjustScore || 0 }} 分</span>
              </div>
              <div class="info-row">
                <span class="label">调整原因</span>
                <span class="value">{{ credit.adjustReason || '无' }}</span>
              </div>
              <div class="info-row">
                <span class="label">调整时间</span>
                <span class="value">{{ formatDateTime(credit.adjustTime || '') }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <AlertCircle class="w-5 h-5" />
              信用等级说明
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="level-table">
              <div class="level-row" :class="{ active: credit.creditLevel === 'EXCELLENT' }">
                <span class="level-name">优秀</span>
                <span class="level-range">90 - 100</span>
                <span class="level-desc">信用极好，享受最高权益</span>
              </div>
              <div class="level-row" :class="{ active: credit.creditLevel === 'GOOD' }">
                <span class="level-name">良好</span>
                <span class="level-range">80 - 89</span>
                <span class="level-desc">信用良好，享受较多权益</span>
              </div>
              <div class="level-row" :class="{ active: credit.creditLevel === 'AVERAGE' }">
                <span class="level-name">一般</span>
                <span class="level-range">70 - 79</span>
                <span class="level-desc">信用一般，基础权益</span>
              </div>
              <div class="level-row" :class="{ active: credit.creditLevel === 'POOR' }">
                <span class="level-name">较差</span>
                <span class="level-range">60 - 69</span>
                <span class="level-desc">信用较差，部分功能受限</span>
              </div>
              <div class="level-row" :class="{ active: credit.creditLevel === 'BAD' }">
                <span class="level-name">差</span>
                <span class="level-range">0 - 59</span>
                <span class="level-desc">信用差，功能严重受限</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <FileText class="w-5 h-5" />
            信用变更日志
          </CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>
    </template>
  </div>
</template>

<style scoped>
.credit-detail {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.score-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.score-circle {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  border: 5px solid;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.score-value {
  font-size: 42px;
  font-weight: bold;
  color: #303133;
}

.score-label {
  font-size: 14px;
  color: #909399;
}

.score-description {
  font-size: 12px;
}

.detail-section {
  padding-left: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

.indicator-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.indicator-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.indicator-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.indicator-icon {
  font-size: 16px;
  font-weight: bold;
}

.indicator-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.indicator-weight {
  font-size: 12px;
  color: #909399;
  margin-left: auto;
}

.indicator-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #ebeef5;
}

.label {
  font-size: 14px;
  color: #909399;
}

.value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.level-table {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 6px;
  background: #f8f9fa;
  transition: all 0.3s;
}

.level-row.active {
  background: #ecf5ff;
  border: 1px solid #409eff;
}

.level-name {
  font-size: 14px;
  font-weight: 600;
  width: 60px;
}

.level-range {
  font-size: 12px;
  color: #909399;
  width: 80px;
}

.level-desc {
  font-size: 12px;
  color: #606266;
  flex: 1;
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

@media (max-width: 768px) {
  .indicator-grid {
    grid-template-columns: 1fr;
  }
  
  .score-circle {
    width: 120px;
    height: 120px;
  }
  
  .score-value {
    font-size: 32px;
  }
  
  .detail-section {
    padding-left: 0;
  }
}
</style>
