<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="service">
      <van-cell-group inset title="服务信息">
        <van-cell title="服务名称" :value="service.name" />
        <van-cell title="商家" :value="service.merchantName" />
        <van-cell title="价格" :value="`¥${service.price}`" />
        <van-cell title="时长" :value="`${service.duration || 60}分钟`" />
      </van-cell-group>

      <van-cell-group inset title="预约信息">
        <van-field
          v-model="form.petName"
          is-link
          readonly
          label="选择宠物"
          placeholder="请选择宠物"
          @click="showPetPicker = true"
          :rules="[{ required: true, message: '请选择宠物' }]"
        />
        <van-field
          v-model="form.appointmentTime"
          is-link
          readonly
          label="预约时间"
          placeholder="请选择时间"
          @click="showTimePicker = true"
          :rules="[{ required: true, message: '请选择预约时间' }]"
        />
        <van-field
          v-model="form.notes"
          label="备注"
          type="textarea"
          placeholder="如有特殊要求请填写"
          rows="2"
          autosize
        />
      </van-cell-group>

      <view class="submit-btn">
        <van-button type="primary" block @click="handleSubmit" :loading="submitting">
          确认预约
        </van-button>
      </view>
    </template>

    <van-popup v-model:show="showPetPicker" position="bottom">
      <van-picker
        :columns="petOptions"
        @confirm="onPetConfirm"
        @cancel="showPetPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showTimePicker" position="bottom">
      <van-date-picker
        :columns-type="['year', 'month', 'day', 'hour', 'minute']"
        :min-date="minDate"
        @confirm="onTimeConfirm"
        @cancel="showTimePicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { getServiceById, getUserPets, createAppointment } from '@/api/user'
import type { Service, Pet } from '@/types'

const loading = ref(false)
const submitting = ref(false)
const service = ref<Service | null>(null)
const pets = ref<Pet[]>([])

const form = reactive({
  petId: null as number | null,
  petName: '',
  appointmentTime: '',
  notes: ''
})

const showPetPicker = ref(false)
const showTimePicker = ref(false)

const minDate = new Date()

const petOptions = computed(() => 
  pets.value.map(pet => ({
    text: `${pet.name} (${pet.type})`,
    value: pet.id
  }))
)

const onPetConfirm = ({ selectedOptions }: any) => {
  const selected = selectedOptions[0]
  form.petId = selected.value
  form.petName = selected.text
  showPetPicker.value = false
}

const onTimeConfirm = ({ selectedValues }: any) => {
  const [year, month, day, hour, minute] = selectedValues
  form.appointmentTime = `${year}-${month}-${day} ${hour}:${minute}`
  showTimePicker.value = false
}

const fetchData = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const serviceId = (currentPage as any).options?.serviceId

  if (!serviceId) {
    uni.showToast({ title: '无效的服务', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const [serviceRes, petsRes] = await Promise.all([
      getServiceById(Number(serviceId)),
      getUserPets()
    ])
    service.value = serviceRes
    pets.value = petsRes || []

    if (pets.value.length === 0) {
      uni.showToast({ title: '请先添加宠物', icon: 'none' })
      setTimeout(() => {
        uni.navigateTo({ url: '/pages/pet/edit' })
      }, 1000)
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.petId) {
    uni.showToast({ title: '请选择宠物', icon: 'none' })
    return
  }
  if (!form.appointmentTime) {
    uni.showToast({ title: '请选择预约时间', icon: 'none' })
    return
  }
  if (!service.value) return

  submitting.value = true
  try {
    await createAppointment({
      serviceId: service.value.id,
      petId: form.petId,
      appointmentTime: form.appointmentTime,
      notes: form.notes
    })
    uni.showToast({ title: '预约成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateTo({ url: '/pages/appointment/list' })
    }, 1000)
  } catch (error) {
    console.error('预约失败:', error)
    uni.showToast({ title: '预约失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.submit-btn {
  margin: 20px 15px;
}
</style>
