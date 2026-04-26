<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Clock, Money, User, Phone, Location, Calendar, CreditCard } from '@element-plus/icons-vue'
import { getUserPets, getMerchantInfo, type Pet as PetType, type Service, type MerchantInfo } from '@/api/user'
import { getAvailableSlots, createAppointment, payAppointment, type TimeSlot } from '@/api/appointment'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const service = ref<Service | null>(null)
const merchant = ref<MerchantInfo | null>(null)
const pets = ref<PetType[]>([])
const formRef = ref<FormInstance>()

const selectedDate = ref<string>('')
const selectedTimeSlot = ref<TimeSlot | null>(null)
const selectedPetId = ref<number | null>(null)
const notes = ref('')

const timeSlots = ref<TimeSlot[]>([])
const loadingSlots = ref(false)

const showPayDialog = ref(false)
const selectedPayMethod = ref<'wechat' | 'alipay'>('wechat')
const paying = ref(false)
const appointmentId = ref<number | null>(null)

const formData = computed(() => ({
  petId: selectedPetId.value,
  date: selectedDate.value,
  timeSlotId: selectedTimeSlot.value?.id,
  notes: notes.value
}))

const formRules: FormRules = {
  petId: [
    { required: true, message: '请选择预约宠物', trigger: 'change' }
  ],
  date: [
    { required: true, message: '请选择预约日期', trigger: 'change' }
  ],
  timeSlotId: [
    { required: true, message: '请选择预约时间段', trigger: 'change' }
  ]
}

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

const fetchServiceInfo = async () => {
  const serviceData = route.query.service
  if (serviceData) {
    try {
      service.value = JSON.parse(serviceData as string)
      if (service.value?.merchantId) {
        await fetchMerchantInfo(service.value.merchantId)
      }
    } catch {
      ElMessage.error('服务信息解析失败')
      router.push('/user/services')
    }
  } else {
    ElMessage.error('缺少服务参数')
    router.push('/user/services')
  }
}

const fetchMerchantInfo = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    // request.ts拦截器已解包，res直接是数据对象
    merchant.value = res || null
  } catch {
    ElMessage.error('获取商家信息失败')
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    // request.ts拦截器已解包，res直接是数据数组
    pets.value = res || []
    if (pets.value.length > 0) {
      selectedPetId.value = pets.value[0].id
    }
  } catch {
    ElMessage.error('获取宠物列表失败')
  }
}

const fetchAvailableSlots = async (date: string) => {
  if (!service.value || !date) return

  loadingSlots.value = true
  try {
    const res = await getAvailableSlots(service.value.id, date)
    timeSlots.value = res?.slots || []
  } catch (error) {
    ElMessage.error('获取可用时间段失败')
    timeSlots.value = []
  } finally {
    loadingSlots.value = false
  }
}

watch(selectedDate, (newDate) => {
  if (newDate) {
    selectedTimeSlot.value = null
    fetchAvailableSlots(newDate)
  } else {
    timeSlots.value = []
    selectedTimeSlot.value = null
  }
})

const handleTimeSlotSelect = (slot: TimeSlot) => {
  if (!slot.isAvailable || slot.availableSlots <= 0) {
    ElMessage.warning('该时间段已约满，请选择其他时间段')
    return
  }
  selectedTimeSlot.value = slot
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (!selectedPetId.value) {
      ElMessage.warning('请选择预约宠物')
      return
    }
    if (!selectedDate.value) {
      ElMessage.warning('请选择预约日期')
      return
    }
    if (!selectedTimeSlot.value) {
      ElMessage.warning('请选择预约时间段')
      return
    }

    submitting.value = true
    try {
      const res = await createAppointment({
        serviceId: service.value!.id,
        timeSlotId: selectedTimeSlot.value.id,
        petId: selectedPetId.value,
        notes: notes.value
      })

      appointmentId.value = res.appointmentId
      ElMessage.success('预约创建成功')
      showPayDialog.value = true
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || '预约失败，请稍后重试'
      ElMessage.error(message)
    } finally {
      submitting.value = false
    }
  })
}

const handlePay = async () => {
  if (!appointmentId.value) return

  paying.value = true
  try {
    await payAppointment(appointmentId.value, selectedPayMethod.value)
    ElMessage.success('支付成功')
    showPayDialog.value = false
    router.push('/user/appointments')
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || '支付失败，请稍后重试'
    ElMessage.error(message)
  } finally {
    paying.value = false
  }
}

const handleCancelPay = () => {
  ElMessageBox.confirm(
    '取消支付后可在"我的预约"中继续支付，确定要取消吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '继续支付',
      type: 'warning'
    }
  ).then(() => {
    showPayDialog.value = false
    router.push('/user/appointments')
  }).catch(() => {
  })
}

