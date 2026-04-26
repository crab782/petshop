<script setup lang="ts">
const hospitalizations = ref([
  {
    id: 1,
    petName: '小白',
    ownerName: '张先生',
    roomNumber: 'A101',
    bedNumber: '01',
    admissionDate: '2024-01-15',
    status: 'hospitalized'
  }
])
</script>

<template>
  <div class="hospitalization-list">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">住院列表</h2>
    
    <el-card>
      <el-table :data="hospitalizations" style="width: 100%">
        <el-table-column prop="petName" label="宠物名称" />
        <el-table-column prop="ownerName" label="主人" />
        <el-table-column prop="roomNumber" label="房间号" />
        <el-table-column prop="bedNumber" label="床位号" />
        <el-table-column prop="admissionDate" label="入院日期" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'hospitalized' ? 'success' : 'info'">
              {{ row.status === 'hospitalized' ? '住院中' : '已出院' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="console.log('查看详情', row)">查看</el-button>
            <el-button 
              v-if="row.status === 'hospitalized'"
              size="small" 
              type="danger"
              @click="console.log('办理出院', row)"
            >
              出院
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.hospitalization-list {
  padding: 20px;
}
</style>
