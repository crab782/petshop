<script setup lang="ts">
const operatingRoom = ref({
  id: 1,
  name: '手术室 A',
  type: '普通手术室',
  status: 'available',
  capacity: 1,
  equipment: '无影灯、麻醉机、监护仪'
})
</script>

<template>
  <div class="operating-room-detail">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">手术室详情</h2>
    
    <el-card>
      <el-descriptions title="基本信息" :column="2" border>
        <el-descriptions-item label="手术室名称">{{ operatingRoom.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ operatingRoom.type }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ operatingRoom.status }}</el-descriptions-item>
        <el-descriptions-item label="容量">{{ operatingRoom.capacity }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>设备信息</el-divider>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="设备">{{ operatingRoom.equipment }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="mt-6">
        <el-button @click="$router.back()">返回</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.operating-room-detail {
  padding: 20px;
}

.mt-6 {
  margin-top: 1.5rem;
}
</style>
