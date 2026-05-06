<template>
  <view class="technician-page">
    <view class="filter-card">
      <view class="search-box">
        <van-search
          v-model="searchKeyword"
          placeholder="搜索技师姓名或工号"
          shape="round"
          @search="handleSearch"
        />
      </view>
      <view class="filter-buttons">
        <van-button
          v-for="item in statusOptions"
          :key="item.value"
          :type="workStatus === item.value ? 'primary' : 'default'"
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

    <view v-else-if="!technicianList.length" class="empty-state">
      <van-empty description="暂无技师数据" />
    </view>

    <view v-else class="technician-list">
      <view
        v-for="tech in technicianList"
        :key="tech.id"
        class="technician-item"
        @click="handleTechnicianClick(tech.id)"
      >
        <view class="tech-avatar">
          <van-image
            v-if="tech.avatar"
            :src="tech.avatar"
            width="120rpx"
            height="120rpx"
            round
          />
          <van-icon v-else name="manager-o" size="120rpx" color="#ccc" />
          <view class="status-badge" :class="tech.workStatus">
            <van-icon
              :name="tech.workStatus === 'active' ? 'checked' : 'close'"
              size="24rpx"
              color="#fff"
            />
          </view>
        </view>

        <view class="tech-info">
          <view class="tech-header">
            <text class="tech-name">{{ tech.name }}</text>
            <view class="tech-badges">
              <van-tag :type="getTypeType(tech.technicianType)" size="medium">
                {{ tech.typeName }}
              </van-tag>
              <van-tag plain type="primary" size="medium">
                {{ tech.levelName }}
              </van-tag>
            </view>
          </view>

          <view class="tech-detail">
            <text class="detail-item">工号：{{ tech.employeeNo }}</text>
            <text class="detail-item" v-if="tech.phone">电话：{{ tech.phone }}</text>
          </view>

          <view class="tech-specialty" v-if="tech.specialization && tech.specialization.length > 0">
            <van-icon name="star-o" size="24rpx" color="#ff976a" />
            <text class="specialty-text">{{ tech.specialization.join('、') }}</text>
          </view>

          <view class="tech-stats">
            <view class="stat-item">
              <text class="stat-value">{{ tech.totalServices }}</text>
              <text class="stat-label">服务次数</text>
            </view>
            <view class="stat-divider" />
            <view class="stat-item">
              <text class="stat-value">{{ tech.avgRating.toFixed(1) }}</text>
              <van-icon name="star" size="24rpx" color="#ff976a" />
            </view>
            <view class="stat-divider" />
            <view class="stat-item">
              <text class="stat-value">¥{{ formatMoney(tech.totalRevenue) }}</text>
              <text class="stat-label">总业绩</text>
            </view>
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
import type { Technician, TechnicianListParams } from '@/api/merchant-pms'
import { getTechnicianList } from '@/api/merchant-pms'

const loading = ref(false)
const searchKeyword = ref('')
const workStatus = ref('')
const technicianList = ref<Technician[]>([])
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

const getTypeType = (type: string): 'default' | 'primary' | 'success' | 'warning' => {
  const typeMap: Record<string, 'default' | 'primary' | 'success' | 'warning'> = {
    full_time: 'primary',
    part_time: 'success',
    intern: 'warning'
  }
  return typeMap[type] || 'default'
}

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return amount.toLocaleString()
}

const fetchTechnicianList = async () => {
  loading.value = true
  try {
    const params: TechnicianListParams = {
      page: currentPage.value - 1,
      size: pageSize.value,
      keyword: searchKeyword.value || undefined,
      workStatus: workStatus.value || undefined
    }

    const res = await getTechnicianList(params)
    technicianList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取技师列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchTechnicianList()
}

const handleStatusChange = (status: string) => {
  workStatus.value = status
  currentPage.value = 1
  fetchTechnicianList()
}

const handlePageChange = () => {
  fetchTechnicianList()
}

const handleTechnicianClick = (id: number) => {
  // TODO: 跳转到技师详情页
  uni.showToast({ title: '详情页开发中', icon: 'none' })
}

onMounted(() => {
  fetchTechnicianList()
})
</script>

<style scoped lang="scss">
.technician-page {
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

.search-box {
  margin-bottom: 16rpx;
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

.technician-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.technician-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  gap: 20rpx;
}

.tech-avatar {
  position: relative;
  flex-shrink: 0;
}

.status-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4rpx solid #fff;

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

.tech-info {
  flex: 1;
  min-width: 0;
}

.tech-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.tech-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.tech-badges {
  display: flex;
  gap: 8rpx;
}

.tech-detail {
  display: flex;
  gap: 20rpx;
  margin-bottom: 8rpx;
}

.detail-item {
  font-size: 24rpx;
  color: #666;
}

.tech-specialty {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.specialty-text {
  font-size: 24rpx;
  color: #666;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tech-stats {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding-top: 12rpx;
  border-top: 1rpx solid #f0f0f0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.stat-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 20rpx;
  color: #999;
}

.stat-divider {
  width: 1rpx;
  height: 40rpx;
  background: #f0f0f0;
}

.pagination {
  margin-top: 20rpx;
  padding: 20rpx 0;
}
</style>
