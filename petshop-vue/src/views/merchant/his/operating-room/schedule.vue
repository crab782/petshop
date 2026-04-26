<script setup lang="ts">
const schedule = ref([
  {
    id: 1,
    petName: '小白',
    surgeryName: '绝育手术',
    startTime: '2024-01-15 10:00',
    endTime: '2024-01-15 12:00',
    doctorName: '李医生'
  }
])

const handleSubmit = () => {
  console.log('提交排班')
}
</script>

<template>
  <div class="operating-room-schedule">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">手术排班</h2>
    
    <el-card class="mb-6">
      <el-form label-width="120px">
        <el-form-item label="手术室">
          <el-select placeholder="请选择手术室">
            <el-option label="手术室 A" value="1" />
            <el-option label="手术室 B" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker type="date" placeholder="选择日期" />
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card>
      <template #header>
        <div class="flex justify-between">
          <h3 class="text-lg font-semibold">排班列表</h3>
          <el-button type="primary" size="small" @click="handleSubmit">添加排班</el-button>
        </div>
      </template>
      
      <el-table :data="schedule" style="width: 100%">
        <el-table-column prop="petName" label="宠物名称" />
        <el-table-column prop="surgeryName" label="手术名称" />
        <el-table-column prop="startTime" label="开始时间" />
        <el-table-column prop="endTime" label="结束时间" />
        <el-table-column prop="doctorName" label="医生" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button size="small" type="danger" @click="console.log('删除', row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.operating-room-schedule {
  padding: 20px;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.text-lg {
  font-size: 1.125rem;
}

.font-semibold {
  font-weight: 600;
}
</style>
