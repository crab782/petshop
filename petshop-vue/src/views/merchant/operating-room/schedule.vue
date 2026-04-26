<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElCard,
  ElButton,
  ElDatePicker,
  ElTimePicker,
  ElInputNumber,
  ElTag,
  ElAlert,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElTable,
  ElTableColumn
} from 'element-plus'
import { ArrowLeft, Check, Warning } from '@element-plus/icons-vue'
import {
  createMerchantOperatingRoomSchedule,
  getMerchantMedicalRecords,
  getMerchantOperatingRoomSchedules,
  type OperatingRoomScheduleCreate,
  type MedicalRecord,
  type OperatingRoomSchedule
} from '@/api/medical'
import dayjs from 'dayjs'

const router = useRouter()

const formRef = ref()
const loading = ref(false)
const checkingAvailability = ref(false)
const conflictDialogVisible = ref(false)
const conflicts = ref<OperatingRoomSchedule[]>([])

const medicalRecords = ref<MedicalRecord[]>([])
const existingSchedules = ref<OperatingRoomSchedule[]>([])

const operatingRooms = [
  { id: 1, name: '手术室 1', type: '普通手术室', equipment: ['基础手术台', '麻醉机', '监护仪'] },
  { id: 2, name: '手术室 2', type: '普通手术室', equipment: ['基础手术台', '麻醉机', '监护仪'] },
  { id: 3, name: '手术室 3', type: '无菌手术室', equipment: ['层流净化系统', '基础手术台', '麻醉机', '监护仪', 'C 型臂'] }
]

const surgeons = [
  { id: 1, name: '张医生', title: '主治医师', specialty: '骨科' },
  { id: 2, name: '李医生', title: '副主任医师', specialty: '软组织' },
  { id: 3, name: '王医生', title: '主任医师', specialty: '神经外科' },
  { id: 4, name: '赵医生', title: '主治医师', specialty: '眼科' }
]

const formData = ref<OperatingRoomScheduleCreate>({
  recordId: 0,
  roomName: '',
  surgeryName: '',
  surgeryDate: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  startTime: dayjs().format('HH:mm:ss'),
  endTime: '',
  surgeonName: '',
  assistantNames: [],
  notes: ''
})

