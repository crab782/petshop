<script setup lang="ts">
const medicines = ref([
  {
    id: 1,
    name: '阿莫西林',
    type: '抗生素',
    specification: '0.5g*24 粒',
    price: 25.00,
    stock: 100,
    status: 'available'
  },
  {
    id: 2,
    name: '布洛芬',
    type: '止痛药',
    specification: '0.2g*20 粒',
    price: 15.00,
    stock: 50,
    status: 'available'
  }
])
</script>

<template>
  <div class="medicine-list">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">药品列表</h2>
    
    <el-card>
      <el-table :data="medicines" style="width: 100%">
        <el-table-column prop="name" label="药品名称" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="specification" label="规格" />
        <el-table-column prop="price" label="价格">
          <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'available' ? 'success' : 'danger'">
              {{ row.status === 'available' ? '有货' : '缺货' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="console.log('查看详情', row)">查看</el-button>
            <el-button size="small" type="primary" @click="console.log('编辑', row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.medicine-list {
  padding: 20px;
}
</style>
