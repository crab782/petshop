<template>
  <view class="breeding-list-page">
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <view
        v-for="status in statusOptions"
        :key="status.value"
        :class="['filter-item', currentStatus === status.value ? 'active' : '']"
        @click="handleStatusChange(status.value)"
      >
        {{ status.label }}
      </view>
    </view>

    <!-- 宠物类型筛选 -->
    <view class="pet-type-filter">
      <scroll-view scroll-x class="scroll-view">
        <view class="type-list">
          <view
            v-for="type in petTypeOptions"
            :key="type.value"
            :class="['type-item', currentPetType === type.value ? 'active' : '']"
            @click="handlePetTypeChange(type.value)"
          >
            {{ type.label }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 繁殖计划列表 -->
    <scroll-view
      scroll-y
      class="breeding-scroll"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="breedingList.length === 0" class="empty-state">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无繁殖计划</text>
      </view>

      <view v-else class="breeding-list">
        <view
          v-for="item in breedingList"
          :key="item.id"
          class="breeding-card"
          @click="goToDetail(item.id)"
        >
          <view class="card-header">
            <view class="pet-images">
              <image
                :src="item.fatherPet.coverImage"
                mode="aspectFill"
                class="pet-image father"
              />
              <view v-if="item.motherPet" class="pet-image-wrapper">
                <image
                  :src="item.motherPet.coverImage"
                  mode="aspectFill"
                  class="pet-image mother"
                />
              </view>
              <view v-else class="pet-image-wrapper empty">
                <text class="empty-icon">🔍</text>
              </view>
            </view>
            <view class="status-tag" :class="item.status">
              {{ getStatusText(item.status) }}
            </view>
          </view>

          <view class="card-body">
            <view class="title">{{ item.title }}</view>

            <view class="info-row">
              <text class="info-label">宠物类型:</text>
              <text class="info-value">{{ getPetTypeText(item.petType) }}</text>
            </view>

            <view class="info-row">
              <text class="info-label">父本:</text>
              <text class="info-value">{{ item.fatherPet.name }} ({{ item.fatherPet.breed }})</text>
            </view>

            <view v-if="item.motherPet" class="info-row">
              <text class="info-label">母本:</text>
              <text class="info-value">{{ item.motherPet.name }} ({{ item.motherPet.breed }})</text>
            </view>
            <view v-else class="info-row">
              <text class="info-label">母本:</text>
              <text class="info-value">待匹配</text>
            </view>

            <view class="stats-row">
              <view class="stat-item">
                <text class="stat-value">{{ item.expectedOffspring }}</text>
                <text class="stat-label">预期后代</text>
              </view>
              <view v-if="item.matchRate" class="stat-item">
                <text class="stat-value">{{ item.matchRate }}%</text>
                <text class="stat-label">匹配度</text>
              </view>
              <view class="stat-item">
                <text class="stat-value">¥{{ item.serviceFee }}</text>
                <text class="stat-label">服务费</text>
              </view>
            </view>

            <view v-if="item.status === 'pending'" class="resource-cost">
              <text class="cost-label">预计资源消耗:</text>
              <text class="cost-value">
                时间：{{ item.resourceCost.time }}天 | 
                费用：¥{{ item.resourceCost.money }} | 
                精力：{{ item.resourceCost.care }}点
              </text>
            </view>

            <view class="footer-row">
              <text class="date">{{ formatDate(item.createdAt) }}</text>
              <view v-if="item.geneticsPrediction" class="prediction-tag">
                🧬 已预测
              </view>
            </view>
          </view>
        </view>

        <!-- 加载更多 -->
        <view v-if="hasMore" class="load-more">
          <text class="loading-text">加载中...</text>
        </view>
        <view v-else-if="breedingList.length > 0" class="no-more">
          <text class="no-more-text">没有更多了</text>
        </view>
      </view>
    </scroll-view>

    <!-- 创建按钮 -->
    <view class="create-button-wrapper">
      <button class="create-button" @click="goToCreate">
        <text class="button-icon">+</text>
        <text class="button-text">创建计划</text>
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  getBreedingList,
  type BreedingPlan,
  type BreedingStatus,
  type PetType
} from '@/api/breeding'

