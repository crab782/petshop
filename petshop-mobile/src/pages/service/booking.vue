<template>
  <view class="booking-container">
    <scroll-view scroll-y class="booking-scroll">
      <view class="service-info">
        <image class="service-image" :src="service.image" mode="aspectFill" />
        <view class="service-detail">
          <text class="service-name">{{ service.name }}</text>
          <view class="service-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ formatPrice(service.price) }}</text>
          </view>
        </view>
      </view>

      <view class="form-section">
        <u-form :model="form" ref="formRef" label-width="160rpx">
          <u-form-item label="选择宠物" prop="petId" required>
            <picker :value="petIndex" :range="pets" range-key="name" @change="onPetChange">
              <view class="picker">
                {{ pets[petIndex]?.name || '请选择宠物' }}
                <u-icon name="arrow-right" color="#999" />
              </view>
            </picker>
          </u-form-item>

          <u-form-item label="预约时间" prop="appointmentTime" required>
            <picker
              mode="multiSelector"
              :value="timePickerValue"
              :range="timePickerRange"
              @change="onTimeChange"
              @columnchange="onTimeColumnChange"
            >
              <view class="picker">
                {{ form.appointmentTime || '请选择时间' }}
                <u-icon name="arrow-right" color="#999" />
              </view>
            </picker>
          </u-form-item>

          <u-form-item label="联系人" prop="contactName" required>
            <u-input v-model="form.contactName" placeholder="请输入联系人姓名" />
          </u-form-item>

          <u-form-item label="联系电话" prop="contactPhone" required>
            <u-input v-model="form.contactPhone" placeholder="请输入联系电话" type="number" maxlength="11" />
          </u-form-item>

          <u-form-item label="备注" prop="remark">
            <u-textarea
              v-model="form.remark"
              placeholder="请输入备注信息（选填）"
              :maxlength="200"
              count
            />
          </u-form-item>
        </u-form>
      </view>

      <view class="notice-section">
        <view class="section-title">预约须知</view>
        <view class="notice-list">
          <text>1. 请提前15分钟到店</text>
          <text>2. 如需取消请提前2小时联系客服</text>
          <text>3. 服务时长约{{ service.duration }}分钟</text>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="price-info">
        <text class="label">合计：</text>
        <view class="price">
          <text class="price-symbol">¥</text>
          <text class="price-value">{{ formatPrice(service.price) }}</text>
        </view>
      </view>
      <u-button type="primary" text="提交预约" @click="handleSubmit" :loading="loading" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { serviceApi } from '@/api/service'
import { appointmentApi } from '@/api/appointment'
import { useUserdataStore } from '@/stores/userdata'
import { useUserStore } from '@/stores/user'
import { formatPrice, showToast, showLoading, hideLoading, navigateBack } from '@/utils/index'
import type { Service, Pet } from '@/types'

const userStore = useUserStore()
const userdataStore = useUserdataStore()

const serviceId = ref<number>(0)
const service = ref<Service>({
  id: 0,
  shopId: 0,
  shopName: '',
  categoryId: 0,
  categoryName: '',
  name: '',
  description: '',
  price: 0,
  originalPrice: 0,
  duration: 60,
  image: '',
  images: [],
  salesCount: 0,
  rating: 5,
  status: 1,
})

const pets = ref<Pet[]>([])
const petIndex = ref(0)
const loading = ref(false)

const form = ref({
  petId: 0,
  appointmentTime: '',
  contactName: '',
  contactPhone: '',
  remark: '',
})

const timePickerValue = ref([0, 0])
const timePickerRange = ref([[] as string[], [] as string[]])

onLoad((options: any) => {
  serviceId.value = Number(options.serviceId)
})

onMounted(async () => {
  await Promise.all([fetchServiceDetail(), fetchPets()])
  initTimePicker()
  initContactInfo()
})

