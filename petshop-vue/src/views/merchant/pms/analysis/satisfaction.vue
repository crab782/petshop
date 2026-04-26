<script setup lang="ts">
import { ref } from 'vue'

const satisfactionData = ref({
  avgRating: 4.8,
  totalReviews: 1258,
  distribution: [
    { stars: 5, count: 980, percentage: 78 },
    { stars: 4, count: 200, percentage: 16 },
    { stars: 3, count: 50, percentage: 4 },
    { stars: 2, count: 18, percentage: 1.4 },
    { stars: 1, count: 10, percentage: 0.6 }
  ]
})
</script>

<template>
  <div class="pms-satisfaction">
    <el-card shadow="never">
      <template #header>
        <span class="title">满意度分析</span>
      </template>

      <div class="satisfaction-overview mb-4">
        <div class="avg-rating">
          <div class="rating-value">{{ satisfactionData.avgRating }}</div>
          <div class="rating-stars">
            <el-rate v-model="satisfactionData.avgRating" disabled />
          </div>
          <div class="rating-count">共 {{ satisfactionData.totalReviews }} 条评价</div>
        </div>
      </div>

      <el-table :data="satisfactionData.distribution" border stripe>
        <el-table-column label="评分" width="150">
          <template #default="{ row }">
            <div class="flex items-center gap-2">
              <span>{{ row.stars }}星</span>
              <el-rate v-model="row.stars" disabled size="small" />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="count" label="评价数" width="150" />
        <el-table-column prop="percentage" label="占比" width="200">
          <template #default="{ row }">
            <el-progress :percentage="row.percentage" :show-text="false" />
            <span class="ml-2">{{ row.percentage }}%</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.pms-satisfaction {
  padding: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.satisfaction-overview {
  display: flex;
  justify-content: center;
  padding: 24px;
  background: #f5f7fa;
  border-radius: 8px;
}

.avg-rating {
  text-align: center;
}

.rating-value {
  font-size: 48px;
  font-weight: 600;
  color: #409EFF;
}

.rating-stars {
  margin: 8px 0;
}

.rating-count {
  font-size: 14px;
  color: #909399;
}
</style>
