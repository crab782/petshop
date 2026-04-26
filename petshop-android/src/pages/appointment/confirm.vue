<template>
  <PageContainer :title="'预约服务'">
    <div class="confirm-container">
      <van-card class="service-card">
        <template #title>
          <div class="service-name">{{ serviceInfo.name }}</div>
        </template>
        <template #desc>
          <div class="service-info">
            <div class="info-item">
              <span class="label">价格：</span>
              <span class="value price">¥{{ serviceInfo.price?.toFixed(2) }}</span>
            </div>
            <div class="info-item" v-if="serviceInfo.duration">
              <span class="label">时长：</span>
              <span class="value">{{ serviceInfo.duration }}分钟</span>
            </div>
            <div class="info-item" v-if="serviceInfo.merchantName">
              <span class="label">商家：</span>
              <span class="value">{{ serviceInfo.merchantName }}</span>
            </div>
          </div>
        </template>
      </van-card>

      <van-cell-group inset class="form-group">
        <van-field
          v-model="petText"
          is-link
          readonly
          label="选择宠物"
          placeholder="请选择宠物"
          @click="showPetPicker = true"
          :rules="[{ required: true, message: '请选择宠物' }]"
        />

        <van-field
          v-model="dateText"
          is-link
          readonly
          label="预约日期"
          placeholder="请选择日期"
          @click="showDatePicker = true"
          :rules="[{ required: true, message: '请选择日期' }]"
        />

        <van-field
          v-if="selectedDate && availableSlots.length > 0"
          v-model="timeText"
          is-link
          readonly
          label="预约时间"
          placeholder="请选择时间"
          @click="showTimePicker = true"
          :rules="[{ required: true, message: '请选择时间' }]"
        />

        <van-field
          v-model="notes"
          rows="2"
          autosize
          label="备注"
          type="textarea"
          maxlength="200"
          placeholder="如有特殊要求请备注"
          show-word-limit
        />
      </van-cell-group>

      <div class="submit-bar">
        <van-button
          type="primary"
          round
          block
          :loading="loading"
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          确认预约
        </van-button>
      </div>

      <van-popup v-model:show="showPetPicker" position="bottom">
        <van-picker
          :columns="petColumns"
          @confirm="handlePetConfirm"
          @cancel="showPetPicker = false"
        />
      </van-popup>

      <van-popup v-model:show="showDatePicker" position="bottom">
        <van-calendar
          v-model:show="showDatePicker"
          :min-date="minDate"
          :max-date="maxDate"
          @confirm="handleDateConfirm"
          color="#1989fa"
        />
      </van-popup>

      <van-popup v-model:show="showTimePicker" position="bottom">
        <van-picker
          :columns="timeColumns"
          @confirm="handleTimeConfirm"
          @cancel="showTimePicker = false"
        />
      </van-popup>
    </div>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getServiceById, getUserPets, getAvailableSlots, createAppointment } from '@/api/user'
import type { Service, Pet, AvailableSlot } from '@/types'

const router = useRouter()
const route = useRoute()

const serviceId = computed(() => Number(route.params.serviceId))

const serviceInfo = ref<Partial<Service>>({})
const pets = ref<Pet[]>([])
const availableSlots = ref<AvailableSlot[]>([])

const showPetPicker = ref(false)
const showDatePicker = ref(false)
const showTimePicker = ref(false)

const loading = ref(false)

const minDate = new Date()
const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

const petText = ref('')
const petId = ref<number | null>(null)

const dateText = ref('')
const selectedDate = ref<string | null>(null)

const timeText = ref('')
const selectedTime = ref<string | null>(null)

const notes = ref('')

const petColumns = computed(() =>
  pets.value.map((pet) => ({
    text: pet.name,
    value: pet.id
  }))
)

const timeColumns = computed(() =>
  availableSlots.value
    .filter((slot) => slot.available)
    .map((slot) => ({
      text: slot.time,
      value: slot.time
    }))
)

const canSubmit = computed(() => {
  return petId.value && selectedDate.value && selectedTime.value
})

const fetchServiceInfo = async () => {
  try {
    const data = await getServiceById(serviceId.value)
    serviceInfo.value = data
  } catch (error: any) {
    showToast(error.message || '获取服务信息失败')
  }
}

const fetchPets = async () => {
  try {
    const data = await getUserPets()
    pets.value = data || []
  } catch (error: any) {
    showToast(error.message || '获取宠物列表失败')
  }
}

const fetchAvailableSlots = async (date: string) => {
  try {
    const data = await getAvailableSlots(serviceInfo.value.merchantId!, date)
    availableSlots.value = data.slots || []
  } catch (error: any) {
    showToast(error.message || '获取可用时段失败')
    availableSlots.value = []
  }
}

const handlePetConfirm = ({ selectedOptions }: { selectedOptions: { value: number; text: string }[] }) => {
  const selected = selectedOptions[0]
  petId.value = selected.value
  petText.value = selected.text
  showPetPicker.value = false
}

const handleDateConfirm = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  selectedDate.value = `${year}-${month}-${day}`
  dateText.value = selectedDate.value
  timeText.value = ''
  selectedTime.value = null
  showDatePicker.value = false
  fetchAvailableSlots(selectedDate.value)
}

const handleTimeConfirm = ({ selectedOptions }: { selectedOptions: { value: string; text: string }[] }) => {
  const selected = selectedOptions[0]
  selectedTime.value = selected.value
  timeText.value = selected.value
  showTimePicker.value = false
}

const handleSubmit = async () => {
  if (!petId.value) {
    showToast('请选择宠物')
    return
  }
  if (!selectedDate.value) {
    showToast('请选择预约日期')
    return
  }
  if (!selectedTime.value) {
    showToast('请选择预约时间')
    return
  }

  loading.value = true
  try {
    const appointmentTime = `${selectedDate.value} ${selectedTime.value}`
    await createAppointment({
      serviceId: serviceId.value,
      petId: petId.value,
      appointmentTime,
      notes: notes.value || undefined
    })
    showToast('预约成功')
    router.replace('/appointment/list')
  } catch (error: any) {
    showToast(error.message || '预约失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchServiceInfo()
  fetchPets()
})
</script>

<style scoped>
.confirm-container {
  padding: 12px;
  padding-bottom: 80px;
}

.service-card {
  background: white;
  border-radius: 8px;
  margin-bottom: 16px;
}

.service-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.service-info {
  margin-top: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
  font-size: 14px;
}

.info-item .label {
  color: #999;
}

.info-item .value {
  color: #666;
}

.info-item .price {
  color: #ee0a24;
  font-weight: bold;
}

.form-group {
  margin-bottom: 16px;
}

.submit-bar {
  position: fixed;
  bottom: 70px;
  left: 16px;
  right: 16px;
  background: white;
  padding-top: 12px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}
</style>
