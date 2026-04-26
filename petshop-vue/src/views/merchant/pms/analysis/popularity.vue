<script setup lang="ts">
import { ref } from 'vue'

const popularityData = ref([
  { service: '宠物洗澡', views: 5200, bookings: 520, conversionRate: 10 },
  { service: '宠物美容', views: 3800, bookings: 380, conversionRate: 10 },
  { service: '宠物医疗', views: 2800, bookings: 280, conversionRate: 10 },
  { service: '宠物寄养', views: 1800, bookings: 180, conversionRate: 10 },
  { service: '宠物训练', views: 1200, bookings: 120, conversionRate: 10 }
])
</script>

<template>
  <div class="pms-popularity">
    <el-card shadow="never">
      <template #header>
        <span class="title">项目热度</span>
      </template>

      <el-table :data="popularityData" border stripe>
        <el-table-column prop="service" label="服务项目" width="200" />
        <el-table-column prop="views" label="浏览量" width="120" />
        <el-table-column prop="bookings" label="预约量" width="120" />
        <el-table-column prop="conversionRate" label="转化率" width="150">
          <template #default="{ row }">
            <el-progress :percentage="row.conversionRate" :show-text="false" />
            <span class="ml-2">{{ row.conversionRate }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="热度排名" width="120">
          <template #default="{ row, $index }">
            <el-tag :type="$index < 3 ? 'warning' : 'info'">
              TOP {{ $index + 1 }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.pms-popularity {
  padding: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
}
</style>
