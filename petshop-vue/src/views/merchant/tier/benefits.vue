<template>
  <div class="tier-benefits-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>分层权益管理</span>
          <el-select v-model="selectedTier" placeholder="选择分层等级" @change="fetchBenefits">
            <el-option
              v-for="tier in TIER_LEVELS"
              :key="tier.level"
              :label="tier.name"
              :value="tier.level"
            />
          </el-select>
        </div>
      </template>

      <el-table v-if="benefits.length > 0" :data="benefits" border stripe>
        <el-table-column prop="benefitName" label="权益名称" width="180" />
        <el-table-column prop="benefitType" label="权益类型" width="150">
          <template #default="{ row }">
            {{ row.benefitTypeName || row.benefitType }}
          </template>
        </el-table-column>
        <el-table-column prop="benefitDescription" label="权益描述" />
        <el-table-column prop="benefitValue" label="权益值" width="120" />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'">
              {{ row.isActive ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-else description="暂无权益数据" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getTierBenefits, TIER_LEVELS } from '@/api/merchant/merchant-tier'
import { ElMessage } from 'element-plus'

const selectedTier = ref('GOLD')
const benefits = ref<any[]>([])

const fetchBenefits = async () => {
  try {
    const response = await getTierBenefits(selectedTier.value)
    benefits.value = response.data || []
  } catch (error) {
    ElMessage.error('获取权益列表失败')
  }
}

onMounted(() => {
  fetchBenefits()
})
</script>

<style scoped>
.tier-benefits-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
