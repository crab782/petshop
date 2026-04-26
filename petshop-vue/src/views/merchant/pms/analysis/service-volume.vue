<script setup lang="ts">
import { ref } from 'vue'

const serviceVolumeData = ref([
  { service: '宠物洗澡', count: 520, percentage: 35 },
  { service: '宠物美容', count: 380, percentage: 26 },
  { service: '宠物医疗', count: 280, percentage: 19 },
  { service: '宠物寄养', count: 180, percentage: 12 },
  { service: '其他', count: 120, percentage: 8 }
])
</script>

<template>
  <div class="pms-service-volume">
    <el-card shadow="never">
      <template #header>
        <span class="title">服务量分析</span>
      </template>

      <el-table :data="serviceVolumeData" border stripe>
        <el-table-column prop="service" label="服务项目" width="200" />
        <el-table-column prop="count" label="服务次数" width="150" />
        <el-table-column prop="percentage" label="占比" width="150">
          <template #default="{ row }">
            <div class="progress-container">
              <el-progress :percentage="row.percentage" :show-text="false" />
              <span class="ml-2">{{ row.percentage }}%</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.pms-service-volume {
  padding: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.progress-container {
  display: flex;
  align-items: center;
}
</style>
