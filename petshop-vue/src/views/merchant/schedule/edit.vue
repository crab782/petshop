<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElCard,
  ElForm,
  ElFormItem,
  ElSelect,
  ElOption,
  ElDatePicker,
  ElSwitch,
  ElButton,
  ElTable,
  ElTableColumn,
  ElInputNumber,
  ElTimePicker,
  ElDialog,
  ElMessage,
  ElMessageBox,
  ElTag,
  ElEmpty,
  ElDivider
} from 'element-plus'
import { Plus, Delete, Refresh } from '@element-plus/icons-vue'
import { scheduleApi, type Schedule, type TimeSlot, type CreateTimeSlotData } from '@/api/schedule'
import { getMerchantServices, type MerchantService } from '@/api/merchant'
import type { FormInstance, FormRules } from 'element-plus'

const route = useRoute()
const router = useRouter()

const scheduleId = computed(() => {
  const id = route.params.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!scheduleId.value)
const pageTitle = computed(() => isEdit.value ? '编辑排班' : '创建排班')

const formRef = ref<FormInstance>()
const loading = ref(false)
const submitting = ref(false)
const services = ref<MerchantService[]>([])

const formData = ref({
  serviceId: null as number | null,
  scheduleDate: '',
  status: 'active' as 'active' | 'inactive'
})

const timeSlots = ref<TimeSlot[]>([])
const generateDialogVisible = ref(false)
const generateForm = ref({
  startTime: '',
  endTime: '',
  durationMinutes: 60,
  slotsPerHour: 1
})

const addSlotDialogVisible = ref(false)
const addSlotForm = ref({
  startTime: '',
  endTime: '',
  totalSlots: 1
})

const rules: FormRules = {
  serviceId: [{ required: true, message: '请选择服务', trigger: 'change' }],
  scheduleDate: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const fetchServices = async () => {
  try {
    const res = await getMerchantServices()
    // request.ts拦截器已解包，res直接是数据数组
    services.value = res || []
  } catch (error) {
    console.error('获取服务列表失败:', error)
    services.value = []
  }
}

const fetchSchedule = async () => {
  if (!scheduleId.value) return

  loading.value = true
  try {
    const res = await scheduleApi.getSchedule(scheduleId.value)
    formData.value = {
      serviceId: res.serviceId,
      scheduleDate: res.scheduleDate,
      status: res.status
    }
    timeSlots.value = res.timeSlots || []
  } catch (error) {
    console.error('获取排班详情失败:', error)
    ElMessage.error('获取排班详情失败')
    router.push('/merchant/schedule')
  } finally {
    loading.value = false
  }
}

const handleDateFromQuery = () => {
  const date = route.query.date as string
  if (date && !isEdit.value) {
    formData.value.scheduleDate = date
  }
}

const handleGenerateTimeSlots = async () => {
  if (!generateForm.value.startTime || !generateForm.value.endTime) {
    ElMessage.warning('请选择开始时间和结束时间')
    return
  }

  if (!scheduleId.value) {
    ElMessage.warning('请先保存排班基本信息')
    return
  }

  try {
    submitting.value = true
    const res = await scheduleApi.generateTimeSlots(scheduleId.value, {
      startTime: generateForm.value.startTime,
      endTime: generateForm.value.endTime,
      durationMinutes: generateForm.value.durationMinutes,
      slotsPerHour: generateForm.value.slotsPerHour
    })
    // request.ts拦截器已解包，res直接是数据数组
    timeSlots.value = res || []
    ElMessage.success('时间段生成成功')
    generateDialogVisible.value = false
    resetGenerateForm()
  } catch (error) {
    console.error('生成时间段失败:', error)
    ElMessage.error('生成时间段失败')
  } finally {
    submitting.value = false
  }
}

const handleAddTimeSlot = async () => {
  if (!addSlotForm.value.startTime || !addSlotForm.value.endTime) {
    ElMessage.warning('请选择开始时间和结束时间')
    return
  }

  if (!scheduleId.value) {
    ElMessage.warning('请先保存排班基本信息')
    return
  }

  try {
    submitting.value = true
    const newSlot: CreateTimeSlotData = {
      startTime: addSlotForm.value.startTime,
      endTime: addSlotForm.value.endTime,
      totalSlots: addSlotForm.value.totalSlots
    }
    const res = await scheduleApi.createTimeSlots(scheduleId.value, [newSlot])
    timeSlots.value.push(...(res || []))
    ElMessage.success('添加时间段成功')
    addSlotDialogVisible.value = false
    resetAddSlotForm()
  } catch (error) {
    console.error('添加时间段失败:', error)
    ElMessage.error('添加时间段失败')
  } finally {
    submitting.value = false
  }
}

const handleUpdateTimeSlot = async (slot: TimeSlot, totalSlots: number) => {
  try {
    await scheduleApi.updateTimeSlot(slot.id, totalSlots)
    slot.totalSlots = totalSlots
    slot.availableSlots = totalSlots - slot.bookedSlots
    ElMessage.success('更新成功')
  } catch (error) {
    console.error('更新时间段失败:', error)
    ElMessage.error('更新失败')
  }
}

const handleDeleteTimeSlot = async (slot: TimeSlot) => {
  try {
    await ElMessageBox.confirm('确定要删除该时间段吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await scheduleApi.deleteTimeSlot(slot.id)
    timeSlots.value = timeSlots.value.filter(s => s.id !== slot.id)
    ElMessage.success('删除成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除时间段失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const resetGenerateForm = () => {
  generateForm.value = {
    startTime: '',
    endTime: '',
    durationMinutes: 60,
    slotsPerHour: 1
  }
}

const resetAddSlotForm = () => {
  addSlotForm.value = {
    startTime: '',
    endTime: '',
    totalSlots: 1
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return
  } catch {
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && scheduleId.value) {
      await scheduleApi.updateSchedule(scheduleId.value, {
        serviceId: formData.value.serviceId!,
        scheduleDate: formData.value.scheduleDate,
        status: formData.value.status
      })
      ElMessage.success('更新成功')
    } else {
      const res = await scheduleApi.createSchedule({
        serviceId: formData.value.serviceId!,
        scheduleDate: formData.value.scheduleDate,
        status: formData.value.status
      })
      ElMessage.success('创建成功')
      if (res.id) {
        router.replace(`/merchant/schedule/edit/${res.id}`)
      } else {
        router.push('/merchant/schedule')
      }
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/schedule')
}

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0]
}

onMounted(() => {
  fetchServices()
  if (isEdit.value) {
    fetchSchedule()
  } else {
    handleDateFromQuery()
  }
})

watch(() => route.query.date, () => {
  if (!isEdit.value) {
    handleDateFromQuery()
  }
})
</script>

<template>
  <div class="schedule-edit">
    <div class="page-header">
      <h2 class="page-title">{{ pageTitle }}</h2>
    </div>

    <el-card class="form-card" v-loading="loading">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        class="schedule-form"
      >
        <el-form-item label="服务" prop="serviceId">
          <el-select
            v-model="formData.serviceId"
            placeholder="请选择服务"
            style="width: 100%"
            :disabled="loading"
          >
            <el-option
              v-for="service in services"
              :key="service.id"
              :label="service.name"
              :value="service.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="日期" prop="scheduleDate">
          <el-date-picker
            v-model="formData.scheduleDate"
            type="date"
            placeholder="请选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-switch
            v-model="formData.status"
            active-value="active"
            inactive-value="inactive"
            active-text="启用"
            inactive-text="禁用"
            :disabled="loading"
          />
        </el-form-item>

        <el-form-item>
          <el-button @click="handleCancel" :disabled="submitting">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-if="isEdit" class="time-slots-card">
      <template #header>
        <div class="card-header">
          <span>时间段管理</span>
          <div class="header-actions">
            <el-button type="primary" size="small" @click="generateDialogVisible = true">
              <el-icon><Refresh /></el-icon>
              自动生成
            </el-button>
            <el-button type="success" size="small" @click="addSlotDialogVisible = true">
              <el-icon><Plus /></el-icon>
              添加时间段
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="timeSlots" border style="width: 100%">
        <el-table-column prop="startTime" label="开始时间" width="120" />
        <el-table-column prop="endTime" label="结束时间" width="120" />
        <el-table-column prop="totalSlots" label="总名额" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.totalSlots"
              :min="1"
              :max="100"
              size="small"
              @change="(val: number) => handleUpdateTimeSlot(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="availableSlots" label="可预约名额" width="120">
          <template #default="{ row }">
            <el-tag :type="row.availableSlots > 0 ? 'success' : 'danger'" size="small">
              {{ row.availableSlots }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bookedSlots" label="已预约" width="100" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDeleteTimeSlot(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无时间段，请添加或自动生成" />
        </template>
      </el-table>
    </el-card>

    <el-dialog v-model="generateDialogVisible" title="自动生成时间段" width="500px" destroy-on-close>
      <el-form :model="generateForm" label-width="120px">
        <el-form-item label="开始时间">
          <el-time-picker
            v-model="generateForm.startTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="请选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker
            v-model="generateForm.endTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="请选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="时间段时长">
          <el-input-number
            v-model="generateForm.durationMinutes"
            :min="15"
            :max="240"
            :step="15"
            style="width: 100%"
          />
          <span class="input-suffix">分钟</span>
        </el-form-item>
        <el-form-item label="每小时名额">
          <el-input-number
            v-model="generateForm.slotsPerHour"
            :min="1"
            :max="10"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="generateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleGenerateTimeSlots" :loading="submitting">
          生成
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="addSlotDialogVisible" title="添加时间段" width="500px" destroy-on-close>
      <el-form :model="addSlotForm" label-width="100px">
        <el-form-item label="开始时间">
          <el-time-picker
            v-model="addSlotForm.startTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="请选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker
            v-model="addSlotForm.endTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="请选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="名额数量">
          <el-input-number
            v-model="addSlotForm.totalSlots"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addSlotDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAddTimeSlot" :loading="submitting">
          添加
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.schedule-edit {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.form-card {
  margin-bottom: 20px;
}

.schedule-form {
  max-width: 500px;
}

.time-slots-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.input-suffix {
  margin-left: 8px;
  color: #909399;
}
</style>
