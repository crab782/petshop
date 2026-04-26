<script setup lang="ts">
import { ref } from 'vue'

const revenueData = ref({
  serviceRevenue: 358900,
  productRevenue: 100000,
  totalRevenue: 458900,
  growthRate: 15.8
})
</script>

<template>
  <div class="pms-revenue">
    <el-card shadow="never">
      <template #header>
        <span class="title">营收分析</span>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="服务收入">
          ¥{{ (revenueData.serviceRevenue / 10000).toFixed(2) }}万
        </el-descriptions-item>
        <el-descriptions-item label="商品收入">
          ¥{{ (revenueData.productRevenue / 10000).toFixed(2) }}万
        </el-descriptions-item>
        <el-descriptions-item label="总收入">
          <span class="text-primary font-semibold">
            ¥{{ (revenueData.totalRevenue / 10000).toFixed(2) }}万
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="环比增长率">
          <span class="text-green-600">
            +{{ revenueData.growthRate }}%
          </span>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.pms-revenue {
  padding: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
}
</style>
