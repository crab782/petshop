<template>
  <view class="service-list-page">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-box">
        <input
          v-model="searchForm.keyword"
          class="search-input"
          placeholder="搜索服务名称"
          confirm-type="search"
          @confirm="handleSearch"
        />
        <text class="search-icon" @click="handleSearch">🔍</text>
      </view>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-bar">
      <scroll-view scroll-x class="filter-scroll">
        <view class="filter-options">
          <view
            :class="['filter-option', searchForm.category === 'all' ? 'active' : '']"
            @click="handleCategoryChange('all')"
          >
            全部分类
          </view>
          <view
            v-for="cat in categories"
            :key="cat.value"
            :class="['filter-option', searchForm.category === cat.value ? 'active' : '']"
            @click="handleCategoryChange(cat.value)"
          >
            {{ cat.label }}
          </view>
        </view>
      </scroll-view>
      <view class="status-filter">
        <view
          :class="['status-tab', searchForm.status === 'all' ? 'active' : '']"
          @click="handleStatusChange('all')"
        >
          全部
        </view>
        <view
          :class="['status-tab', searchForm.status === 'enabled' ? 'active' : '']"
          @click="handleStatusChange('enabled')"
        >
          已启用
        </view>
        <view
          :class="['status-tab', searchForm.status === 'disabled' ? 'active' : '']"
          @click="handleStatusChange('disabled')"
        >
          已禁用
        </view>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 空状态 -->
    <view v-else-if="!services.length" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无服务数据</text>
    </view>

    <!-- 服务列表 -->
    <view v-else class="service-container">
      <view
        v-for="item in services"
        :key="item.id"
        class="service-card"
        @click="handleEdit(item)"
      >
        <view class="service-header">
          <image
            v-if="item.images"
            class="service-image"
            :src="item.images.split(',')[0]"
            mode="aspectFill"
          />
          <view v-else class="service-image-placeholder">
            <text class="placeholder-icon">📷</text>
          </view>
          <view class="service-info">
            <text class="service-name">{{ item.name }}</text>
            <text class="service-desc">{{ item.description || '暂无描述' }}</text>
            <view class="service-meta">
              <text class="service-price">¥{{ item.price.toFixed(2) }}</text>
              <text class="service-duration">{{ formatDuration(item.duration) }}</text>
            </view>
          </view>
        </view>

        <view class="service-footer">
          <view class="service-tags">
            <view :class="['tag', getTypeClass(item.type)]">
              {{ getTypeLabel(item.type) }}
            </view>
            <view v-if="item.isPopular === 1" class="tag tag-hot">
              🔥 热门
            </view>
          </view>
          <view class="service-actions">
            <switch
              :checked="item.status === 1"
              color="#07c160"
              @change="handleStatusChangeSwitch(item, $event)"
            />
            <text :class="['status-text', item.status === 1 ? 'enabled' : 'disabled']">
              {{ item.status === 1 ? '已启用' : '已禁用' }}
            </text>
          </view>
        </view>

        <view class="card-actions">
          <button class="action-btn edit" @click.stop="handleEdit(item)">
            ✏️ 编辑
          </button>
          <button class="action-btn delete" @click.stop="handleDelete(item)">
            🗑️ 删除
          </button>
        </view>
      </view>
    </view>

    <!-- 添加按钮 -->
    <view class="fab-btn" @click="handleAdd">
      <text class="fab-icon">+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { ServiceItem, ServiceType } from '@/api/merchant-service-item'
import { getServiceItemList, deleteServiceItem, updateServiceItem, serviceCategories } from '@/api/merchant-service-item'

const loading = ref(false)
const services = ref<ServiceItem[]>([])

const searchForm = reactive({
  keyword: '',
  category: 'all' as string | ServiceType,
  status: 'all' as string
})

const categories = serviceCategories

const formatDuration = (minutes: number) => {
  if (!minutes) return '0 分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getTypeLabel = (type: ServiceType) => {
  const cat = categories.find(c => c.value === type)
  return cat ? cat.label : '其他服务'
}

const getTypeClass = (type: ServiceType) => {
  const map: Record<ServiceType, string> = {
    grooming: 'tag-blue',
    medical: 'tag-red',
    boarding: 'tag-yellow',
    training: 'tag-purple',
    transportation: 'tag-cyan',
    funeral: 'tag-gray',
    other: 'tag-green'
  }
  return map[type] || 'tag-gray'
}