// 当前筛选状态
const currentStatus = ref<BreedingStatus | ''>('')
const currentPetType = ref<PetType | ''>('')

// 分页参数
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 繁殖计划列表
const breedingList = ref<BreedingPlan[]>([])

// 加载状态
const loading = ref(false)
const refreshing = ref(false)
const hasMore = computed(() => breedingList.value.length < total.value)

// 状态选项
const statusOptions = [
  { label: '全部', value: '' },
  { label: '待匹配', value: 'pending' },
  { label: '匹配中', value: 'matching' },
  { label: '已匹配', value: 'matched' },
  { label: '怀孕中', value: 'pregnant' },
  { label: '已完成', value: 'completed' }
]

// 宠物类型选项
const petTypeOptions = [
  { label: '全部', value: '' },
  { label: '🐱 猫咪', value: 'cat' },
  { label: '🐶 狗狗', value: 'dog' },
  { label: '🐦 其他', value: 'other' }
]

/**
 * 加载繁殖计划列表
 */
const loadBreedingList = async (isRefresh = false) => {
  if (loading.value) return

  if (isRefresh) {
    refreshing.value = true
    page.value = 1
    breedingList.value = []
  } else {
    loading.value = true
  }

  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (currentStatus.value) params.status = currentStatus.value
    if (currentPetType.value) params.petType = currentPetType.value

    const res = await getBreedingList(params)
    total.value = res.total

    if (isRefresh) {
      breedingList.value = res.list
    } else {
      breedingList.value = [...breedingList.value, ...res.list]
    }
  } catch (error) {
    console.error('加载繁殖计划列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

/**
 * 状态筛选
 */
const handleStatusChange = (status: BreedingStatus | '') => {
  currentStatus.value = status
  loadBreedingList(true)
}

/**
 * 宠物类型筛选
 */
const handlePetTypeChange = (petType: PetType | '') => {
  currentPetType.value = petType
  loadBreedingList(true)
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadBreedingList(true)
}

/**
 * 加载更多
 */
const loadMore = () => {
  if (!hasMore.value || loading.value) return
  page.value++
  loadBreedingList()
}

/**
 * 跳转详情
 */
const goToDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/breeding/detail?id=${id}`
  })
}

/**
 * 跳转创建页面
 */
const goToCreate = () => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

/**
 * 获取状态文本
 */
const getStatusText = (status: BreedingStatus) => {
  const map: any = {
    pending: '待匹配',
    matching: '匹配中',
    matched: '已匹配',
    pregnant: '怀孕中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status]
}

/**
 * 获取宠物类型文本
 */
const getPetTypeText = (petType: PetType) => {
  const map: any = {
    cat: '🐱 猫咪',
    dog: '🐶 狗狗',
    other: '🐦 其他'
  }
  return map[petType]
}

/**
 * 格式化日期
 */
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 页面加载时获取数据
onMounted(() => {
  loadBreedingList()
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '繁殖服务',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.breeding-list-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

// 筛选栏
.filter-bar {
  display: flex;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .filter-item {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    margin: 0 8rpx;
    font-size: 28rpx;
    color: #666;
    background-color: #f5f5f5;
    border-radius: 24rpx;
    transition: all 0.3s;

    &.active {
      color: #fff;
      background-color: #1989fa;
    }
  }
}

// 宠物类型筛选
.pet-type-filter {
  padding: 16rpx 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .scroll-view {
    white-space: nowrap;
  }

  .type-list {
    display: inline-flex;

    .type-item {
      padding: 12rpx 24rpx;
      margin-right: 16rpx;
      font-size: 26rpx;
      color: #666;
      background-color: #f5f5f5;
      border-radius: 20rpx;
      transition: all 0.3s;

      &.active {
        color: #fff;
        background-color: #1989fa;
      }

      &:last-child {
        margin-right: 0;
      }
    }
  }
}

// 繁殖列表滚动区域
.breeding-scroll {
  flex: 1;
  overflow: hidden;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}

// 繁殖列表
.breeding-list {
  padding: 20rpx;
  padding-bottom: 160rpx;
}

// 繁殖卡片
.breeding-card {
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .card-header {
    position: relative;
    padding: 24rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

    .pet-images {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 40rpx;
      margin-bottom: 20rpx;

      .pet-image-wrapper {
        position: relative;
        width: 160rpx;
        height: 160rpx;
        border-radius: 50%;
        overflow: hidden;
        border: 4rpx solid rgba(255, 255, 255, 0.5);

        &.empty {
          display: flex;
          justify-content: center;
          align-items: center;
          background-color: rgba(255, 255, 255, 0.3);

          .empty-icon {
            font-size: 48rpx;
            color: rgba(255, 255, 255, 0.8);
          }
        }

        .pet-image {
          width: 100%;
          height: 100%;
        }
      }
    }

    .status-tag {
      position: absolute;
      top: 20rpx;
      right: 20rpx;
      padding: 8rpx 20rpx;
      font-size: 24rpx;
      color: #fff;
      background-color: rgba(0, 0, 0, 0.5);
      border-radius: 20rpx;

      &.pending {
        background-color: #ff976a;
      }

      &.matching {
        background-color: #1989fa;
      }

      &.matched {
        background-color: #07c160;
      }

      &.pregnant {
        background-color: #ff6b81;
      }

      &.completed {
        background-color: #52c41a;
      }

      &.cancelled {
        background-color: #999;
      }
    }
  }

  .card-body {
    padding: 24rpx;

    .title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 20rpx;
    }

    .info-row {
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;
      font-size: 26rpx;

      .info-label {
        color: #999;
        margin-right: 12rpx;
      }

      .info-value {
        color: #666;
      }
    }

    .stats-row {
      display: flex;
      justify-content: space-around;
      padding: 20rpx 0;
      margin-top: 16rpx;
      border-top: 1rpx solid #f5f5f5;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .stat-value {
          font-size: 32rpx;
          font-weight: bold;
          color: #1989fa;
          margin-bottom: 8rpx;
        }

        .stat-label {
          font-size: 24rpx;
          color: #999;
        }
      }
    }

    .resource-cost {
      padding: 16rpx;
      margin-top: 16rpx;
      background-color: #f5f5f5;
      border-radius: 12rpx;

      .cost-label {
        display: block;
        font-size: 24rpx;
        color: #999;
        margin-bottom: 8rpx;
      }

      .cost-value {
        font-size: 26rpx;
        color: #666;
      }
    }

    .footer-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16rpx;
      margin-top: 16rpx;
      border-top: 1rpx solid #f5f5f5;

      .date {
        font-size: 24rpx;
        color: #999;
      }

      .prediction-tag {
        padding: 6rpx 16rpx;
        font-size: 24rpx;
        color: #fff;
        background-color: #764ba2;
        border-radius: 16rpx;
      }
    }
  }
}

// 加载更多
.load-more {
  display: flex;
  justify-content: center;
  padding: 32rpx 0;

  .loading-text {
    font-size: 28rpx;
    color: #999;
  }
}

// 没有更多
.no-more {
  display: flex;
  justify-content: center;
  padding: 32rpx 0;

  .no-more-text {
    font-size: 28rpx;
    color: #999;
  }
}

// 创建按钮
.create-button-wrapper {
  position: fixed;
  bottom: 40rpx;
  right: 40rpx;
  z-index: 100;

  .create-button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 120rpx;
    height: 120rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    border: none;
    box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.4);

    .button-icon {
      font-size: 60rpx;
      color: #fff;
      margin-right: 0;
    }

    .button-text {
      display: none;
    }
  }
}
</style>
