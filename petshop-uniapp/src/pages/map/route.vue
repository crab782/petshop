<template>
  <view class="route-page">
    <!-- 起点终点输入 -->
    <view class="input-section">
      <view class="location-input">
        <view class="input-icon start">🟢</view>
        <view class="input-content">
          <text class="input-label">起点</text>
          <input
            v-model="origin.name"
            type="text"
            placeholder="输入起点位置"
            placeholder-class="placeholder"
            @focus="showOriginSearch = true"
            @blur="delayHideSearch"
          />
        </view>
        <view v-if="origin.name" class="clear-btn" @click="clearOrigin">✕</view>
      </view>

      <view class="location-input">
        <view class="input-icon end">🔴</view>
        <view class="input-content">
          <text class="input-label">终点</text>
          <input
            v-model="destination.name"
            type="text"
            placeholder="输入终点位置"
            placeholder-class="placeholder"
            @focus="showDestinationSearch = true"
            @blur="delayHideSearch"
          />
        </view>
        <view v-if="destination.name" class="clear-btn" @click="clearDestination">✕</view>
      </view>

      <button class="plan-btn" @click="planRoute">开始规划</button>
    </view>

    <!-- 交通方式选择 -->
    <view class="transport-mode">
      <scroll-view scroll-x class="scroll-view">
        <view class="mode-list">
          <view
            v-for="mode in modeOptions"
            :key="mode.value"
            :class="['mode-item', currentMode === mode.value ? 'active' : '']"
            @click="handleModeChange(mode.value)"
          >
            <text class="mode-icon">{{ mode.icon }}</text>
            <text class="mode-text">{{ mode.label }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 地图 -->
    <view class="map-section">
      <map
        id="map"
        class="map"
        :latitude="mapCenter.latitude"
        :longitude="mapCenter.longitude"
        :scale="mapScale"
        :markers="markers"
        :polyline="polyline"
        show-location
        @updated="onMapUpdated"
      />
    </view>

    <!-- 路线信息 -->
    <view v-if="routeInfo" class="route-info-section">
      <view class="route-summary">
        <view class="summary-item">
          <text class="summary-icon">📏</text>
          <text class="summary-value">{{ formatDistance(routeInfo.distance) }}</text>
          <text class="summary-label">距离</text>
        </view>
        <view class="summary-item">
          <text class="summary-icon">⏰</text>
          <text class="summary-value">{{ formatDuration(routeInfo.duration) }}</text>
          <text class="summary-label">预计时间</text>
        </view>
        <view v-if="routeInfo.taxiFare" class="summary-item">
          <text class="summary-icon">💰</text>
          <text class="summary-value">¥{{ routeInfo.taxiFare.min }}-{{ routeInfo.taxiFare.max }}</text>
          <text class="summary-label">打车费</text>
        </view>
      </view>

      <view class="route-steps">
        <view class="steps-title">📍 路线详情</view>
        <view class="steps-list">
          <view
            v-for="(step, index) in routeInfo.steps"
            :key="index"
            class="step-item"
          >
            <view class="step-index">{{ index + 1 }}</view>
            <view class="step-content">
              <text class="step-instruction">{{ step.instruction }}</text>
              <view class="step-meta">
                <text class="step-distance">{{ formatDistance(step.distance) }}</text>
                <text class="step-duration">{{ formatDuration(step.duration) }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="route-actions">
        <button class="action-btn navigate" @click="startNavigation">开始导航</button>
        <button class="action-btn share" @click="shareRoute">分享路线</button>
      </view>
    </view>

    <!-- 搜索建议弹窗 -->
    <view v-if="showSearch" class="search-popup" @click="hideSearch">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <text class="popup-title">搜索位置</text>
          <view class="popup-close" @click="hideSearch">✕</view>
        </view>
        <view class="search-input-wrapper">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="输入地点名称"
            placeholder-class="placeholder"
            @confirm="handleSearchConfirm"
          />
          <button class="search-confirm-btn" @click="handleSearchConfirm">搜索</button>
        </view>
        <view v-if="searchResults.length > 0" class="search-results">
          <view
            v-for="(result, index) in searchResults"
            :key="index"
            class="search-result-item"
            @click="selectSearchResult(result, isOriginSearch ? 'origin' : 'destination')"
          >
            <text class="result-name">{{ result.name }}</text>
            <text class="result-address">{{ result.address }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  getRoute,
  searchLocation,
  type Location,
  type TransportMode,
  type RouteInfo,
  type SearchResult
} from '@/api/map'

// 获取参数
const query = ref<any>({})
onLoad((options) => {
  query.value = options
  if (options.latitude && options.longitude) {
    destination.value = {
      latitude: parseFloat(options.latitude),
      longitude: parseFloat(options.longitude),
      name: options.name || '目的地'
    }
  }
})

// 起点
const origin = ref<Location & { name?: string }>({
  latitude: 39.908823,
  longitude: 116.39747,
  name: '我的位置'
})

// 终点
const destination = ref<Location & { name?: string }>({
  latitude: 0,
  longitude: 0,
  name: ''
})

// 当前交通方式
const currentMode = ref<TransportMode>('driving')

// 地图中心
const mapCenter = ref<Location>({
  latitude: 39.908823,
  longitude: 116.39747
})

// 地图缩放
const mapScale = ref(15)

// 地图标记
const markers = ref<any[]>([])

// 路线
const polyline = ref<any[]>([])

// 路线信息
const routeInfo = ref<RouteInfo | null>(null)

// 搜索相关
const showOriginSearch = ref(false)
const showDestinationSearch = ref(false)
const showSearch = ref(false)
const isOriginSearch = ref(true)
const searchKeyword = ref('')
const searchResults = ref<SearchResult[]>([])

// 搜索隐藏定时器
let hideTimer: any = null

// 交通方式选项
const modeOptions = [
  { label: '驾车', value: 'driving', icon: '🚗' },
  { label: '公交', value: 'transit', icon: '🚌' },
  { label: '步行', value: 'walking', icon: '🚶' },
  { label: '骑行', value: 'cycling', icon: '🚴' }
]

/**
 * 清除起点
 */
const clearOrigin = () => {
  origin.value.name = ''
}

/**
 * 清除终点
 */
const clearDestination = () => {
  destination.value.name = ''
}

/**
 * 延迟隐藏搜索
 */
const delayHideSearch = () => {
  hideTimer = setTimeout(() => {
    showOriginSearch.value = false
    showDestinationSearch.value = false
  }, 300)
}

/**
 * 隐藏搜索
 */
const hideSearch = () => {
  showSearch.value = false
}

/**
 * 交通方式切换
 */
const handleModeChange = (mode: TransportMode) => {
  currentMode.value = mode
  if (origin.value.latitude && destination.value.latitude) {
    planRoute()
  }
}

/**
 * 规划路线
 */
const planRoute = async () => {
  if (!origin.value.latitude || !destination.value.latitude) {
    uni.showToast({
      title: '请输入起点和终点',
      icon: 'none'
    })
    return
  }

  try {
    const res = await getRoute(
      { latitude: origin.value.latitude, longitude: origin.value.longitude },
      { latitude: destination.value.latitude, longitude: destination.value.longitude },
      currentMode.value
    )

    routeInfo.value = res

    // 更新地图中心
    mapCenter.value = {
      latitude: (origin.value.latitude + destination.value.latitude) / 2,
      longitude: (origin.value.longitude + destination.value.longitude) / 2
    }

    // 更新标记
    markers.value = [
      {
        id: 0,
        latitude: origin.value.latitude,
        longitude: origin.value.longitude,
        iconPath: '/static/map/marker-start.png',
        width: 40,
        height: 40,
        callout: {
          content: origin.value.name || '起点',
          display: 'ALWAYS'
        }
      },
      {
        id: 1,
        latitude: destination.value.latitude,
        longitude: destination.value.longitude,
        iconPath: '/static/map/marker-end.png',
        width: 40,
        height: 40,
        callout: {
          content: destination.value.name || '终点',
          display: 'ALWAYS'
        }
      }
    ]

    // 更新路线
    if (res.polyline && res.polyline.length > 0) {
      polyline.value = [
        {
          points: res.polyline.map((p: Location) => ({
            latitude: p.latitude,
            longitude: p.longitude
          })),
          color: '#1989faAA',
          width: 8
        }
      ]
    }

    // 调整缩放
    mapScale.value = 14
  } catch (error) {
    console.error('规划路线失败:', error)
    uni.showToast({
      title: '规划失败',
      icon: 'none'
    })
  }
}

/**
 * 地图更新
 */
const onMapUpdated = () => {
  console.log('地图已更新')
}

/**
 * 格式化距离
 */
const formatDistance = (distance: number) => {
  if (distance < 1000) {
    return `${Math.round(distance)}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

/**
 * 格式化时间
 */
const formatDuration = (duration: number) => {
  const hours = Math.floor(duration / 3600)
  const minutes = Math.floor((duration % 3600) / 60)

  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else {
    return `${minutes}分钟`
  }
}

/**
 * 开始导航
 */
const startNavigation = () => {
  if (!destination.value.latitude) return

  uni.openLocation({
    latitude: destination.value.latitude,
    longitude: destination.value.longitude,
    name: destination.value.name || '目的地',
    address: destination.value.name || ''
  })
}

/**
 * 分享路线
 */
const shareRoute = () => {
  uni.showShareMenu({
    withShareTicket: true
  })
}

/**
 * 处理搜索确认
 */
const handleSearchConfirm = async () => {
  if (!searchKeyword.value) return

  try {
    const res = await searchLocation(searchKeyword.value, {
      latitude: origin.value.latitude,
      longitude: origin.value.longitude
    })
    searchResults.value = res
  } catch (error) {
    console.error('搜索失败:', error)
  }
}

/**
 * 选择搜索结果
 */
const selectSearchResult = (result: SearchResult, type: 'origin' | 'destination') => {
  if (type === 'origin') {
    origin.value = {
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.name
    }
  } else {
    destination.value = {
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.name
    }
  }

  showSearch.value = false
  searchKeyword.value = ''
  searchResults.value = []

  // 自动规划路线
  if (
    (type === 'origin' && destination.value.latitude) ||
    (type === 'destination' && origin.value.latitude)
  ) {
    setTimeout(() => {
      planRoute()
    }, 300)
  }
}

// 监听搜索显示
const showSearchComputed = computed({
  get: () => showSearch.value,
  set: (val) => {
    showSearch.value = val
  }
})

// 监听起点/终点搜索
const handleOriginSearchFocus = () => {
  isOriginSearch.value = true
  showSearch.value = true
}

const handleDestinationSearchFocus = () => {
  isOriginSearch.value = false
  showSearch.value = true
}

// 页面加载
onMounted(() => {
  // 获取当前位置
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      origin.value.latitude = res.latitude
      origin.value.longitude = res.longitude
      mapCenter.value.latitude = res.latitude
      mapCenter.value.longitude = res.longitude
    }
  })
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '路线规划',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.route-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

// 输入区域
.input-section {
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .location-input {
    display: flex;
    align-items: center;
    height: 80rpx;
    padding: 0 24rpx;
    margin-bottom: 16rpx;
    background-color: #f5f5f5;
    border-radius: 40rpx;

    .input-icon {
      width: 40rpx;
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      margin-right: 16rpx;

      &.start {
        background-color: #07c160;
        border-radius: 50%;
      }

      &.end {
        background-color: #ff4400;
        border-radius: 50%;
      }
    }

    .input-content {
      flex: 1;
      display: flex;
      flex-direction: column;

      .input-label {
        font-size: 24rpx;
        color: #999;
        margin-bottom: 4rpx;
      }

      input {
        font-size: 28rpx;
        color: #333;
      }

      .placeholder {
        color: #999;
      }
    }

    .clear-btn {
      width: 40rpx;
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #999;
      font-size: 32rpx;
    }
  }

  .plan-btn {
    width: 100%;
    height: 80rpx;
    line-height: 80rpx;
    font-size: 32rpx;
    color: #fff;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 40rpx;
    border: none;
  }
}

// 交通方式
.transport-mode {
  padding: 16rpx 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .scroll-view {
    white-space: nowrap;
  }

  .mode-list {
    display: inline-flex;

    .mode-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16rpx 32rpx;
      margin-right: 16rpx;
      background-color: #f5f5f5;
      border-radius: 16rpx;
      transition: all 0.3s;

      &.active {
        background-color: #1989fa;

        .mode-icon,
        .mode-text {
          color: #fff;
        }
      }

      &:last-child {
        margin-right: 0;
      }

      .mode-icon {
        font-size: 40rpx;
        margin-bottom: 8rpx;
      }

      .mode-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

// 地图区域
.map-section {
  flex: 1;
  background-color: #fff;

  .map {
    width: 100%;
    height: 100%;
  }
}

// 路线信息
.route-info-section {
  background-color: #fff;
  border-top: 1rpx solid #eee;
  max-height: 50vh;
  display: flex;
  flex-direction: column;

  .route-summary {
    display: flex;
    justify-content: space-around;
    padding: 32rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .summary-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .summary-icon {
        font-size: 32rpx;
        margin-bottom: 8rpx;
      }

      .summary-value {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 4rpx;
      }

      .summary-label {
        font-size: 24rpx;
        color: #999;
      }
    }
  }

  .route-steps {
    flex: 1;
    overflow: hidden;
    padding: 24rpx;

    .steps-title {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 20rpx;
    }

    .steps-list {
      max-height: 300rpx;
      overflow-y: auto;

      .step-item {
        display: flex;
        align-items: flex-start;
        padding: 16rpx 0;
        border-bottom: 1rpx solid #f5f5f5;

        &:last-child {
          border-bottom: none;
        }

        .step-index {
          width: 40rpx;
          height: 40rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #1989fa;
          color: #fff;
          font-size: 24rpx;
          font-weight: bold;
          border-radius: 50%;
          margin-right: 16rpx;
          flex-shrink: 0;
        }

        .step-content {
          flex: 1;

          .step-instruction {
            display: block;
            font-size: 28rpx;
            color: #333;
            margin-bottom: 8rpx;
            line-height: 1.4;
          }

          .step-meta {
            display: flex;
            gap: 20rpx;
            font-size: 24rpx;
            color: #999;

            .step-distance,
            .step-duration {
              display: flex;
              align-items: center;
            }
          }
        }
      }
    }
  }

  .route-actions {
    display: flex;
    gap: 20rpx;
    padding: 24rpx;
    border-top: 1rpx solid #f5f5f5;

    .action-btn {
      flex: 1;
      height: 80rpx;
      line-height: 80rpx;
      font-size: 32rpx;
      color: #fff;
      border-radius: 40rpx;
      border: none;

      &.navigate {
        background-color: #1989fa;
      }

      &.share {
        background-color: #07c160;
      }
    }
  }
}

// 搜索弹窗
.search-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  padding-top: 100rpx;

  .popup-content {
    width: 100%;
    margin: 0 20rpx;
    background-color: #fff;
    border-radius: 16rpx;
    overflow: hidden;

    .popup-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx;
      border-bottom: 1rpx solid #f5f5f5;

      .popup-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }

      .popup-close {
        width: 60rpx;
        height: 60rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #999;
        font-size: 40rpx;
      }
    }

    .search-input-wrapper {
      display: flex;
      align-items: center;
      padding: 20rpx;
      gap: 16rpx;

      input {
        flex: 1;
        height: 72rpx;
        padding: 0 24rpx;
        background-color: #f5f5f5;
        border-radius: 36rpx;
        font-size: 28rpx;
      }

      .search-confirm-btn {
        padding: 0 32rpx;
        height: 72rpx;
        line-height: 72rpx;
        font-size: 28rpx;
        color: #fff;
        background-color: #1989fa;
        border-radius: 36rpx;
        border: none;
      }
    }

    .search-results {
      max-height: 600rpx;
      overflow-y: auto;

      .search-result-item {
        padding: 24rpx;
        border-bottom: 1rpx solid #f5f5f5;

        .result-name {
          display: block;
          font-size: 28rpx;
          font-weight: bold;
          color: #333;
          margin-bottom: 8rpx;
        }

        .result-address {
          display: block;
          font-size: 26rpx;
          color: #999;
        }
      }
    }
  }
}
</style>
