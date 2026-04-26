<script setup lang="ts">
import { ref } from 'vue'

const technicians = ref([
  { id: 1, name: '技师 A', completedCount: 180, avgRating: 4.9, revenue: 58000 },
  { id: 2, name: '技师 B', completedCount: 165, avgRating: 4.8, revenue: 52000 },
  { id: 3, name: '技师 C', completedCount: 150, avgRating: 4.7, revenue: 48000 }
])
</script>

<template>
  <div class="pms-performance">
    <el-card shadow="never">
      <template #header>
        <span class="title">技师绩效</span>
      </template>

      <el-table :data="technicians" border stripe>
        <el-table-column prop="name" label="技师姓名" width="150" />
        <el-table-column prop="completedCount" label="完成单数" width="120" />
        <el-table-column prop="avgRating" label="平均评分" width="150">
          <template #default="{ row }">
            <el-rate v-model="row.avgRating" disabled size="small" />
            <span class="ml-2">{{ row.avgRating }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="创造收入" width="150">
          <template #default="{ row }">
            <span class="text-primary">¥{{ (row.revenue / 10000).toFixed(2) }}万</span>
          </template>
        </el-table-column>
        <el-table-column label="绩效排名" width="120">
          <template #default="{ row, $index }">
            <el-tag :type="$index === 0 ? 'success' : $index === 1 ? 'warning' : 'info'">
              TOP {{ $index + 1 }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.pms-performance {
  padding: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
}
</style>
