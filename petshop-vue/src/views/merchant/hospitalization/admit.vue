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
  ElInputNumber,
  ElTag,
  ElAlert,
  ElDescriptions,
  ElDescriptionsItem
} from 'element-plus'
import { ArrowLeft, Check } from '@element-plus/icons-vue'
import {
  createMerchantHospitalization,
  getMerchantMedicalRecords,
  type HospitalizationCreate,
  type MedicalRecord
} from '@/api/medical'
import dayjs from 'dayjs'

const router = useRouter()

const formRef = ref()
const loading = ref(false)
const medicalRecords = ref<MedicalRecord[]>([])
const availableRooms = ref([
  { id: 1, number: 'A-101', type: '普通病房', status: 'available' },
  { id: 2, number: 'A-102', type: '普通病房', status: 'occupied' },
  { id: 3, number: 'A-103', type: '普通病房', status: 'available' },
  { id: 4, number: 'B-201', type: '重症监护', status: 'available' },
  { id: 5, number: 'B-202', type: '重症监护', status: 'available' },
  { id: 6, number: 'C-301', type: '隔离病房', status: 'available' }
])

const formData = ref<HospitalizationCreate>({
  recordId: 0,
  roomNumber: '',
  admissionDate: dayjs().format('YYYY-MM-DD'),
  diagnosis: '',
  treatmentPlan: '',
  doctorName: '',
  dailyFee: 0,
  notes: ''
})

const rules = {
  recordId: [{ required: true, message: '请选择病历', trigger: 'change' }],
  roomNumber: [{ required: true, message: '请选择床位', trigger: 'change' }],
  admissionDate: [{ required: true, message: '请选择入院日期', trigger: 'change' }],
  diagnosis: [{ required: true, message: '请输入诊断', trigger: 'blur' }],
  treatmentPlan: [{ required: true, message: '请输入治疗方案', trigger: 'blur' }],
  doctorName: [{ required: true, message: '请输入医生姓名', trigger: 'blur' }],
  dailyFee: [{ required: true, message: '请输入每日费用', trigger: 'blur' }]
}

const selectedRecord = computed(() => {
  return medicalRecords.value.find(r => r.id === formData.value.recordId)
})

const availableRoomsOnly = computed(() => {
  return availableRooms.value.filter(room => room.status === 'available')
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

const handleRoomSelect = (roomNumber: string) => {
  formData.value.roomNumber = roomNumber
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    loading.value = true

    await createMerchantHospitalization(formData.value)
    ElMessage.success('办理住院成功')
    router.push('/merchant/hospitalization')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('办理住院失败:', error)
      ElMessage.error('办理住院失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/hospitalization')
}

const getRoomType = (type: string) => {
  const map: Record<string, 'primary' | 'success' | 'warning' | 'danger'> = {
    '普通病房': 'success',
    '重症监护': 'danger',
    '隔离病房': 'warning'
  }
  return map[type] || 'primary'
}

onMounted(() => {
  fetchMedicalRecords()
})
</script>

<template>
  <div class="admit-pet">
    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button :icon="ArrowLeft" link @click="handleCancel">
              返回
            </el-button>
            <span class="card-title">办理住院</span>
          </div>
        </div>
      </template>

      <el-alert
        title="请选择需要住院的宠物病历，并填写相关信息"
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

        <el-form-item label="选择床位" prop="roomNumber">
          <div class="room-selector">
            <el-tag
              v-for="room in availableRooms"
              :key="room.id"
              :type="getRoomType(room.type)"
              :effect="formData.roomNumber === room.number ? 'dark' : 'plain'"
              size="large"
              :class="['room-tag', { 'room-disabled': room.status === 'occupied' }]"
              @click="handleRoomSelect(room.number)"
            >
              <div class="room-info">
                <div class="room-number">{{ room.number }}</div>
                <div class="room-type">{{ room.type }}</div>
                <div class="room-status">{{ room.status === 'available' ? '可用' : '占用' }}</div>
              </div>
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="入院日期" prop="admissionDate">
          <el-date-picker
            v-model="formData.admissionDate"
            type="date"
            placeholder="选择入院日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled-date="(date: Date) => date.getTime() > Date.now()"
          />
        </el-form-item>

        <el-form-item label="每日费用" prop="dailyFee">
          <el-input-number
            v-model="formData.dailyFee"
            :min="0"
            :precision="2"
            :step="50"
            style="width: 100%"
            placeholder="请输入每日费用"
          />
        </el-form-item>

        <el-form-item label="医生" prop="doctorName">
          <el-input
            v-model="formData.doctorName"
            placeholder="请输入医生姓名"
            clearable
          />
        </el-form-item>

        <el-form-item label="诊断" prop="diagnosis">
          <el-input
            v-model="formData.diagnosis"
            type="textarea"
            :rows="3"
            placeholder="请输入诊断信息"
          />
        </el-form-item>

        <el-form-item label="治疗方案" prop="treatmentPlan">
          <el-input
            v-model="formData.treatmentPlan"
            type="textarea"
            :rows="4"
            placeholder="请输入治疗方案"
          />
        </el-form-item>

        <el-form-item label="护理说明" prop="notes">
          <el-input
            v-model="formData.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入护理说明（选填）"
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button @click="handleCancel">
              取消
            </el-button>
            <el-button type="primary" :icon="Check" :loading="loading" @click="handleSubmit">
              确认办理住院
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.admit-pet {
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

.room-selector {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  width: 100%;
}

.room-tag {
  cursor: pointer;
  transition: all 0.3s;
  height: auto;
  padding: 12px;
}

.room-tag:hover:not(.room-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.room-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.room-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
}

.room-number {
  font-size: 16px;
  font-weight: 600;
}

.room-type {
  font-size: 12px;
  opacity: 0.8;
}

.room-status {
  font-size: 11px;
  margin-top: 4px;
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
</style>
