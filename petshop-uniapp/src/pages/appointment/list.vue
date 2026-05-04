<template>
  <view class="page">
    <van-tabs v-model:active="activeStatus" @change="handleTabChange">
      <van-tab title="全部" name="all" />
      <van-tab title="待确认" name="pending" />
      <van-tab title="已确认" name="confirmed" />
      <van-tab title="已完成" name="completed" />
      <van-tab title="已取消" name="cancelled" />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view class="appointment-list">
          <view
            v-for="appointment in appointmentList"
            :key="appointment.id"
            class="appointment-item"
            @click="goToDetail(appointment.id)"
          >
            <view class="appointment-header">
              <text class="service-name">{{ appointment.serviceName }}</text>
              <van-tag :type="getStatusType(appointment.status)">{{ getStatusText(appointment.status) }}</van-tag>
            </view>
            <view class="appointment-info">
              <view class="info-row">
                <van-icon name="shop-o" />
                <text>{{ appointment.merchantName }}</text>
              </view>
              <view class="info-row">
                <van-icon name="clock-o" />
                <text>{{ appointment.appointmentTime }}</text>
              </view>
              <view v-if="appointment.petName" class="info-row">
                <van-icon name="like-o" />
                <text>宠物: {{ appointment.petName }}</text>
              </view>
            </view>
            <view class="appointment-footer">
              <text class="price">¥{{ appointment.totalPrice || 0 }}</text>
              <view class="actions">
                <van-button v-if="appointment.status === 'pending'" size="small" type="danger" @click.stop="handleCancel(appointment)">取消预约</van-button>
              </view>
            </view>
          </view>
        </view>
      </van-list>
    </van-pull-refresh>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUserAppointments, cancelAppointment } from '@/api/user'
import type { Appointment } from '@/types'

const activeStatus = ref('all')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const currentPage = ref(1)

const appointmentList = ref<Appointment[]>([])

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'default' | 'danger' }> = {
  pending: { text: '待确认', type: 'warning' },
  confirmed: { text: '已确认', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'default' }
}

const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || 'default'

const loadAppointments = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 1
    appointmentList.value = []
    finished.value = false
  }

  try {
    const params: any = { page: currentPage.value, pageSize: 10 }
    if (activeStatus.value !== 'all') {
      params.status = activeStatus.value
    }

    const res = await getUserAppointments(params)
    if (res?.data) {
      if (isRefresh) {
        appointmentList.value = res.data
      } else {
        appointmentList.value = [...appointmentList.value, ...res.data]
      }
      finished.value = res.data.length < 10
    }
  } catch (error) {
    console.error('加载预约列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  currentPage.value++
  loadAppointments()
}

const onRefresh = () => {
  loadAppointments(true)
}

const handleTabChange = () => {
  loadAppointments(true)
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/appointment/confirm?id=${id}` })
}

const handleCancel = async (appointment: Appointment) => {
  uni.showModal({
    title: '提示',
    content: '确定要取消该预约吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await cancelAppointment(appointment.id)
          uni.showToast({ title: '预约已取消', icon: 'success' })
          loadAppointments(true)
        } catch (error) {
          uni.showToast({ title: '取消失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  loadAppointments(true)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.appointment-list {
  padding: 10px;
}

.appointment-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 10px;
  padding: 12px;
}

.appointment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.service-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.appointment-info {
  margin-bottom: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.appointment-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f7f8fa;
}

.price {
  font-size: 18px;
  color: #ee0a24;
  font-weight: 500;
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
