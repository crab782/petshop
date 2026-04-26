<script setup lang="ts">
const prescriptions = ref([
  {
    id: 1,
    petName: '小白',
    doctorName: '李医生',
    medicineCount: 3,
    totalPrice: 150.00,
    status: 'completed',
    createTime: '2024-01-15 10:30'
  }
])
</script>

<template>
  <div class="medicine-prescription">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">处方管理</h2>
    
    <el-card>
      <el-table :data="prescriptions" style="width: 100%">
        <el-table-column prop="petName" label="宠物名称" />
        <el-table-column prop="doctorName" label="医生" />
        <el-table-column prop="medicineCount" label="药品数量" />
        <el-table-column prop="totalPrice" label="总金额">
          <template #default="{ row }">¥{{ row.totalPrice.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button size="small" @click="console.log('查看详情', row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.medicine-prescription {
  padding: 20px;
}
</style>
