<template>
  <view class="service-list">
    <view class="search-bar">
      <van-search
        v-model="searchForm.keyword"
        placeholder="搜索服务名称"
        show-action
        @search="handleSearch"
        @clear="handleReset"
      >
        <template #action>
          <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
        </template>
      </van-search>
    </view>

    <view class="filter-bar">
      <van-dropdown-menu>
        <van-dropdown-item v-model="searchForm.category" :options="categoryOptions" @change="handleSearch" />
        <van-dropdown-item v-model="searchForm.status" :options="statusOptions" @change="handleSearch" />
      </van-dropdown-menu>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="services.length === 0" class="empty-state">
      <van-empty description="暂无服务数据" />
    </view>

    <view v-else class="service-list-container">
      <view v-for="item in services" :key="item.id" class="service-card" @click="handleEdit(item)">
        <view class="service-header">
          <image class="service-image" :src="item.image || '/static/default-service.png'" mode="aspectFill" />
          <view class="service-info">
            <text class="service-name">{{ item.name }}</text>
            <text class="service-desc">{{ item.description || '暂无描述' }}</text>
            <view class="service-meta">
              <text class="service-price">¥{{ item.price?.toFixed(2) }}</text>
              <text class="service-duration">{{ formatDuration(item.duration) }}</text>
            </view>
          </view>
        </view>
        <view class="service-footer">
          <view class="service-status">
            <van-switch v-model="item.status" size="40rpx" active-value="enabled" inactive-value="disabled" @change="handleStatusChange(item)" />
            <text :class="['status-text', item.status === 'enabled' ? 'enabled' : 'disabled']">
              {{ item.status === 'enabled' ? '已启用' : '已禁用' }}
            </text>
          </view>
          <view class="service-actions">
            <van-button size="small" type="primary" plain @click.stop="handleEdit(item)">编辑</van-button>
            <van-button size="small" type="danger" plain @click.stop="handleDelete(item)">删除</van-button>
          </view>
        </view>
      </view>
    </view>

    <view class="fab-btn" @click="handleAdd">
      <van-icon name="plus" size="48rpx" color="#fff" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Service {
  id: number
  name: string
  description?: string
  price: number
  duration: number
  category?: string
  image?: string
  status: string
}

const loading = ref(false)
const services = ref<Service[]>([])

const searchForm = ref({
  keyword: '',
  category: 'all',
  status: 'all'
})

const categoryOptions = [
  { text: '全部分类', value: 'all' },
  { text: '美容', value: '美容' },
  { text: '健康', value: '健康' },
  { text: '寄养', value: '寄养' },
  { text: '训练', value: '训练' }
]

const statusOptions = [
  { text: '全部状态', value: 'all' },
  { text: '已启用', value: 'enabled' },
  { text: '已禁用', value: 'disabled' }
]

const formatDuration = (minutes: number) => {
  if (!minutes) return '0分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const fetchServices = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    services.value = [
      { id: 1, name: '宠物美容', description: '专业宠物美容服务', price: 99, duration: 60, category: '美容', status: 'enabled' },
      { id: 2, name: '健康检查', description: '全面健康体检', price: 199, duration: 30, category: '健康', status: 'enabled' },
      { id: 3, name: '宠物寄养', description: '短期寄养服务', price: 50, duration: 1440, category: '寄养', status: 'enabled' },
      { id: 4, name: '行为训练', description: '专业行为矫正', price: 299, duration: 90, category: '训练', status: 'disabled' },
      { id: 5, name: '疫苗接种', description: '常规疫苗接种', price: 89, duration: 15, category: '健康', status: 'enabled' }
    ]
  } catch (error) {
    console.error('获取服务列表失败:', error)
    uni.showToast({ title: '获取服务列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchServices()
}

const handleReset = () => {
  searchForm.value = { keyword: '', category: 'all', status: 'all' }
  fetchServices()
}

const handleAdd = () => {
  uni.navigateTo({ url: '/pages/merchant/service/edit' })
}

const handleEdit = (item: Service) => {
  uni.navigateTo({ url: `/pages/merchant/service/edit?id=${item.id}` })
}

const handleDelete = (item: Service) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除服务"${item.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await new Promise(resolve => setTimeout(resolve, 500))
          services.value = services.value.filter(s => s.id !== item.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        } catch (error) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

const handleStatusChange = async (item: Service) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    uni.showToast({ title: item.status === 'enabled' ? '已启用' : '已禁用', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '状态更新失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchServices()
})
</script>

<style scoped lang="scss">
.service-list {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.search-bar {
  background: #fff;
  padding: 20rpx;
}

.filter-bar {
  background: #fff;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.service-list-container {
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.service-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
}

.service-header {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.service-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.service-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.service-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.service-desc {
  font-size: 24rpx;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.service-meta {
  display: flex;
  gap: 20rpx;
  margin-top: auto;
}

.service-price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ee0a24;
}

.service-duration {
  font-size: 24rpx;
  color: #999;
  align-self: flex-end;
}

.service-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.service-status {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.status-text {
  font-size: 24rpx;
  
  &.enabled { color: #07c160; }
  &.disabled { color: #999; }
}

.service-actions {
  display: flex;
  gap: 16rpx;
}

.fab-btn {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #07c160, #06ad56);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(7, 193, 96, 0.4);
}
</style>