const rules = {
  recordId: [{ required: true, message: '请选择病历', trigger: 'change' }],
  roomName: [{ required: true, message: '请选择手术室', trigger: 'change' }],
  surgeryName: [{ required: true, message: '请输入手术名称', trigger: 'blur' }],
  surgeryDate: [{ required: true, message: '请选择手术日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  surgeonName: [{ required: true, message: '请选择主刀医生', trigger: 'change' }]
}

const selectedRecord = computed(() => {
  return medicalRecords.value.find(r => r.id === formData.value.recordId)
})

const selectedRoom = computed(() => {
  return operatingRooms.find(r => r.name === formData.value.roomName)
})

const selectedSurgeon = computed(() => {
  return surgeons.find(s => s.name === formData.value.surgeonName)
})

const fetchMedicalRecords = async () => {
  try {
    const res = await getMerchantMedicalRecords({ status: 'completed' })
    // request.ts拦截器已解包，res直接是数据数组
    medicalRecords.value = res || []
  } catch (error) {
    console.error('获取病历列表失败:', error)
    ElMessage.error('获取病历列表失败，请稍后重试')
  }
}

const fetchExistingSchedules = async () => {
  try {
    const res = await getMerchantOperatingRoomSchedules()
    // request.ts拦截器已解包，res直接是数据数组
    existingSchedules.value = res || []
  } catch (error) {
    console.error('获取现有排期失败:', error)
  }
}

const checkAvailability = async () => {
  if (!formData.value.roomName || !formData.value.surgeryDate || !formData.value.startTime) {
    ElMessage.warning('请先选择手术室、手术日期和开始时间')
    return
  }

  try {
    checkingAvailability.value = true
    await fetchExistingSchedules()

    const selectedDate = dayjs(formData.value.surgeryDate).format('YYYY-MM-DD')
    const startTime = dayjs(`1970-01-01 ${formData.value.startTime}`).format('HH:mm:ss')
    const endTime = formData.value.endTime
      ? dayjs(`1970-01-01 ${formData.value.endTime}`).format('HH:mm:ss')
      : dayjs(`1970-01-01 ${startTime}`).add(2, 'hour').format('HH:mm:ss')

    conflicts.value = existingSchedules.value.filter(schedule => {
      const scheduleDate = dayjs(schedule.surgeryDate).format('YYYY-MM-DD')
      const scheduleStartTime = dayjs(schedule.surgeryDate).format('HH:mm:ss')
      const scheduleEndTime = schedule.endTime
        ? dayjs(schedule.endTime).format('HH:mm:ss')
        : dayjs(`1970-01-01 ${scheduleStartTime}`).add(2, 'hour').format('HH:mm:ss')

      return (
        schedule.roomName === formData.value.roomName &&
        scheduleDate === selectedDate &&
        schedule.status !== 'cancelled' &&
        !(endTime <= scheduleStartTime || startTime >= scheduleEndTime)
      )
    })

    if (conflicts.value.length > 0) {
      conflictDialogVisible.value = true
    } else {
      ElMessage.success('该时段可用，可以安排手术')
    }
  } catch (error) {
    console.error('检查可用性失败:', error)
    ElMessage.error('检查可用性失败，请稍后重试')
  } finally {
    checkingAvailability.value = false
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()

    await checkAvailability()

    if (conflicts.value.length > 0) {
      return
    }

    loading.value = true

    const surgeryDateTime = dayjs(formData.value.surgeryDate).format('YYYY-MM-DD')
    const [hours, minutes] = formData.value.startTime.split(':')
    const fullSurgeryDate = `${surgeryDateTime} ${hours}:${minutes}:00`

    let fullEndDate = ''
    if (formData.value.endTime) {
      const [endHours, endMinutes] = formData.value.endTime.split(':')
      fullEndDate = `${surgeryDateTime} ${endHours}:${endMinutes}:00`
    } else {
      fullEndDate = dayjs(`${surgeryDateTime} ${hours}:${minutes}:00`).add(2, 'hour').format('YYYY-MM-DD HH:mm:ss')
    }

    await createMerchantOperatingRoomSchedule({
      ...formData.value,
      surgeryDate: fullSurgeryDate,
      endTime: fullEndDate
    })

    ElMessage.success('手术安排成功')
    router.push('/merchant/operating-room')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('安排手术失败:', error)
      ElMessage.error('安排手术失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/operating-room')
}

const closeConflictDialog = () => {
  conflictDialogVisible.value = false
  conflicts.value = []
}

const forceSubmit = async () => {
  conflictDialogVisible.value = false
  loading.value = true

  const surgeryDateTime = dayjs(formData.value.surgeryDate).format('YYYY-MM-DD')
  const [hours, minutes] = formData.value.startTime.split(':')
  const fullSurgeryDate = `${surgeryDateTime} ${hours}:${minutes}:00`

  let fullEndDate = ''
  if (formData.value.endTime) {
    const [endHours, endMinutes] = formData.value.endTime.split(':')
    fullEndDate = `${surgeryDateTime} ${endHours}:${endMinutes}:00`
  } else {
    fullEndDate = dayjs(`${surgeryDateTime} ${hours}:${minutes}:00`).add(2, 'hour').format('YYYY-MM-DD HH:mm:ss')
  }

  await createMerchantOperatingRoomSchedule({
    ...formData.value,
    surgeryDate: fullSurgeryDate,
    endTime: fullEndDate
  })

  ElMessage.success('手术安排成功（已覆盖冲突）')
  router.push('/merchant/operating-room')
}

const handleAssistantChange = (values: string[]) => {
  formData.value.assistantNames = values
}

onMounted(() => {
  fetchMedicalRecords()
})
</script>

<template>
  <div class="schedule-surgery">
    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button :icon="ArrowLeft" link @click="handleCancel">
              返回
            </el-button>
            <span class="card-title">安排手术</span>
          </div>
        </div>
      </template>

      <el-alert
        title="请填写手术排期信息，系统会自动检查时间冲突"
        type="info"
        :closable="false"
        style="margin-bottom: 20px;"
      />

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="选择病历" prop="recordId">
          <el-select
            v-model="formData.recordId"
            placeholder="请选择病历"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="record in medicalRecords"
              :key="record.id"
              :label="`${record.petName} - ${record.diagnosis}`"
              :value="record.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="selectedRecord" label="病历详情">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="宠物名称">{{ selectedRecord.petName }}</el-descriptions-item>
            <el-descriptions-item label="科室">{{ selectedRecord.departmentName }}</el-descriptions-item>
            <el-descriptions-item label="诊断">{{ selectedRecord.diagnosis }}</el-descriptions-item>
            <el-descriptions-item label="医生">{{ selectedRecord.doctorName }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>

        <el-form-item label="手术名称" prop="surgeryName">
          <el-input
            v-model="formData.surgeryName"
            placeholder="请输入手术名称"
            clearable
          />
        </el-form-item>

        <el-form-item label="选择手术室" prop="roomName">
          <el-select
            v-model="formData.roomName"
            placeholder="请选择手术室"
            style="width: 100%"
          >
            <el-option
              v-for="room in operatingRooms"
              :key="room.id"
              :label="`${room.name} - ${room.type}`"
              :value="room.name"
            >
              <div class="room-option">
                <span>{{ room.name }}</span>
                <el-tag size="small" type="info">{{ room.type }}</el-tag>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item v-if="selectedRoom" label="手术室设备">
          <el-tag
            v-for="(equipment, index) in selectedRoom.equipment"
            :key="index"
            size="small"
            style="margin-right: 8px; margin-bottom: 8px;"
          >
            {{ equipment }}
          </el-tag>
        </el-form-item>

        <el-form-item label="手术日期" prop="surgeryDate">
          <el-date-picker
            v-model="formData.surgeryDate"
            type="datetime"
            placeholder="选择手术日期和时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
            :disabled-date="(date: Date) => date.getTime() < Date.now() - 86400000"
          />
        </el-form-item>

        <el-form-item label="手术时间" prop="startTime">
          <div class="time-range">
            <el-time-picker
              v-model="formData.startTime"
              placeholder="开始时间"
              value-format="HH:mm:ss"
              style="width: 180px"
            />
            <span class="time-separator">至</span>
            <el-time-picker
              v-model="formData.endTime"
              placeholder="结束时间（选填）"
              value-format="HH:mm:ss"
              style="width: 180px"
              :disabled="!formData.startTime"
            />
          </div>
        </el-form-item>

        <el-form-item label="主刀医生" prop="surgeonName">
          <el-select
            v-model="formData.surgeonName"
            placeholder="请选择主刀医生"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="surgeon in surgeons"
              :key="surgeon.id"
              :label="`${surgeon.name} - ${surgeon.title}`"
              :value="surgeon.name"
            >
              <div class="surgeon-option">
                <span>{{ surgeon.name }}</span>
                <el-tag size="small" type="info">{{ surgeon.title }}</el-tag>
                <el-tag size="small" type="success">{{ surgeon.specialty }}</el-tag>
              </div>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item v-if="selectedSurgeon" label="医生信息">
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="姓名">{{ selectedSurgeon.name }}</el-descriptions-item>
            <el-descriptions-item label="职称">{{ selectedSurgeon.title }}</el-descriptions-item>
            <el-descriptions-item label="擅长">{{ selectedSurgeon.specialty }}</el-descriptions-item>
          </el-descriptions>
        </el-form-item>

        <el-form-item label="助手医生">
          <el-select
            v-model="formData.assistantNames"
            multiple
            placeholder="请选择助手医生（选填）"
            style="width: 100%"
            @change="handleAssistantChange"
          >
            <el-option
              v-for="surgeon in surgeons.filter(s => s.name !== formData.surgeonName)"
              :key="surgeon.id"
              :label="surgeon.name"
              :value="surgeon.name"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="手术备注">
          <el-input
            v-model="formData.notes"
            type="textarea"
            :rows="4"
            placeholder="请输入手术备注信息（选填）"
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button @click="handleCancel">
              取消
            </el-button>
            <el-button
              type="primary"
              :icon="Check"
              :loading="loading || checkingAvailability"
              @click="checkAvailability"
            >
              检查可用性
            </el-button>
            <el-button
              type="success"
              :icon="Check"
              :loading="loading"
              @click="handleSubmit"
            >
              确认安排手术
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog
      v-model="conflictDialogVisible"
      title="时间冲突提示"
      width="700px"
      @close="closeConflictDialog"
    >
      <el-alert
        title="所选时间段与以下手术排期存在冲突"
        type="warning"
        :closable="false"
        style="margin-bottom: 16px;"
        :icon="Warning"
      />

      <el-table :data="conflicts" style="width: 100%">
        <el-table-column prop="id" label="排期编号" width="100" />
        <el-table-column prop="petName" label="宠物名称" width="100" />
        <el-table-column prop="surgeryName" label="手术名称" min-width="150" />
        <el-table-column prop="roomName" label="手术室" width="100" />
        <el-table-column label="手术时间" width="300">
          <template #default="{ row }">
            {{ dayjs(row.surgeryDate).format('YYYY-MM-DD HH:mm') }}
            {{ row.endTime ? `- ${dayjs(row.endTime).format('HH:mm')}` : '' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="closeConflictDialog">重新选择</el-button>
        <el-button type="danger" @click="forceSubmit">
          强制安排（覆盖冲突）
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.schedule-surgery {
  padding: 0;
}

.form-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.room-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.surgeon-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.time-separator {
  color: #909399;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  width: 100%;
  margin-top: 24px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-descriptions) {
  margin-top: 8px;
}
</style>