const fetchServices = async () => {
  loading.value = true
  try {
    const params: any = {
      page: 1,
      size: 50
    }
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.category !== 'all') {
      params.type = searchForm.category
    }
    if (searchForm.status !== 'all') {
      params.status = searchForm.status === 'enabled' ? 1 : 0
    }

    const res = await getServiceItemList(params)
    services.value = res.list || []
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

const handleCategoryChange = (category: string) => {
  searchForm.category = category
  fetchServices()
}

const handleStatusChange = (status: string) => {
  searchForm.status = status
  fetchServices()
}

const handleAdd = () => {
  uni.navigateTo({ url: '/pages/merchant/service-item/edit' })
}

const handleEdit = (item: ServiceItem) => {
  uni.navigateTo({ url: `/pages/merchant/service-item/edit?id=${item.id}` })
}

const handleDelete = (item: ServiceItem) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除服务"${item.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteServiceItem(item.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
          fetchServices()
        } catch (error: any) {
          console.error('删除失败:', error)
          uni.showToast({ title: error.message || '删除失败', icon: 'none' })
        }
      }
    }
  })
}

const handleStatusChangeSwitch = async (item: ServiceItem, event: any) => {
  const newStatus = event.detail.value ? 1 : 0
  try {
    await updateServiceItem(item.id, { status: newStatus as 0 | 1 })
    item.status = newStatus as 0 | 1
    uni.showToast({ title: newStatus === 1 ? '已启用' : '已禁用', icon: 'success' })
  } catch (error: any) {
    console.error('状态更新失败:', error)
    uni.showToast({ title: '状态更新失败', icon: 'none' })
    item.status = newStatus === 1 ? 0 : 1
  }
}

onMounted(() => {
  fetchServices()
})
</script>

<style scoped lang="scss">
.service-list-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 140rpx;
}

.search-bar {
  background: #fff;
  padding: 20rpx;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 12rpx;
  padding: 16rpx 24rpx;
  gap: 12rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.search-icon {
  font-size: 32rpx;
}

.filter-bar {
  background: #fff;
  padding: 20rpx;
  margin-top: 1rpx;
}

.filter-scroll {
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.filter-options {
  display: flex;
  gap: 16rpx;
}

.filter-option {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
  font-size: 28rpx;
  color: #666;
  white-space: nowrap;

  &.active {
    background: #1989fa;
    color: #fff;
  }
}

.status-filter {
  display: flex;
  gap: 24rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.status-tab {
  font-size: 28rpx;
  color: #666;
  padding: 8rpx 0;
  position: relative;

  &.active {
    color: #1989fa;
    font-weight: 500;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 40rpx;
      height: 4rpx;
      background: #1989fa;
      border-radius: 2rpx;
    }
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.loading-text {
  color: #999;
  font-size: 28rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 0;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  color: #999;
  font-size: 28rpx;
}

.service-container {
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.service-card {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.service-header {
  display: flex;
  gap: 20rpx;
  padding: 24rpx;
}

.service-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  flex-shrink: 0;
}

.service-image-placeholder {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.placeholder-icon {
  font-size: 48rpx;
}

.service-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  min-width: 0;
}

.service-name {
  font-size: 30rpx;
  font-weight: 600;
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
  padding: 20rpx 24rpx;
  background: #fafafa;
  border-top: 1rpx solid #f0f0f0;
}

.service-tags {
  display: flex;
  gap: 12rpx;
}

.tag {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;

  &.tag-blue { background: #e3f2fd; color: #1976d2; }
  &.tag-red { background: #ffebee; color: #d32f2f; }
  &.tag-yellow { background: #fff3e0; color: #f57c00; }
  &.tag-purple { background: #f3e5f5; color: #7b1fa2; }
  &.tag-cyan { background: #e0f7fa; color: #0097a7; }
  &.tag-gray { background: #f5f5f5; color: #666; }
  &.tag-green { background: #e8f5e9; color: #388e3c; }
  &.tag-hot { background: linear-gradient(135deg, #ff6b6b, #ee0a24); color: #fff; }
}

.service-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.status-text {
  font-size: 24rpx;

  &.enabled { color: #07c160; }
  &.disabled { color: #999; }
}

.card-actions {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.action-btn {
  flex: 1;
  padding: 20rpx;
  font-size: 28rpx;
  border: none;
  background: #fff;

  &.edit {
    color: #1989fa;
    border-right: 1rpx solid #f0f0f0;
  }

  &.delete {
    color: #fa5151;
  }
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

.fab-icon {
  font-size: 64rpx;
  color: #fff;
  font-weight: 300;
}
</style>