const handleCancel = () => {
  router.back()
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '60分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getSlotStatusClass = (slot: TimeSlot) => {
  if (!slot.isAvailable || slot.availableSlots <= 0) {
    return 'slot-disabled'
  }
  if (selectedTimeSlot.value?.id === slot.id) {
    return 'slot-selected'
  }
  return 'slot-available'
}

onMounted(() => {
  loading.value = true
  Promise.all([fetchServiceInfo(), fetchPets()]).finally(() => {
    loading.value = false
  })
})
</script>

<template>
  <div class="confirm-page">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="title">确认预约</span>
        </div>
      </template>

      <div v-if="service" class="confirm-content">
        <div class="service-info-card">
          <h3 class="section-title">服务信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="服务名称">
              <el-tag type="primary" size="large">{{ service.name }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="服务价格">
              <span class="price">¥{{ service.price }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="服务时长">
              <el-icon><Clock /></el-icon>
              {{ formatDuration(service.duration) }}
            </el-descriptions-item>
            <el-descriptions-item label="服务类型">
              {{ service.category || '宠物服务' }}
            </el-descriptions-item>
            <el-descriptions-item label="服务描述" :span="2">
              {{ service.description || '暂无描述' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div v-if="merchant" class="merchant-info-card">
          <h3 class="section-title">商家信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="商家名称">
              <div class="merchant-name-cell">
                <el-avatar
                  v-if="merchant.logo"
                  :src="merchant.logo"
                  :size="32"
                  class="merchant-logo"
                />
                <span>{{ merchant.name }}</span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="商家评分">
              <el-rate
                :model-value="merchant.rating || 5"
                disabled
                show-score
                text-color="#ff9900"
              />
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              <el-icon><Phone /></el-icon>
              {{ merchant.phone || '暂无' }}
            </el-descriptions-item>
            <el-descriptions-item label="商家地址">
              <el-icon><Location /></el-icon>
              {{ merchant.address || '暂无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <el-divider />

        <div class="booking-form">
          <h3 class="section-title">预约信息</h3>

          <el-form
            ref="formRef"
            :model="formData"
            :rules="formRules"
            label-width="100px"
            class="form"
          >
            <el-form-item label="选择宠物" prop="petId">
              <el-select
                v-model="selectedPetId"
                placeholder="请选择预约宠物"
                class="full-width"
              >
                <el-option
                  v-for="pet in pets"
                  :key="pet.id"
                  :label="`${pet.name} (${pet.type}${pet.breed ? ' - ' + pet.breed : ''})`"
                  :value="pet.id"
                >
                  <div class="pet-option">
                    <el-avatar
                      v-if="pet.avatar"
                      :src="pet.avatar"
                      :size="28"
                    />
                    <el-icon v-else><User /></el-icon>
                    <span class="pet-name">{{ pet.name }}</span>
                    <span class="pet-type">{{ pet.type }}</span>
                    <span v-if="pet.breed" class="pet-breed">{{ pet.breed }}</span>
                  </div>
                </el-option>
              </el-select>
              <div v-if="pets.length === 0" class="no-pet-tip">
                <el-text type="info">暂无宠物，请先添加宠物</el-text>
                <el-button type="primary" link @click="router.push('/user/pets')">
                  去添加
                </el-button>
              </div>
            </el-form-item>

            <el-form-item label="预约日期" prop="date">
              <el-date-picker
                v-model="selectedDate"
                type="date"
                placeholder="请选择预约日期"
                :disabled-date="disabledDate"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                class="full-width"
              >
                <template #default>
                  <el-icon><Calendar /></el-icon>
                </template>
              </el-date-picker>
            </el-form-item>

            <el-form-item v-if="selectedDate" label="选择时间段" prop="timeSlotId">
              <div v-loading="loadingSlots" class="time-slots-container">
                <div v-if="timeSlots.length > 0" class="time-slots-grid">
                  <div
                    v-for="slot in timeSlots"
                    :key="slot.id"
                    :class="['time-slot-item', getSlotStatusClass(slot)]"
                    @click="handleTimeSlotSelect(slot)"
                  >
                    <div class="slot-time">{{ slot.timeRange }}</div>
                    <div class="slot-available">
                      <template v-if="slot.availableSlots > 0">
                        剩余 {{ slot.availableSlots }} 个名额
                      </template>
                      <template v-else>
                        已约满
                      </template>
                    </div>
                  </div>
                </div>
                <el-empty v-else description="暂无可用时间段" :image-size="100" />
              </div>
            </el-form-item>

            <el-form-item label="备注信息">
              <el-input
                v-model="notes"
                type="textarea"
                :rows="3"
                placeholder="如有特殊要求，请在此说明（如宠物性格、注意事项等）..."
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-form>
        </div>

        <el-divider />

        <div class="fee-info">
          <h3 class="section-title">费用说明</h3>
          <el-card shadow="never" class="fee-card">
            <div class="fee-detail">
              <div class="fee-row">
                <span class="fee-label">
                  <el-icon><Money /></el-icon>
                  服务费用：
                </span>
                <span class="fee-value">¥{{ service.price }}</span>
              </div>
              <div class="fee-row">
                <span class="fee-label">
                  <el-icon><Clock /></el-icon>
                  服务时长：
                </span>
                <span class="fee-value">{{ formatDuration(service.duration) }}</span>
              </div>
              <el-divider style="margin: 16px 0" />
              <div class="fee-row total">
                <span class="fee-label">合计费用：</span>
                <span class="fee-value total-price">¥{{ service.price }}</span>
              </div>
            </div>
          </el-card>
        </div>

        <div class="submit-section">
          <el-button size="large" @click="handleCancel">
            返回
          </el-button>
          <el-button
            type="primary"
            size="large"
            :loading="submitting"
            :disabled="pets.length === 0 || !selectedTimeSlot"
            @click="handleSubmit"
          >
            提交预约
          </el-button>
        </div>
      </div>

      <el-empty v-else description="加载服务信息中..." />
    </el-card>

    <el-dialog
      v-model="showPayDialog"
      title="支付订单"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="pay-dialog-content">
        <div class="order-info">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="服务名称">
              {{ service?.name }}
            </el-descriptions-item>
            <el-descriptions-item label="预约时间">
              {{ selectedDate }} {{ selectedTimeSlot?.timeRange }}
            </el-descriptions-item>
            <el-descriptions-item label="订单金额">
              <span class="price">¥{{ service?.price }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <div class="pay-methods">
          <h4 class="pay-method-title">选择支付方式</h4>
          <el-radio-group v-model="selectedPayMethod" class="pay-method-group">
            <el-radio value="wechat" class="pay-method-item">
              <div class="pay-method-content">
                <el-icon :size="24" color="#07C160"><CreditCard /></el-icon>
                <span>微信支付</span>
              </div>
            </el-radio>
            <el-radio value="alipay" class="pay-method-item">
              <div class="pay-method-content">
                <el-icon :size="24" color="#1677FF"><CreditCard /></el-icon>
                <span>支付宝</span>
              </div>
            </el-radio>
          </el-radio-group>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancelPay">取消支付</el-button>
          <el-button type="primary" :loading="paying" @click="handlePay">
            确认支付 ¥{{ service?.price }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.confirm-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.confirm-content {
  padding: 10px 0;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-info-card {
  margin-bottom: 20px;
}

.merchant-info-card {
  margin-top: 20px;
  margin-bottom: 10px;
}

.merchant-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.merchant-logo {
  flex-shrink: 0;
}

.price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.booking-form {
  margin: 20px 0;
}

.form {
  max-width: 100%;
}

.full-width {
  width: 100%;
}

.pet-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pet-name {
  font-weight: 500;
}

.pet-type {
  color: #909399;
  font-size: 12px;
}

.pet-breed {
  color: #c0c4cc;
  font-size: 12px;
}

.no-pet-tip {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-slots-container {
  width: 100%;
}

.time-slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-top: 8px;
}

.time-slot-item {
  border: 2px solid #dcdfe6;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.time-slot-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.slot-time {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.slot-available {
  font-size: 12px;
  color: #909399;
}

.slot-available {
  color: #67c23a;
}

.slot-disabled {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  cursor: not-allowed;
  opacity: 0.6;
}

.slot-disabled:hover {
  border-color: #e4e7ed;
  box-shadow: none;
}

.slot-disabled .slot-time {
  color: #c0c4cc;
}

.slot-disabled .slot-available {
  color: #c0c4cc;
}

.slot-selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.slot-selected .slot-time {
  color: #409eff;
}

.fee-info {
  margin: 20px 0;
}

.fee-card {
  background-color: #fafafa;
}

.fee-detail {
  padding: 5px 0;
}

.fee-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.fee-label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #606266;
}

.fee-value {
  font-weight: 500;
  color: #303133;
}

.fee-row.total {
  font-weight: bold;
}

.total-price {
  color: #f56c6c;
  font-size: 24px;
}

.submit-section {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.submit-section .el-button {
  min-width: 120px;
}

.pay-dialog-content {
  padding: 10px 0;
}

.order-info {
  margin-bottom: 24px;
}

.pay-methods {
  margin-top: 20px;
}

.pay-method-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 16px;
}

.pay-method-group {
  display: flex;
  gap: 16px;
  width: 100%;
}

.pay-method-item {
  flex: 1;
  border: 2px solid #dcdfe6;
  border-radius: 8px;
  padding: 16px;
  margin: 0;
  height: auto;
}

.pay-method-item:deep(.el-radio__input) {
  display: none;
}

.pay-method-item:deep(.el-radio__label) {
  padding-left: 0;
}

.pay-method-item.is-checked {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.pay-method-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .confirm-page {
    padding: 10px;
  }

  .time-slots-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .submit-section {
    flex-direction: column;
  }

  .submit-section .el-button {
    width: 100%;
  }

  .pay-method-group {
    flex-direction: column;
  }
}
</style>
