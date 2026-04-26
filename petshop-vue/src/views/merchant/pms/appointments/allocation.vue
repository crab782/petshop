<script setup lang="ts">
import { ref } from 'vue'

interface Appointment {
  id: number
  appointmentNo: string
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  technicianName?: string
}

const appointments = ref<Appointment[]>([
  {
    id: 1,
    appointmentNo: 'APT202401001',
    userName: '张三',
    petName: '小白',
    serviceName: '宠物洗澡',
    appointmentTime: '2024-01-15 10:00'
  },
  {
    id: 2,
    appointmentNo: 'APT202401002',
    userName: '李四',
    petName: '小黑',
    serviceName: '宠物美容',
    appointmentTime: '2024-01-15 14:00'
  }
])

const technicians = ref([
  { id: 1, name: '技师 A', status: 'available' },
  { id: 2, name: '技师 B', status: 'busy' },
  { id: 3, name: '技师 C', status: 'available' }
])

const handleAllocate = (appointment: Appointment, technicianId: number) => {
  console.log('分配预约:', appointment, '给技师:', technicianId)
}
</script>

<template>
  <div class="pms-appointments-allocation">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">预约分配</span>
        </div>
      </template>

      <div class="allocation-container">
        <div class="appointments-panel">
          <h3>待分配预约</h3>
          <el-table :data="appointments" border stripe>
            <el-table-column prop="appointmentNo" label="预约编号" width="150" />
            <el-table-column label="用户信息" width="150">
              <template #default="{ row }">
                {{ row.userName }} ({{ row.petName }})
              </template>
            </el-table-column>
            <el-table-column prop="serviceName" label="服务项目" width="150" />
            <el-table-column prop="appointmentTime" label="预约时间" width="160" />
            <el-table-column prop="technicianName" label="已分配技师" width="120">
              <template #default="{ row }">
                {{ row.technicianName || '未分配' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-select
                  v-model="row.technicianName"
                  placeholder="选择技师"
                  size="small"
                  style="width: 150px"
                >
                  <el-option
                    v-for="tech in technicians"
                    :key="tech.id"
                    :label="tech.name"
                    :value="tech.name"
                    :disabled="tech.status === 'busy'"
                  />
                </el-select>
                <el-button
                  type="primary"
                  size="small"
                  @click="handleAllocate(row, 1)"
                >
                  分配
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="technicians-panel mt-4">
          <h3>技师状态</h3>
          <el-table :data="technicians" border stripe>
            <el-table-column prop="name" label="技师姓名" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'available' ? 'success' : 'warning'">
                  {{ row.status === 'available' ? '空闲' : '忙碌' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.pms-appointments-allocation {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.allocation-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.appointments-panel h3,
.technicians-panel h3 {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}
</style>
