<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElCard,
  ElEmpty,
  ElMessage,
  ElDialog,
  ElForm,
  ElFormItem,
  ElSelect,
  ElOption,
  ElDescriptions,
  ElDescriptionsItem
} from 'element-plus'
import {
  getAppointmentList,
  allocateTechnician,
  getAppointmentQueue
} from '@/api/merchant/pms/appointment'
import dayjs from 'dayjs'

interface Appointment {
  id: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  remark?: string
}

interface Technician {
  id: number
  name: string
  role: 'technician' | 'veterinarian'
  skills: string[]
  status: 'busy' | 'idle'
  currentService?: string
}

const appointments = ref<Appointment[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)

const technicians = ref<Technician[]>([
  { id: 1, name: '张技师', role: 'technician', skills: ['洗澡', '美容'], status: 'idle' },
  { id: 2, name: '李技师', role: 'technician', skills: ['洗澡', '护理'], status: 'busy', currentService: '洗澡 - 泰迪' },
  { id: 3, name: '王兽医', role: 'veterinarian', skills: ['诊疗', '疫苗', '手术'], status: 'idle' },
  { id: 4, name: '赵兽医', role: 'veterinarian', skills: ['诊疗', '骨科'], status: 'busy', currentService: '诊疗 - 波斯猫' }
])

const allocationForm = ref({
  technicianId: undefined as number | undefined,
  veterinarianId: undefined as number | undefined
})

const allocationHistory = ref([
  { appointmentId: 1, technicianName: '张技师', time: '2024-01-15 10:30:00' },
  { appointmentId: 2, technicianName: '王兽医', time: '2024-01-15 11:00:00' }
])

const pendingAppointments = computed(() => {
  return appointments.value.filter(item =>
    ['pending', 'confirmed'].includes(item.status) && !item.technicianId && !item.veterinarianId
  )
})

const technicianOptions = computed(() => {
  return technicians.value
    .filter(t => t.role === 'technician')
    .map(t => ({
      value: t.id,
      label: t.name,
      disabled: t.status === 'busy',
      skills: t.skills
    }))
})

const veterinarianOptions = computed(() => {
  return technicians.value
    .filter(t => t.role === 'veterinarian')
    .map(t => ({
      value: t.id,
      label: t.name,
      disabled: t.status === 'busy',
      skills: t.skills
    }))
})

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getAppointmentList({ page: 1, pageSize: 100 })
    appointments.value = res || []
  } catch (error) {
    console.error('获取预约列表失败:', error)
    ElMessage.error('获取预约列表失败')
    appointments.value = []
  } finally {
    loading.value = false
  }
}

const handleAllocate = (row: Appointment) => {
  currentAppointment.value = row
  allocationForm.value = {
    technicianId: row.technicianId,
    veterinarianId: row.veterinarianId
  }
  dialogVisible.value = true
}

