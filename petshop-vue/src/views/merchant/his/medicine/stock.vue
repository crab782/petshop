<script setup lang="ts">
const stock = ref({
  medicineName: '阿莫西林',
  currentStock: 100,
  minStock: 20,
  maxStock: 500,
  unit: '盒',
  history: [
    { date: '2024-01-15', change: -10, reason: '处方使用', balance: 100 },
    { date: '2024-01-14', change: 50, reason: '采购入库', balance: 110 }
  ]
})
</script>

<template>
  <div class="medicine-stock">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">药品库存</h2>
    
    <el-card class="mb-6">
      <el-descriptions title="库存信息" :column="2" border>
        <el-descriptions-item label="药品名称">{{ stock.medicineName }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">{{ stock.currentStock }} {{ stock.unit }}</el-descriptions-item>
        <el-descriptions-item label="最低库存">{{ stock.minStock }} {{ stock.unit }}</el-descriptions-item>
        <el-descriptions-item label="最高库存">{{ stock.maxStock }} {{ stock.unit }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
    
    <el-card>
      <template #header>
        <h3 class="text-lg font-semibold">库存变动记录</h3>
      </template>
      
      <el-table :data="stock.history" style="width: 100%">
        <el-table-column prop="date" label="日期" />
        <el-table-column prop="change" label="变动数量">
          <template #default="{ row }">
            <span :class="row.change > 0 ? 'text-green-600' : 'text-red-600'">
              {{ row.change > 0 ? '+' : '' }}{{ row.change }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="原因" />
        <el-table-column prop="balance" label="结存" />
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.medicine-stock {
  padding: 20px;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.text-green-600 {
  color: #16a34a;
}

.text-red-600 {
  color: #dc2626;
}

.text-lg {
  font-size: 1.125rem;
}

.font-semibold {
  font-weight: 600;
}
</style>
