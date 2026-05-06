<template>
  <view class="service-record-page">
    <view class="filter-card">
      <view class="filter-row">
        <van-dropdown-menu>
          <van-dropdown-item
            v-model="filterStatus"
            :options="statusOptions"
            @change="handleFilterChange"
          />
          <van-dropdown-item
            v-model="filterTechnician"
            :options="technicianOptions"
            @change="handleFilterChange"
          />
        </van-dropdown-menu>
      </view>
      <view class="search-box">
        <van-search
          v-model="searchKeyword"
          placeholder="搜索服务记录"
          shape="round"
          @search="handleSearch"
        />
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!recordList.length" class="empty-state">
      <van-empty description="暂无服务记录" />
    </view>

    <view v-else class="record-list">
      <view
        v-for="record in recordList"
        :key="record.id"
        class="record-item"
        @click="handleRecordClick(record.id)"
      >
        <view class="record-header">
          <text class="record-no">{{ record.recordNo }}</text>
          <van-tag :type="getStatusType(record.status)" size="medium">
            {{ record.statusName }}
          </van-tag>
        </view>

        <view class="record-content">
          <view class="record-left">
            <view class="user-info">
              <van-image
                v-if="record.userAvatar"
                :src="record.userAvatar"
                width="60rpx"
                height="60rpx"
                round
              />
              <van-icon v-else name="user-o" size="60rpx" color="#ccc" />
              <view class="user-detail">
                <text class="user-name">{{ record.userName }}</text>
                <text class="pet-info">{{ record.petName }} · {{ record.serviceName }}</text>
              </view>
            </view>
          </view>

          <view class="record-right">
            <view class="technician-info">
              <van-image
                v-if="record.technicianAvatar"
                :src="record.technicianAvatar"
                width="50rpx"
                height="50rpx"
                round
              />
              <van-icon v-else name="manager-o" size="50rpx" color="#ccc" />
              <text class="technician-name">{{ record.technicianName }}</text>
            </view>
            <view class="record-time">
              <van-icon name="clock-o" size="28rpx" color="#999" />
              <text class="time-text">{{ formatDateTime(record.startTime) }}</text>
            </view>
          </view>
        </view>

        <view class="record-footer">
          <text class="record-price">¥{{ record.servicePrice.toFixed(2) }}</text>
          <text class="record-remark" v-if="record.remark">{{ record.remark }}</text>
        </view>
      </view>

      <view class="pagination">
        <van-pagination
          v-model="currentPage"
          :page-count="totalPages"
          :total-items="total"
          @change="handlePageChange"
        />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { ServiceRecord, ServiceRecordListParams } from '@/api/merchant-pms'
import { getServiceRecordList } from '@/api/merchant-pms'

const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref('')
const filterTechnician = ref('')
const recordList = ref<ServiceRecord[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { text: '全部状态', value: '' },
  { text: '进行中', value: 'in_progress' },
  { text: '已完成', value: 'completed' },
  { text: '已取消', value: 'cancelled' }
]

const technicianOptions = ref<Array<{ text: string; value: any }>>([
  { text: '全部技师', value: '' }
])

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getStatusType = (status: string): 'default' | 'primary' | 'success' | 'warning' => {
  const typeMap: Record<string, 'default' | 'primary' | 'success' | 'warning'> = {
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return typeMap[status] || 'default'
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchTechnicianList = async () => {
  try {
    const res = await getServiceRecordList({
      page: 0,
      size: 100
    })
    // 这里应该调用获取技师列表的 API
    // 暂时使用 Mock 数据
    technicianOptions.value = [
      { text: '全部技师', value: '' },
      { text: '张技师', value: 1 },
      { text: '李技师', value: 2 },
      { text: '王技师', value: 3 }
    ]
  } catch (error) {
    console.error('获取技师列表失败:', error)
  }
}

const fetchRecordList = async () => {
  loading.value = true
  try {
    const params: ServiceRecordListParams = {
      page: currentPage.value - 1,
      size: pageSize.value,
      keyword: searchKeyword.value || undefined,
      status: filterStatus.value || undefined,
      technicianId: filterTechnician.value || undefined
    }

    const res = await getServiceRecordList(params)
    recordList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取服务记录列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchRecordList()
}

const handleFilterChange = () => {
  currentPage.value = 1
  fetchRecordList()
}

const handlePageChange = () => {
  fetchRecordList()
}

const handleRecordClick = (id: number) => {
  // TODO: 跳转到服务记录详情页
  uni.showToast({ title: '详情页开发中', icon: 'none' })
}

onMounted(() => {
  fetchTechnicianList()
  fetchRecordList()
})
</script>

<style scoped lang="scss">
.service-record-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.filter-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.filter-row {
  margin-bottom: 16rpx;
}

.search-box {
  margin-top: 16rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.record-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.record-no {
  font-size: 26rpx;
  color: #999;
}

.record-content {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.record-left {
  flex: 1;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.user-detail {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.user-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.pet-info {
  font-size: 24rpx;
  color: #999;
}

.record-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
}

.technician-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.technician-name {
  font-size: 24rpx;
  color: #666;
}

.record-time {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.time-text {
  font-size: 22rpx;
  color: #999;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.record-price {
  font-size: 30rpx;
  font-weight: 600;
  color: #ff6b00;
}

.record-remark {
  font-size: 24rpx;
  color: #999;
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pagination {
  margin-top: 20rpx;
  padding: 20rpx 0;
}
</style>
