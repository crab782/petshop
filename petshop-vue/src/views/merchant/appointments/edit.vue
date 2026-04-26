<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElButton,
  ElCard,
  ElMessage,
  ElDatePicker,
  ElTimePicker,
  ElRadioGroup,
  ElRadioButton
} from 'element-plus'
import { getAppointmentDetail, updateAppointment, createAppointment } from '@/api/merchant/pms/appointment'
import dayjs from 'dayjs'

interface Appointment {
  id?: number
  userId?: number
  userName?: string
  userPhone?: string
  petId?: number
  petName?: string
  serviceItemId?: number
  serviceItemName?: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime?: string
  duration?: number
  status?: string
  source?: string
  totalPrice?: number
  remark?: string
}

const router = useRouter()
const route = useRoute()
const appointmentId = route.params.id as string
const isEdit = !!appointmentId

const formRef = ref()
const loading = ref(false)
const submitting = ref(false)

const formData = ref<Appointment>({
  userId: undefined,
  userName: '',
  userPhone: '',
  petId: undefined,
  petName: '',
  serviceItemId: undefined,
  serviceItemName: '',
  technicianId: undefined,
  technicianName: '',
  veterinarianId: undefined,
  veterinarianName: '',
  appointmentTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  duration: 60,
  status: 'pending',
  source: 'offline',
  totalPrice: 0,
  remark: ''
})

const serviceOptions = ref([
  { value: 1, label: '宠物洗澡' },
  { value: 2, label: '宠物美容' },
  { value: 3, label: '宠物医疗' },
  { value: 4, label: '宠物寄养' }
])

const technicianOptions = ref([
  { value: 1, label: '张技师', skills: ['洗澡', '美容'] },
  { value: 2, label: '李技师', skills: ['洗澡', '医疗'] },
  { value: 3, label: '王兽医', skills: ['医疗', '手术'] }
])

const sourceOptions = [
  { value: 'online', label: '线上预约' },
  { value: 'offline', label: '到店预约' },
  { value: 'phone', label: '电话预约' }
]

const statusOptions = [
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' }
]

const rules = {
  userName: [{ required: true, message: '请输入用户名称', trigger: 'blur' }],
  userPhone: [{ required: true, message: '请输入用户电话', trigger: 'blur' }],
  petName: [{ required: true, message: '请输入宠物名称', trigger: 'blur' }],
  serviceItemId: [{ required: true, message: '请选择服务项目', trigger: 'change' }],
  appointmentTime: [{ required: true, message: '请选择预约时间', trigger: 'change' }],
  duration: [{ required: true, message: '请输入服务时长', trigger: 'blur' }]
}

const fetchAppointment = async () => {
  if (!isEdit) return
  
  loading.value = true
  try {
    const res = await getAppointmentDetail(parseInt(appointmentId))
    formData.value = {
      ...formData.value,
      ...res
    }
  } catch (error) {
    console.error('获取预约详情失败:', error)
    ElMessage.error('获取预约详情失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    
    if (isEdit) {
      await updateAppointment(parseInt(appointmentId), formData.value)
      ElMessage.success('预约更新成功')
    } else {
      await createAppointment(formData.value)
      ElMessage.success('预约创建成功')
    }
    
    router.push('/merchant/appointments')
  } catch (error: any) {
    if (error !== false) {
      console.error('提交失败:', error)
      ElMessage.error(isEdit ? '更新失败' : '创建失败')
    }
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/appointments')
}

const handleServiceChange = (serviceId: number) => {
  const service = serviceOptions.value.find(opt => opt.value === serviceId)
  if (service) {
    formData.value.serviceItemName = service.label
  }
}

const handleTechnicianChange = (technicianId: number) => {
  const technician = technicianOptions.value.find(opt => opt.value === technicianId)
  if (technician) {
    formData.value.technicianName = technician.label
  }
}

onMounted(() => {
  fetchAppointment()
})
</script>

<template>
  <div class="appointment-edit">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">{{ isEdit ? '编辑预约' : '创建预约' }}</span>
          <el-button @click="handleCancel">返回列表</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        v-loading="loading"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户名称" prop="userName">
              <el-input v-model="formData.userName" placeholder="请输入用户名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户电话" prop="userPhone">
              <el-input v-model="formData.userPhone" placeholder="请输入用户电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物名称" prop="petName">
              <el-input v-model="formData.petName" placeholder="请输入宠物名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预约来源" prop="source">
              <el-radio-group v-model="formData.source">
                <el-radio-button
                  v-for="option in sourceOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务项目" prop="serviceItemId">
              <el-select
                v-model="formData.serviceItemId"
                placeholder="请选择服务项目"
                style="width: 100%"
                @change="handleServiceChange"
              >
                <el-option
                  v-for="option in serviceOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务时长 (分钟)" prop="duration">
              <el-input-number
                v-model="formData.duration"
                :min="15"
                :step="15"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预约时间" prop="appointmentTime">
              <el-date-picker
                v-model="formData.appointmentTime"
                type="datetime"
                placeholder="选择预约时间"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预约状态" prop="status">
              <el-select
                v-model="formData.status"
                placeholder="请选择状态"
                style="width: 100%"
              >
                <el-option
                  v-for="option in statusOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分配技师" prop="technicianId">
              <el-select
                v-model="formData.technicianId"
                placeholder="请选择技师"
                style="width: 100%"
                clearable
                @change="handleTechnicianChange"
              >
                <el-option
                  v-for="option in technicianOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
                >
                  <span>{{ option.label }}</span>
                  <span style="float: right; color: #8492a6; font-size: 12px">
                    {{ option.skills.join(', ') }}
                  </span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务总价" prop="totalPrice">
              <el-input-number
                v-model="formData.totalPrice"
                :min="0"
                :precision="2"
                :step="10"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入备注信息"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? '保存' : '创建' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.appointment-edit {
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

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
