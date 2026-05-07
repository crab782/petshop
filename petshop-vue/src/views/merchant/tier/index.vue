<template>
  <div class="merchant-tier-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商户分层查看</span>
          <el-button type="primary" @click="fetchTierData">刷新</el-button>
        </div>
      </template>

      <el-descriptions v-if="tierData" :column="2" border>
        <el-descriptions-item label="商户名称">{{ tierData.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="分层等级">
          <el-tag :type="getTierLevelTagType(tierData.tierLevel)">
            {{ tierData.tierLevelName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="月 GMV">{{ formatGmv(tierData.monthlyGmv) }}</el-descriptions-item>
        <el-descriptions-item label="流量倾斜">{{ tierData.trafficBoost }}%</el-descriptions-item>
        <el-descriptions-item label="佣金比例">{{ tierData.commissionRate }}%</el-descriptions-item>
        <el-descriptions-item label="分层开始时间">{{ tierData.tierStartTime }}</el-descriptions-item>
        <el-descriptions-item label="自动升级">
          <el-tag :type="tierData.autoUpgrade ? 'success' : 'info'">
            {{ tierData.autoUpgrade ? '开启' : '关闭' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="自动降级">
          <el-tag :type="tierData.autoDowngrade ? 'success' : 'info'">
            {{ tierData.autoDowngrade ? '开启' : '关闭' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="tierData && tierData.benefits && tierData.benefits.length > 0" class="benefits-section">
        <h3>当前分层权益</h3>
        <el-row :gutter="16">
          <el-col v-for="benefit in tierData.benefits" :key="benefit.id" :span="8">
            <el-card shadow="hover" class="benefit-card">
              <template #header>
                <div class="benefit-header">
                  <el-icon><Star /></el-icon>
                  <span>{{ benefit.benefitName }}</span>
                </div>
              </template>
              <p>{{ benefit.benefitDescription }}</p>
              <p class="benefit-value">权益值：{{ benefit.benefitValue }}</p>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div v-if="tierData" class="tier-progress">
        <h3>分层进度</h3>
        <el-progress
          :percentage="getTierProgress(tierData.tierLevel)"
          :stroke-width="20"
          :format="() => `${tierData.tierLevelName} (${tierData.monthlyGmv} / ${getNextTierGmv(tierData.tierLevel)})`"
        />
        <div class="tier-levels">
          <div
            v-for="tier in TIER_LEVELS"
            :key="tier.level"
            :class="['tier-item', { active: tier.level === tierData.tierLevel }]"
            :style="{ backgroundColor: getTierLevelColor(tier.level) }"
          >
            {{ tier.name }}
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Star } from '@element-plus/icons-vue'
import { getTierByMerchantId, TIER_LEVELS, getTierLevelColor, getTierLevelTagType } from '@/api/merchant/merchant-tier'
import { ElMessage } from 'element-plus'

const tierData = ref<any>(null)
const merchantId = 1

const fetchTierData = async () => {
  try {
    const response = await getTierByMerchantId(merchantId)
    tierData.value = response.data
  } catch (error) {
    ElMessage.error('获取分层信息失败')
  }
}

const formatGmv = (gmv: number) => {
  if (!gmv) return '0'
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(gmv)
}

const getTierProgress = (tierLevel: string): number => {
  const tierIndex = TIER_LEVELS.findIndex(t => t.level === tierLevel)
  if (tierIndex === -1) return 0
  return ((tierIndex + 1) / TIER_LEVELS.length) * 100
}

const getNextTierGmv = (tierLevel: string): string => {
  const tierIndex = TIER_LEVELS.findIndex(t => t.level === tierLevel)
  if (tierIndex === -1 || tierIndex === TIER_LEVELS.length - 1) return '最高等级'
  const nextTier = TIER_LEVELS[tierIndex + 1]
  return nextTier.gmvMin >= 10000 ? `${nextTier.gmvMin / 10000}万` : `${nextTier.gmvMin}`
}

onMounted(() => {
  fetchTierData()
})
</script>

<style scoped>
.merchant-tier-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.benefits-section {
  margin-top: 20px;
}

.benefit-card {
  margin-top: 16px;
}

.benefit-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.benefit-value {
  color: #409eff;
  font-weight: bold;
}

.tier-progress {
  margin-top: 20px;
}

.tier-levels {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  gap: 8px;
}

.tier-item {
  flex: 1;
  text-align: center;
  padding: 8px;
  border-radius: 4px;
  color: #333;
  font-weight: bold;
}

.tier-item.active {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
</style>
