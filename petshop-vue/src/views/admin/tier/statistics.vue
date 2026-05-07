<template>
  <div class="tier-statistics-container">
    <el-row :gutter="16">
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>总商户数</span>
              <el-icon><User /></el-icon>
            </div>
          </template>
          <div class="stat-value">{{ statistics.totalMerchants || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>总月 GMV</span>
              <el-icon><Money /></el-icon>
            </div>
          </template>
          <div class="stat-value">{{ formatGmv(statistics.totalMonthlyGmv) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>本月升级</span>
              <el-icon><Top /></el-icon>
            </div>
          </template>
          <div class="stat-value success">{{ statistics.upgradeCountThisMonth || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>本月降级</span>
              <el-icon><Bottom /></el-icon>
            </div>
          </template>
          <div class="stat-value danger">{{ statistics.downgradeCountThisMonth || 0 }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>分层商户分布</span>
          </template>
          <div v-if="statistics.tierMerchantCount" class="tier-distribution">
            <div
              v-for="(count, tier) in statistics.tierMerchantCount"
              :key="tier"
              class="tier-item"
            >
              <div class="tier-name" :style="{ backgroundColor: getTierLevelColor(tier) }">
                {{ getTierLevelName(tier) }}
              </div>
              <div class="tier-count">{{ count }} 家</div>
              <div class="tier-percent">{{ statistics.tierPercentage?.[tier] || 0 }}%</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>分层 GMV 分布</span>
          </template>
          <div v-if="statistics.tierGmvSum" class="gmv-distribution">
            <div
              v-for="(gmv, tier) in statistics.tierGmvSum"
              :key="tier"
              class="gmv-item"
            >
              <span class="tier-name">{{ getTierLevelName(tier) }}</span>
              <el-progress
                :percentage="getGmvPercentage(gmv, statistics.totalMonthlyGmv)"
                :stroke-width="12"
                :color="getTierLevelColor(tier)"
              />
              <span class="gmv-value">{{ formatGmv(gmv) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 20px;">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>平均佣金比例</span>
              <span class="commission-rate">{{ statistics.avgCommissionRate || 0 }}%</span>
            </div>
          </template>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { User, Money, Top, Bottom } from '@element-plus/icons-vue'
import { getTierStatistics, TIER_LEVELS, getTierLevelColor, getTierLevelName } from '@/api/merchant/merchant-tier'
import { ElMessage } from 'element-plus'

const statistics = ref<any>({})

const fetchStatistics = async () => {
  try {
    const response = await getTierStatistics()
    statistics.value = response.data || {}
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const formatGmv = (gmv: number) => {
  if (!gmv) return '0'
  const wan = gmv / 10000
  return `${wan.toFixed(2)}万`
}

const getGmvPercentage = (gmv: number, total: number): number => {
  if (!total || !gmv) return 0
  return Math.round((gmv / total) * 100)
}

onMounted(() => {
  fetchStatistics()
})
</script>

<style scoped>
.tier-statistics-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  text-align: center;
  margin: 10px 0;
}

.stat-value.success {
  color: #67C23A;
}

.stat-value.danger {
  color: #F56C6C;
}

.tier-distribution {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.tier-item {
  text-align: center;
  flex: 1;
  min-width: 120px;
}

.tier-name {
  padding: 8px;
  border-radius: 4px;
  color: #333;
  font-weight: bold;
}

.tier-count {
  font-size: 18px;
  font-weight: bold;
  margin: 8px 0;
}

.tier-percent {
  color: #909399;
}

.gmv-distribution {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gmv-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gmv-item .tier-name {
  min-width: 60px;
}

.gmv-item .gmv-value {
  min-width: 100px;
  text-align: right;
  font-weight: bold;
}

.commission-rate {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}
</style>
