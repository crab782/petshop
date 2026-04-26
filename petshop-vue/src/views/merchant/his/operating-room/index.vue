<script setup lang="ts">
const operatingRooms = ref([
  {
    id: 1,
    name: '手术室 A',
    type: '普通手术室',
    status: 'available',
    capacity: 1
  },
  {
    id: 2,
    name: '手术室 B',
    type: '无菌手术室',
    status: 'in_use',
    capacity: 1
  }
])
</script>

<template>
  <div class="operating-room-list">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">手术室列表</h2>
    
    <el-card>
      <el-table :data="operatingRooms" style="width: 100%">
        <el-table-column prop="name" label="手术室名称" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'available' ? 'success' : 'warning'">
              {{ row.status === 'available' ? '可用' : row.status === 'in_use' ? '使用中' : '维护中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="capacity" label="容量" />
        <el-table-column label="操作" width="250">
          <template #default="{ row }">
            <el-button size="small" @click="console.log('查看详情', row)">查看</el-button>
            <el-button size="small" type="primary" @click="$router.push(`/merchant/his/operating-room/schedule/${row.id}`)">排班</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.operating-room-list {
  padding: 20px;
}
</style>
