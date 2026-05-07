<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { TrendingUp, Users, Star, AlertCircle } from 'lucide-vue-next'
import {
  getCreditStatistics,
  getCreditLevelColor,
  getCreditLevelName,
  type CreditStatistics
} from '@/api/merchant/merchant-credit'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'

const loading = ref(false)
const statistics = ref<CreditStatistics | null>(null)

const totalMerchants = computed(() => statistics.value?.totalMerchants || 0)
const averageScore = computed(() => statistics.value?.averageScore || 0)

const levelDistribution = computed(() => {
  if (!statistics.value?.levelDistribution) return []
  return Object.entries(statistics.value.levelDistribution).map(([level, count]) => ({
    level,
    name: getCreditLevelName(level),
    count,
    color: getCreditLevelColor(level),
    percentage: totalMerchants.value > 0 ? Math.round((count / totalMerchants.value) * 100) : 0
  }))
})

const fetchStatistics = async () => {
  loading.value = true
  try {
    statistics.value = await getCreditStatistics()
  } catch (error) {
    toast.error('获取信用统计失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStatistics()
})
</script>

<template>
  <div class="credit-statistics">
    <div class="page-header">
      <h2 class="page-title">信用统计（管理端）</h2>
    </div>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <template v-else-if="statistics">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent class="pt-6">
            <div class="stat-card">
              <Users class="stat-icon" />
              <div class="stat-content">
                <div class="stat-value">{{ totalMerchants }}</div>
                <div class="stat-label">商户总数</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="pt-6">
            <div class="stat-card">
              <Star class="stat-icon" />
              <div class="stat-content">
                <div class="stat-value">{{ averageScore }}</div>
                <div class="stat-label">平均信用分</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="pt-6">
            <div class="stat-card">
              <TrendingUp class="stat-icon" />
              <div class="stat-content">
                <div class="stat-value">{{ levelDistribution.length }}</div>
                <div class="stat-label">信用等级数</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <AlertCircle class="w-5 h-5" />
            信用等级分布
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="level-distribution">
            <div v-for="item in levelDistribution" :key="item.level" class="level-item">
              <div class="level-header">
                <div class="level-info">
                  <span class="level-name" :style="{ color: item.color }">{{ item.name }}</span>
                  <span class="level-count">{{ item.count }} 个商户</span>
                </div>
                <span class="level-percentage">{{ item.percentage }}%</span>
              </div>
              <el-progress
                :percentage="item.percentage"
                :color="item.color"
                :show-text="false"
                :stroke-width="12"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="mt-6">
        <CardHeader>
          <CardTitle>信用等级说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="level-table">
            <div class="level-table-header">
              <span class="col-level">信用等级</span>
              <span class="col-score">分数范围</span>
              <span class="col-desc">等级描述</span>
              <span class="col-count">商户数</span>
            </div>
            <div v-for="item in levelDistribution" :key="item.level" class="level-table-row">
              <span class="col-level">
                <el-tag :color="item.color" style="color: white">{{ item.name }}</el-tag>
              </span>
              <span class="col-score">{{ item.level === 'EXCELLENT' ? '90-100' : item.level === 'GOOD' ? '80-89' : item.level === 'AVERAGE' ? '70-79' : item.level === 'POOR' ? '60-69' : '0-59' }}</span>
              <span class="col-desc">{{ item.name === '优秀' ? '信用极好，享受最高权益' : item.name === '良好' ? '信用良好，享受较多权益' : item.name === '一般' ? '信用一般，基础权益' : item.name === '较差' ? '信用较差，部分功能受限' : '信用差，功能严重受限' }}</span>
              <span class="col-count">{{ item.count }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>

<style scoped>
.credit-statistics {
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

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  color: #409eff;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.level-distribution {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.level-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-name {
  font-size: 14px;
  font-weight: 600;
}

.level-count {
  font-size: 12px;
  color: #909399;
}

.level-percentage {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.level-table {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #f8f9fa;
  border-radius: 6px;
  overflow: hidden;
}

.level-table-header {
  display: grid;
  grid-template-columns: 100px 120px 1fr 80px;
  padding: 12px;
  background: #e9ecef;
  font-weight: 600;
  font-size: 14px;
  color: #495057;
}

.level-table-row {
  display: grid;
  grid-template-columns: 100px 120px 1fr 80px;
  padding: 12px;
  background: white;
  font-size: 14px;
  align-items: center;
}

.col-level {
  font-weight: 600;
}

.col-score {
  color: #909399;
}

.col-desc {
  color: #606266;
}

.col-count {
  text-align: center;
  font-weight: 600;
}

@media (max-width: 768px) {
  .level-table-header,
  .level-table-row {
    grid-template-columns: 80px 80px 1fr;
  }
  
  .col-count {
    display: none;
  }
}
</style>