async function fetchServiceDetail() {
  try {
    showLoading()
    service.value = await serviceApi.getDetail(serviceId.value)
    hideLoading()
  } catch (error) {
    hideLoading()
    console.error('fetchServiceDetail error:', error)
  }
}

async function fetchPets() {
  try {
    pets.value = await userdataStore.fetchPets()
    if (pets.value.length > 0) {
      form.value.petId = pets.value[0].id
    }
  } catch (error) {
    console.error('fetchPets error:', error)
  }
}

function initTimePicker() {
  const dates: string[] = []
  const times: string[] = []
  const now = new Date()

  for (let i = 0; i < 7; i++) {
    const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
    dates.push(`${month}月${day}日 ${weekDay}`)
  }

  for (let i = 9; i <= 20; i++) {
    times.push(`${i}:00`)
    if (i < 20) {
      times.push(`${i}:30`)
    }
  }

  timePickerRange.value = [dates, times]
}

function initContactInfo() {
  const user = userStore.userInfo
  if (user) {
    form.value.contactName = user.nickname || ''
    form.value.contactPhone = user.phone || ''
  }
}

function onPetChange(e: any) {
  petIndex.value = e.detail.value
  form.value.petId = pets.value[petIndex.value].id
}

function onTimeChange(e: any) {
  const values = e.detail.value
  timePickerValue.value = values
  const date = timePickerRange.value[0][values[0]]
  const time = timePickerRange.value[1][values[1]]
  form.value.appointmentTime = `${date} ${time}`
}

function onTimeColumnChange(e: any) {
  console.log('column change:', e.detail)
}

async function handleSubmit() {
  if (!form.value.petId) {
    showToast('请选择宠物')
    return
  }
  if (!form.value.appointmentTime) {
    showToast('请选择预约时间')
    return
  }
  if (!form.value.contactName) {
    showToast('请输入联系人姓名')
    return
  }
  if (!form.value.contactPhone || form.value.contactPhone.length !== 11) {
    showToast('请输入正确的联系电话')
    return
  }

  loading.value = true
  try {
    const result = await appointmentApi.create({
      serviceId: serviceId.value,
      petId: form.value.petId,
      appointmentTime: form.value.appointmentTime,
      remark: form.value.remark,
    })
    showToast('预约成功', 'success')
    setTimeout(() => {
      navigateBack()
    }, 1500)
  } catch (error) {
    console.error('handleSubmit error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.booking-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.booking-scroll {
  flex: 1;
  height: 0;
}

.service-info {
  display: flex;
  gap: 20rpx;
  background: #fff;
  padding: 30rpx;

  .service-image {
    width: 160rpx;
    height: 160rpx;
    border-radius: 12rpx;
  }

  .service-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .service-name {
      font-size: 30rpx;
      font-weight: bold;
      color: #333;
    }

    .service-price {
      display: flex;
      align-items: baseline;

      .price-symbol {
        font-size: 24rpx;
        color: #ff4d4f;
      }

      .price-value {
        font-size: 36rpx;
        font-weight: bold;
        color: #ff4d4f;
      }
    }
  }
}

.form-section {
  background: #fff;
  margin-top: 20rpx;
  padding: 30rpx;

  .picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 0;
    font-size: 28rpx;
    color: #333;
  }
}

.notice-section {
  background: #fff;
  margin-top: 20rpx;
  padding: 30rpx;

  .section-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }

  .notice-list {
    display: flex;
    flex-direction: column;
    gap: 12rpx;

    text {
      font-size: 24rpx;
      color: #999;
      line-height: 1.6;
    }
  }
}

.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);

  .price-info {
    display: flex;
    align-items: baseline;

    .label {
      font-size: 28rpx;
      color: #666;
    }

    .price {
      display: flex;
      align-items: baseline;

      .price-symbol {
        font-size: 24rpx;
        color: #ff4d4f;
      }

      .price-value {
        font-size: 40rpx;
        font-weight: bold;
        color: #ff4d4f;
      }
    }
  }
}
</style>
