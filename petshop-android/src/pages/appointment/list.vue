<template>
  <PageContainer title="我的预约">
    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="服务预约">
        <van-pull-refresh v-model="refreshing" @refresh="fetchAppointments('upcoming')">
          <div class="appointment-list" v-if="upcomingAppointments.length > 0">
            <van-card
              v-for="item in upcomingAppointments"
              :key="item.id"
              class="appointment-card"
              @click="goToDetail(item.id)"
            >
              <template #title>
                <div class="appointment-header">
                  <span class="service-name">{{ item.serviceName }}</span>
                  <van-tag :type="getStatusType(item.status)">
                    {{ getStatusText(item.status) }}
                  </van-tag>
                </div>
              </template>
              <template #desc>
                <div class="appointment-info">
                  <div class="info-row">
                    <van-icon name="shop-o" />
                    <span>{{ item.merchantName }}</span>
                  </div>
                  <div class="info-row">
                    <van-icon name="clock-o" />
                    <span>{{ formatDateTime(item.appointmentTime) }}</span>
                  </div>
                  <div class="info-row">
                    <van-icon name="paid" />
                    <span class="price">¥{{ item.totalPrice?.toFixed(2) }}</span>
                  </div>
                </div>
              </template>
              <template #tags>
                <div class="card-footer" v-if="item.status === 'pending'">
                  <van-button size="small" type="danger" @click.stop="handleCancel(item.id)">
                    取消预约
                  </van-button>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无服务预约" />
        </van-pull-refresh>
      </van-tab>

      <van-tab title="服务记录">
        <van-pull-refresh v-model="refreshing" @refresh="fetchAppointments('history')">
          <div class="appointment-list" v-if="historyAppointments.length > 0">
            <van-card
              v-for="item in historyAppointments"
              :key="item.id"
              class="appointment-card"
              @click="goToDetail(item.id)"
            >
              <template #title>
                <div class="appointment-header">
                  <span class="service-name">{{ item.serviceName }}</span>
                  <van-tag :type="getStatusType(item.status)">
                    {{ getStatusText(item.status) }}
                  </van-tag>
                </div>
              </template>
              <template #desc>
                <div class="appointment-info">
                  <div class="info-row">
                    <van-icon name="shop-o" />
                    <span>{{ item.merchantName }}</span>
                  </div>
                  <div class="info-row">
                    <van-icon name="clock-o" />
                    <span>{{ formatDateTime(item.appointmentTime) }}</span>
                  </div>
                  <div class="info-row">
                    <van-icon name="paid" />
                    <span class="price">¥{{ item.totalPrice?.toFixed(2) }}</span>
                  </div>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无服务记录" />
        </van-pull-refresh>
      </van-tab>
    </van-tabs>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getUserAppointments, cancelAppointment } from '@/api/user'
import type { Appointment } from '@/types'

const router = useRouter()
const activeTab = ref(0)
const refreshing = ref(false)

const upcomingAppointments = ref<Appointment[]>([])
const historyAppointments = ref<Appointment[]>([])

const fetchAppointments = async (type: 'upcoming' | 'history' = 'upcoming') => {
  try {
    const status = type === 'upcoming' ? 'pending,confirmed' : 'completed,cancelled'
    const result = await getUserAppointments({
      status,
      pageSize: 100
    })
    if (type === 'upcoming') {
      upcomingAppointments.value = result.data || []
    } else {
      historyAppointments.value = result.data || []
    }
  } catch (error: any) {
    showToast(error.message || '获取预约列表失败')
  } finally {
    refreshing.value = false
  }
}

const fetchAllAppointments = async () => {
  try {
    const result = await getUserAppointments({ pageSize: 100 })
    const allAppointments = result.data || []
    upcomingAppointments.value = allAppointments.filter(
      (item) => item.status === 'pending' || item.status === 'confirmed'
    )
    historyAppointments.value = allAppointments.filter(
      (item) => item.status === 'completed' || item.status === 'cancelled'
    )
  } catch (error: any) {
    showToast(error.message || '获取预约列表失败')
  } finally {
    refreshing.value = false
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return statusMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const goToDetail = (id: number) => {
  router.push(`/appointment/detail/${id}`)
}

const handleCancel = (id: number) => {
  showConfirmDialog({
    title: '确认取消',
    message: '确定要取消这个预约吗？',
    confirmButtonColor: '#ee0a24'
  }).then(async () => {
    try {
      await cancelAppointment(id)
      showToast('取消成功')
      fetchAllAppointments()
    } catch (error: any) {
      showToast(error.message || '取消失败')
    }
  }).catch(() => {})
}

const onRefresh = () => {
  fetchAllAppointments()
}

onMounted(() => {
  fetchAllAppointments()
})
</script>

<style scoped>
.appointment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.appointment-card {
  background: white;
  border-radius: 8px;
}

.appointment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.appointment-info {
  margin-top: 8px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
  margin-bottom: 4px;
}

.info-row .van-icon {
  color: #999;
}

.price {
  color: #ee0a24;
  font-weight: bold;
}

.card-footer {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
