<template>
  <div class="shop-statistics-container">
    <h2>店铺统计</h2>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card>
          <template #header>今日订单</template>
          <div class="stat-value">{{ stats.todayOrders }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <template #header>今日收入</template>
          <div class="stat-value">¥{{ stats.todayRevenue }}</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const stats = ref({
  todayOrders: 0,
  todayRevenue: 0
})
</script>

<style scoped>
.shop-statistics-container {
  padding: 20px;
}
.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}
</style>
