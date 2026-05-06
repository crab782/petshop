<template>
  <view class="page">
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <view class="filter-item" @click="showTypeFilter = true">
        <text class="filter-label">品种</text>
        <text class="filter-value">{{ typeFilterText }}</text>
        <text class="filter-arrow">›</text>
      </view>
      <view class="filter-item" @click="showGenderFilter = true">
        <text class="filter-label">性别</text>
        <text class="filter-value">{{ genderFilterText }}</text>
        <text class="filter-arrow">›</text>
      </view>
      <view class="filter-item" @click="showAgeFilter = true">
        <text class="filter-label">年龄</text>
        <text class="filter-value">{{ ageFilterText }}</text>
        <text class="filter-arrow">›</text>
      </view>
      <view class="filter-item reset" @click="resetFilters">
        <text class="filter-label">重置</text>
      </view>
    </view>

    <!-- 宠物列表 -->
    <scroll-view
      class="pet-list"
      scroll-y
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && petList.length === 0" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="petList.length === 0" class="empty-container">
        <text class="empty-icon">🐾</text>
        <text class="empty-text">暂无可领养宠物</text>
      </view>

      <view v-else class="list-content">
        <view
          v-for="pet in petList"
          :key="pet.id"
          class="pet-card"
          @click="goToDetail(pet.id)"
        >
          <view class="pet-image-wrapper">
            <image
              class="pet-image"
              :src="pet.image || getDefaultPetImage(pet.type)"
              mode="aspectFill"
              lazy-load
            />
            <view class="status-tag" :class="pet.status">
              {{ getStatusText(pet.status) }}
            </view>
          </view>

          <view class="pet-info">
            <view class="pet-header">
              <text class="pet-name">{{ pet.name }}</text>
              <view class="gender-tag" :class="pet.gender">
                {{ getGenderText(pet.gender) }}
              </view>
            </view>

            <text class="pet-breed">{{ pet.breed }}</text>

            <view class="pet-meta">
              <view class="meta-item">
                <text class="meta-icon">📅</text>
                <text class="meta-text">{{ pet.age }}岁</text>
              </view>
              <view class="meta-item">
                <text class="meta-icon">📍</text>
                <text class="meta-text">{{ pet.location }}</text>
              </view>
            </view>

            <view class="pet-tags">
              <view class="tag" :class="pet.sterilized ? 'success' : 'info'">
                {{ pet.sterilized ? '已绝育' : '未绝育' }}
              </view>
              <view class="tag success">已疫苗</view>
            </view>

            <text class="pet-description">{{ pet.description }}</text>
          </view>
        </view>

        <view v-if="loadingMore" class="loading-more">
          <text class="loading-text">加载中...</text>
        </view>

        <view v-if="noMore" class="no-more">
          <text class="no-more-text">没有更多了</text>
        </view>
      </view>
    </scroll-view>

    <!-- 品种筛选 -->
    <view v-if="showTypeFilter" class="filter-popup" @click="showTypeFilter = false">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <text class="popup-title">选择品种</text>
          <text class="popup-close" @click="showTypeFilter = false">✕</text>
        </view>
        <view class="popup-options">
          <view
            v-for="item in typeOptions"
            :key="item.value"
            class="option-item"
            :class="{ active: filters.type === item.value }"
            @click="selectType(item.value)"
          >
            <text class="option-icon">{{ item.icon }}</text>
            <text class="option-label">{{ item.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 性别筛选 -->
    <view v-if="showGenderFilter" class="filter-popup" @click="showGenderFilter = false">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <text class="popup-title">选择性别</text>
          <text class="popup-close" @click="showGenderFilter = false">✕</text>
        </view>
        <view class="popup-options">
          <view
            v-for="item in genderOptions"
            :key="item.value"
            class="option-item"
            :class="{ active: filters.gender === item.value }"
            @click="selectGender(item.value)"
          >
            <text class="option-label">{{ item.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 年龄筛选 -->
    <view v-if="showAgeFilter" class="filter-popup" @click="showAgeFilter = false">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <text class="popup-title">选择年龄范围</text>
          <text class="popup-close" @click="showAgeFilter = false">✕</text>
        </view>
        <view class="popup-options">
          <view
            v-for="item in ageOptions"
            :key="item.value"
            class="option-item"
            :class="{ active: filters.ageRange === item.value }"
            @click="selectAgeRange(item.value)"
          >
            <text class="option-label">{{ item.label }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAdoptionList, type AdoptionPet } from '@/api/adoption'

/**
 * 筛选选项定义
 */
const typeOptions = [
  { value: '', label: '全部', icon: '🐾' },
  { value: 'cat', label: '猫', icon: '🐱' },
  { value: 'dog', label: '狗', icon: '🐶' },
  { value: 'other', label: '其他', icon: '🐹' }
]

const genderOptions = [
  { value: '', label: '全部' },
  { value: 'male', label: '公' },
  { value: 'female', label: '母' }
]

const ageOptions = [
  { value: '', label: '全部' },
  { value: '0-1', label: '0-1 岁 (幼年)' },
  { value: '1-3', label: '1-3 岁 (青年)' },
  { value: '3-7', label: '3-7 岁 (成年)' },
  { value: '7+', label: '7 岁以上 (老年)' }
]

/**
 * 响应式数据
 */
const petList = ref<AdoptionPet[]>([])
const loading = ref(false)
const refreshing = ref(false)
const loadingMore = ref(false)
const noMore = ref(false)
const currentPage = ref(1)
const pageSize = 10

const showTypeFilter = ref(false)
const showGenderFilter = ref(false)
const showAgeFilter = ref(false)

const filters = ref({
  type: '',
  gender: '',
  ageRange: ''
})

/**
 * 计算筛选显示文本
 */
const typeFilterText = computed(() => {
  const option = typeOptions.find(item => item.value === filters.value.type)
  return option?.label || '全部'
})

const genderFilterText = computed(() => {
  const option = genderOptions.find(item => item.value === filters.value.gender)
  return option?.label || '全部'
})

const ageFilterText = computed(() => {
  const option = ageOptions.find(item => item.value === filters.value.ageRange)
  return option?.label || '全部'
})

/**
 * 获取默认宠物图片
 */
const getDefaultPetImage = (type: string): string => {
  const images: Record<string, string> = {
    cat: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300',
    dog: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300',
    other: 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=300'
  }
  return images[type] || images.other
}

/**
 * 获取状态文本
 */
const getStatusText = (status: string): string => {
  const texts: Record<string, string> = {
    available: '可领养',
    pending: '审核中',
    adopted: '已领养'
  }
  return texts[status] || status
}

/**
 * 获取性别文本
 */
const getGenderText = (gender: string): string => {
  return gender === 'male' ? '公' : '母'
}

/**
 * 获取年龄范围
 */
const getAgeRange = (ageRange: string): { minAge?: number; maxAge?: number } => {
  switch (ageRange) {
    case '0-1':
      return { minAge: 0, maxAge: 1 }
    case '1-3':
      return { minAge: 1, maxAge: 3 }
    case '3-7':
      return { minAge: 3, maxAge: 7 }
    case '7+':
      return { minAge: 7 }
    default:
      return {}
  }
}

/**
 * 加载宠物列表
 */
const loadPetList = async (isRefresh = false) => {
  if (isRefresh) {
    refreshing.value = true
  } else {
    loading.value = true
  }

  try {
    const ageRange = getAgeRange(filters.value.ageRange)
    const params = {
      type: filters.value.type || undefined,
      gender: filters.value.gender || undefined,
      minAge: ageRange.minAge,
      maxAge: ageRange.maxAge,
      page: currentPage.value,
      pageSize
    }

    const res = await getAdoptionList(params)
    
    if (isRefresh) {
      petList.value = res.list
    } else {
      petList.value = [...petList.value, ...res.list]
    }

    noMore.value = petList.value.length >= res.total
  } catch (error) {
    console.error('获取领养列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
    loadingMore.value = false
  }
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  currentPage.value = 1
  noMore.value = false
  loadPetList(true)
}

/**
 * 上拉加载更多
 */
const loadMore = () => {
  if (noMore.value || loadingMore.value) return
  currentPage.value++
  loadingMore.value = true
  loadPetList()
}

/**
 * 选择品种
 */
const selectType = (value: string) => {
  filters.value.type = value
  showTypeFilter.value = false
  onRefresh()
}

/**
 * 选择性别
 */
const selectGender = (value: string) => {
  filters.value.gender = value
  showGenderFilter.value = false
  onRefresh()
}

/**
 * 选择年龄范围
 */
const selectAgeRange = (value: string) => {
  filters.value.ageRange = value
  showAgeFilter.value = false
  onRefresh()
}

/**
 * 重置筛选
 */
const resetFilters = () => {
  filters.value = {
    type: '',
    gender: '',
    ageRange: ''
  }
  onRefresh()
}

/**
 * 跳转详情页
 */
const goToDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/adoption/detail?id=${id}`
  })
}

/**
 * 初始化加载
 */
onMounted(() => {
  loadPetList()
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
}

.filter-item {
  display: flex;
  align-items: center;
  margin-right: 32rpx;
  padding: 12rpx 0;
  
  &.reset {
    margin-left: auto;
  }
}

.filter-label {
  font-size: 26rpx;
  color: #999999;
  margin-right: 8rpx;
}

.filter-value {
  font-size: 26rpx;
  color: #333333;
  font-weight: 500;
}

.filter-arrow {
  font-size: 26rpx;
  color: #cccccc;
  margin-left: 4rpx;
}

/* 宠物列表 */
.pet-list {
  flex: 1;
  padding: 24rpx;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 宠物卡片 */
.pet-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.pet-image-wrapper {
  position: relative;
  width: 100%;
  height: 400rpx;
}

.pet-image {
  width: 100%;
  height: 100%;
}

.status-tag {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
  color: #ffffff;
  background-color: rgba(0, 0, 0, 0.6);
  
  &.available {
    background-color: #07c160;
  }
  
  &.pending {
    background-color: #faad14;
  }
  
  &.adopted {
    background-color: #999999;
  }
}

.pet-info {
  padding: 24rpx;
}

.pet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.pet-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.gender-tag {
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  
  &.male {
    background-color: #e3f2fd;
    color: #2196f3;
  }
  
  &.female {
    background-color: #fce4ec;
    color: #e91e63;
  }
}

.pet-breed {
  display: block;
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 16rpx;
}

.pet-meta {
  display: flex;
  gap: 24rpx;
  margin-bottom: 16rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-icon {
  font-size: 24rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #666666;
}

.pet-tags {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.tag {
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  
  &.success {
    background-color: #e8f5e9;
    color: #4caf50;
  }
  
  &.info {
    background-color: #f5f5f5;
    color: #999999;
  }
}

.pet-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
}

/* 加载更多 */
.loading-more,
.no-more {
  display: flex;
  justify-content: center;
  padding: 32rpx;
}

.no-more-text {
  font-size: 26rpx;
  color: #999999;
}

/* 筛选弹窗 */
.filter-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.popup-content {
  width: 100%;
  background-color: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 32rpx;
  max-height: 60vh;
  overflow-y: auto;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.popup-close {
  font-size: 40rpx;
  color: #999999;
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.popup-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24rpx;
}

.option-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 16rpx;
  transition: all 0.3s ease;
  
  &.active {
    background-color: #e8f5e9;
    border: 2rpx solid #07c160;
  }
}

.option-icon {
  font-size: 48rpx;
  margin-bottom: 12rpx;
}

.option-label {
  font-size: 26rpx;
  color: #333333;
}
</style>
