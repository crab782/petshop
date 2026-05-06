<template>
  <view class="customer-list-page">
    <view class="filter-card">
      <view class="search-box">
        <van-search
          v-model="searchKeyword"
          placeholder="搜索客户昵称或手机号"
          shape="round"
          @search="handleSearch"
        />
      </view>
      <view class="filter-buttons">
        <van-button
          v-for="item in levelOptions"
          :key="item.value"
          :type="customerLevel === item.value ? 'primary' : 'default'"
          size="small"
          plain
          @click="handleLevelChange(item.value)"
        >
          {{ item.label }}
        </van-button>
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!customerList.length" class="empty-state">
      <van-empty description="暂无客户数据" />
    </view>

    <view v-else class="customer-list">
      <view
        v-for="customer in customerList"
        :key="customer.id"
        class="customer-item"
        @click="handleCustomerClick(customer.id)"
      >
        <view class="customer-avatar">
          <van-image
            v-if="customer.avatar"
            :src="customer.avatar"
            width="100rpx"
            height="100rpx"
            round
          />
          <van-icon v-else name="user-o" size="100rpx" color="#ccc" />
        </view>
        <view class="customer-info">
          <view class="customer-header">
            <text class="customer-nickname">{{ customer.nickname }}</text>
            <van-tag :type="getLevelType(customer.level)" size="medium">
              {{ customer.levelName }}
            </van-tag>
          </view>
          <view class="customer-stats">
            <text class="stat-item">消费 {{ customer.consumptionCount }} 次</text>
            <text class="stat-divider">|</text>
            <text class="stat-item">总计 ¥{{ customer.totalConsumption.toFixed(2) }}</text>
          </view>
          <view class="customer-last-time" v-if="customer.lastConsumptionDate">
            最近消费：{{ formatDate(customer.lastConsumptionDate) }}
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
import type { Customer, CustomerListParams } from '@/api/merchant-crm'
import { getCustomerList } from '@/api/merchant-crm'

const loading = ref(false)
const searchKeyword = ref('')
const customerLevel = ref('')
const customerList = ref<Customer[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const levelOptions = [
  { label: '全部', value: '' },
  { label: '普通', value: 'normal' },
  { label: 'VIP', value: 'vip' },
  { label: 'SVIP', value: 'svip' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getLevelType = (level: string): 'default' | 'primary' | 'success' | 'warning' => {
  const typeMap: Record<string, 'default' | 'primary' | 'success' | 'warning'> = {
    normal: 'default',
    vip: 'primary',
    svip: 'warning'
  }
  return typeMap[level] || 'default'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchCustomerList = async () => {
  loading.value = true
  try {
    const params: CustomerListParams = {
      page: currentPage.value - 1,
      size: pageSize.value,
      keyword: searchKeyword.value || undefined,
      level: customerLevel.value || undefined
    }

    const res = await getCustomerList(params)
    customerList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取客户列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchCustomerList()
}

const handleLevelChange = (level: string) => {
  customerLevel.value = level
  currentPage.value = 1
  fetchCustomerList()
}

const handlePageChange = () => {
  fetchCustomerList()
}

const handleCustomerClick = (id: number) => {
  uni.navigateTo({
    url: `/pages/merchant/customer/detail?id=${id}`
  })
}

onMounted(() => {
  fetchCustomerList()
})
</script>

<style scoped lang="scss">
.customer-list-page {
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

.customer-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.customer-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.customer-avatar {
  flex-shrink: 0;
}

.customer-info {
  flex: 1;
  min-width: 0;
}

.customer-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.customer-nickname {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.customer-stats {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 8rpx;
}

.stat-item {
  font-size: 24rpx;
  color: #666;
}

.stat-divider {
  color: #ccc;
}

.customer-last-time {
  font-size: 22rpx;
  color: #999;
}

.pagination {
  margin-top: 20rpx;
  padding: 20rpx 0;
}
</style>
