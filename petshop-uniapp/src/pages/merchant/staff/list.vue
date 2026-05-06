<template>
  <view class="staff-page">
    <view class="header-bar">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索员工姓名或手机号"
        shape="round"
        @search="handleSearch"
      />
      <van-button
        type="primary"
        icon="plus"
        size="small"
        @click="handleAddStaff"
      >
        添加员工
      </van-button>
    </view>

    <view class="filter-card">
      <view class="filter-buttons">
        <van-button
          v-for="item in statusOptions"
          :key="item.value"
          :type="status === item.value ? 'primary' : 'default'"
          size="small"
          plain
          @click="handleStatusChange(item.value)"
        >
          {{ item.label }}
        </van-button>
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!staffList.length" class="empty-state">
      <van-empty description="暂无员工数据" />
    </view>

    <view v-else class="staff-list">
      <view
        v-for="staff in staffList"
        :key="staff.id"
        class="staff-item"
        @click="handleStaffClick(staff.id)"
      >
        <view class="staff-avatar">
          <van-image
            v-if="staff.avatar"
            :src="staff.avatar"
            width="100rpx"
            height="100rpx"
            round
          />
          <van-icon v-else name="user-o" size="100rpx" color="#ccc" />
          <view class="status-badge" :class="staff.status">
            <van-icon
              :name="staff.status === 'active' ? 'checked' : staff.status === 'rest' ? 'pause' : 'close'"
              size="24rpx"
              color="#fff"
            />
          </view>
        </view>

        <view class="staff-info">
          <view class="staff-header">
            <text class="staff-name">{{ staff.name }}</text>
            <van-tag :type="getStatusType(staff.status)" size="medium">
              {{ staff.statusName }}
            </van-tag>
          </view>

          <view class="staff-detail">
            <text class="detail-item">职位：{{ staff.positionName }}</text>
            <text class="detail-item">工号：{{ staff.employeeNo }}</text>
          </view>

          <view class="staff-contact">
            <van-icon name="phone-o" size="24rpx" color="#1989fa" />
            <text class="contact-text">{{ staff.phone }}</text>
          </view>

          <view class="staff-extra" v-if="staff.salary">
            <text class="extra-label">薪资：</text>
            <text class="extra-value">¥{{ staff.salary.toFixed(2) }}</text>
          </view>
        </view>

        <van-icon name="arrow" color="#999" />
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
import type { Staff, StaffListParams } from '@/api/merchant-staff'
import { getStaffList } from '@/api/merchant-staff'

const loading = ref(false)
const searchKeyword = ref('')
const status = ref('')
const staffList = ref<Staff[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { label: '全部', value: '' },
  { label: '在职', value: 'active' },
  { label: '休息', value: 'rest' },
  { label: '离职', value: 'resigned' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getStatusType = (status: string): 'default' | 'success' | 'warning' | 'danger' => {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
    active: 'success',
    rest: 'warning',
    resigned: 'danger'
  }
  return typeMap[status] || 'default'
}

const fetchStaffList = async () => {
  loading.value = true
  try {
    const params: StaffListParams = {
      page: currentPage.value - 1,
      size: pageSize.value,
      keyword: searchKeyword.value || undefined,
      status: status.value || undefined
    }

    const res = await getStaffList(params)
    staffList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取员工列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchStaffList()
}

const handleStatusChange = (value: string) => {
  status.value = value
  currentPage.value = 1
  fetchStaffList()
}

const handlePageChange = () => {
  fetchStaffList()
}

const handleStaffClick = (id: number) => {
  uni.navigateTo({
    url: `/pages/merchant/staff/edit?id=${id}`
  })
}

const handleAddStaff = () => {
  uni.navigateTo({
    url: '/pages/merchant/staff/edit'
  })
}

onMounted(() => {
  fetchStaffList()
})
</script>

<style scoped lang="scss">
.staff-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.header-bar {
  display: flex;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.filter-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.filter-buttons {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.staff-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.staff-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  gap: 20rpx;
}

.staff-avatar {
  position: relative;
  flex-shrink: 0;
}

.status-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid #fff;

  &.active {
    background: #07c160;
  }

  &.rest {
    background: #ff976a;
  }

  &.resigned {
    background: #999;
  }
}

.staff-info {
  flex: 1;
  min-width: 0;
}

.staff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.staff-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.staff-detail {
  display: flex;
  gap: 20rpx;
  margin-bottom: 8rpx;
}

.detail-item {
  font-size: 24rpx;
  color: #666;
}

.staff-contact {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 8rpx;
}

.contact-text {
  font-size: 26rpx;
  color: #1989fa;
}

.staff-extra {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.extra-label {
  font-size: 24rpx;
  color: #999;
}

.extra-value {
  font-size: 26rpx;
  font-weight: 500;
  color: #ff6b00;
}

.pagination {
  margin-top: 20rpx;
  padding: 20rpx 0;
}
</style>
