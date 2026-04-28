<template>
  <view class="appointment-list-container">
    <view class="filter-tabs">
      <u-tabs :list="statusTabs" :current="currentStatus" @change="onStatusChange" />
    </view>

    <scroll-view
      scroll-y
      class="appointment-scroll"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view class="appointment-list">
        <view
          v-for="item in appointmentList"
          :key="item.id"
          class="appointment-item"
          @click="handleItemClick(item)"
        >
          <view class="appointment-header">
            <text class="shop-name">{{ item.shopName }}</text>
            <text class="appointment-status" :class="'status-' + item.status">
              {{ item.statusText }}
            </text>
          </view>

          <view class="appointment-content">
            <view class="info-row">
              <u-icon name="server" color="#999" size="32" />
              <text>{{ item.serviceName }}</text>
            </view>
            <view class="info-row">
              <u-icon name="calendar" color="#999" size="32" />
              <text>{{ item.appointmentTime }}</text>
            </view>
            <view class="info-row">
              <u-icon name="account" color="#999" size="32" />
              <text>{{ item.petName }}</text>
            </view>
          </view>

          <view class="appointment-footer">
            <u-button
              v-if="item.status === 0"
              size="small"
              text="取消预约"
              @click.stop="handleCancel(item)"
            />
            <u-button
              v-if="item.status === 0"
              size="small"
              type="primary"
              text="修改时间"
              @click.stop="handleModify(item)"
            />
          </view>
        </view>
      </view>

      <u-loadmore :status="loadStatus" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { appointmentApi } from '@/api/appointment'
import { showToast, showConfirm, navigateTo } from '@/utils/index'
import type { Appointment, PaginationResult } from '@/types'

const statusTabs = [
  { name: '全部' },
  { name: '待服务' },
  { name: '进行中' },
  { name: '已完成' },
]
const currentStatus = ref(0)
const appointmentList = ref<Appointment[]>([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const loadStatus = ref<'loadmore' | 'loading' | 'nomore'>('loadmore')
const isRefreshing = ref(false)

onMounted(async () => {
  await fetchAppointments()
})

async function fetchAppointments(isRefresh = false) {
  if (loadStatus.value === 'loading') return

  loadStatus.value = 'loading'
  try {
    const params: any = {
      page: page.value,
      pageSize,
    }
    if (currentStatus.value > 0) {
      params.status = currentStatus.value - 1
    }

    const result: PaginationResult<Appointment> = await appointmentApi.getList(params)

    if (isRefresh || page.value === 1) {
      appointmentList.value = result.list
    } else {
      appointmentList.value.push(...result.list)
    }
    total.value = result.total

    if (appointmentList.value.length >= total.value) {
      loadStatus.value = 'nomore'
    } else {
      loadStatus.value = 'loadmore'
    }
  } catch (error) {
    console.error('fetchAppointments error:', error)
    loadStatus.value = 'loadmore'
  }
}

function onStatusChange(index: number) {
  currentStatus.value = index
  page.value = 1
  fetchAppointments(true)
}

async function onRefresh() {
  isRefreshing.value = true
  page.value = 1
  await fetchAppointments(true)
  isRefreshing.value = false
}

async function loadMore() {
  if (loadStatus.value === 'nomore' || loadStatus.value === 'loading') return
  page.value++
  await fetchAppointments()
}

function handleItemClick(item: Appointment) {
  navigateTo(`/pages/appointment/detail?id=${item.id}`)
}

async function handleCancel(item: Appointment) {
  const confirmed = await showConfirm('确定要取消该预约吗？')
  if (!confirmed) return

  try {
    await appointmentApi.cancel(item.id, '用户取消')
    showToast('预约已取消', 'success')
    page.value = 1
    await fetchAppointments(true)
  } catch (error) {
    console.error('handleCancel error:', error)
  }
}

function handleModify(item: Appointment) {
  navigateTo(`/pages/appointment/modify?id=${item.id}`)
}
</script>

<style lang="scss" scoped>
.appointment-list-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.filter-tabs {
  background: #fff;
  padding: 20rpx 0;
}

.appointment-scroll {
  flex: 1;
  height: 0;
}

.appointment-list {
  padding: 20rpx;

  .appointment-item {
    background: #fff;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;

    .appointment-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 20rpx;
      border-bottom: 1rpx solid #f0f0f0;

      .shop-name {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }

      .appointment-status {
        font-size: 26rpx;
        font-weight: bold;

        &.status-0 {
          color: #ff9500;
        }
        &.status-1 {
          color: #1890ff;
        }
        &.status-2 {
          color: #52c41a;
        }
        &.status-3 {
          color: #999;
        }
      }
    }

    .appointment-content {
      padding: 20rpx 0;

      .info-row {
        display: flex;
        align-items: center;
        gap: 16rpx;
        margin-bottom: 16rpx;

        &:last-child {
          margin-bottom: 0;
        }

        text {
          font-size: 26rpx;
          color: #666;
        }
      }
    }

    .appointment-footer {
      display: flex;
      justify-content: flex-end;
      gap: 16rpx;
      padding-top: 20rpx;
      border-top: 1rpx solid #f0f0f0;
    }
  }
}
</style>