const handleSubmitAllocation = async () => {
  if (!currentAppointment.value) return
  
  try {
    const data: any = {}
    if (allocationForm.value.technicianId) {
      data.technicianId = allocationForm.value.technicianId
      const tech = technicians.value.find(t => t.id === allocationForm.value.technicianId)
      data.technicianName = tech?.name
    }
    if (allocationForm.value.veterinarianId) {
      data.veterinarianId = allocationForm.value.veterinarianId
      const vet = technicians.value.find(t => t.id === allocationForm.value.veterinarianId)
      data.veterinarianName = vet?.name
    }

    await allocateTechnician(currentAppointment.value.id, data)
    
    allocationHistory.value.unshift({
      appointmentId: currentAppointment.value.id,
      technicianName: allocationForm.value.technicianId
        ? technicians.value.find(t => t.id === allocationForm.value.technicianId)?.name || ''
        : technicians.value.find(t => t.id === allocationForm.value.veterinarianId)?.name || '',
      time: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    
    ElMessage.success('分配成功')
    dialogVisible.value = false
    fetchAppointments()
  } catch (error) {
    console.error('分配失败:', error)
    ElMessage.error('分配失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  currentAppointment.value = null
  allocationForm.value = {
    technicianId: undefined,
    veterinarianId: undefined
  }
}

const getStatusType = (status: string): 'primary' | 'warning' | 'success' | 'info' => {
  const map: Record<string, 'primary' | 'warning' | 'success' | 'info'> = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getTechnicianStatusType = (status: string): 'success' | 'warning' => {
  return status === 'idle' ? 'success' : 'warning'
}

const getTechnicianStatusText = (status: string) => {
  return status === 'idle' ? '空闲' : '忙碌'
}

onMounted(() => {
  fetchAppointments()
})
</script>

<template>
  <div class="appointment-allocation">
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">待分配预约</span>
              <el-button type="primary" @click="fetchAppointments">刷新</el-button>
            </div>
          </template>

          <el-table :data="pendingAppointments" v-loading="loading" style="width: 100%">
            <el-table-column prop="id" label="预约编号" width="100" />
            <el-table-column prop="userName" label="用户名称" width="120" />
            <el-table-column prop="petName" label="宠物名称" width="100" />
            <el-table-column prop="serviceItemName" label="服务项目" min-width="150" />
            <el-table-column label="预约时间" width="160">
              <template #default="{ row }">
                {{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleAllocate(row)"
                >
                  分配
                </el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无待分配的预约" />
            </template>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span class="card-title">技师/兽医状态</span>
          </template>

          <div class="technician-list">
            <div
              v-for="tech in technicians"
              :key="tech.id"
              class="technician-item"
            >
              <div class="technician-header">
                <span class="technician-name">{{ tech.name }}</span>
                <el-tag :type="getTechnicianStatusType(tech.status)" size="small">
                  {{ getTechnicianStatusText(tech.status) }}
                </el-tag>
              </div>
              <div class="technician-role">
                {{ tech.role === 'technician' ? '美容师' : '兽医' }}
              </div>
              <div class="technician-skills">
                <el-tag
                  v-for="skill in tech.skills"
                  :key="skill"
                  size="small"
                  type="info"
                  style="margin-right: 4px"
                >
                  {{ skill }}
                </el-tag>
              </div>
              <div v-if="tech.currentService" class="technician-current">
                <el-tag type="warning" size="small">
                  当前服务：{{ tech.currentService }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" style="margin-top: 20px;">
          <template #header>
            <span class="card-title">分配历史</span>
          </template>

          <el-table :data="allocationHistory" style="width: 100%">
            <el-table-column prop="appointmentId" label="预约 ID" width="80" />
            <el-table-column prop="technicianName" label="技师" width="100" />
            <el-table-column prop="time" label="分配时间" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="dialogVisible"
      title="分配技师/兽医"
      width="600px"
      @close="closeDialog"
    >
      <el-form v-if="currentAppointment" label-width="120px">
        <el-descriptions title="预约信息" :column="2" border>
          <el-descriptions-item label="预约编号">{{ currentAppointment.id }}</el-descriptions-item>
          <el-descriptions-item label="用户">{{ currentAppointment.userName }}</el-descriptions-item>
          <el-descriptions-item label="宠物">{{ currentAppointment.petName }}</el-descriptions-item>
          <el-descriptions-item label="服务">{{ currentAppointment.serviceItemName }}</el-descriptions-item>
          <el-descriptions-item label="时间" :span="2">
            {{ dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm') }}
          </el-descriptions-item>
        </el-descriptions>

        <el-form-item label="分配美容师">
          <el-select
            v-model="allocationForm.technicianId"
            placeholder="请选择美容师"
            style="width: 100%"
            clearable
          >
            <el-option
              v-for="option in technicianOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
              :disabled="option.disabled"
            >
              <span>{{ option.label }}</span>
              <span style="float: right; color: #8492a6; font-size: 12px">
                {{ option.skills.join(', ') }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="分配兽医">
          <el-select
            v-model="allocationForm.veterinarianId"
            placeholder="请选择兽医"
            style="width: 100%"
            clearable
          >
            <el-option
              v-for="option in veterinarianOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
              :disabled="option.disabled"
            >
              <span>{{ option.label }}</span>
              <span style="float: right; color: #8492a6; font-size: 12px">
                {{ option.skills.join(', ') }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-alert
          type="info"
          :closable="false"
          show-icon
        >
          提示：根据服务类型选择合适的技师或兽医，忙碌状态的技师无法分配
        </el-alert>
      </el-form>

      <template #footer>
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="handleSubmitAllocation">确认分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.appointment-allocation {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.technician-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.technician-item {
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background-color: #f5f7fa;
}

.technician-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.technician-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.technician-role {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.technician-skills {
  margin-bottom: 8px;
}

.technician-current {
  margin-top: 8px;
}
</style>
