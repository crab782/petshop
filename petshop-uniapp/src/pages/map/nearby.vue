<template>
  <view class="nearby-page">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input-wrapper">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          type="text"
          placeholder="搜索商家"
          placeholder-class="placeholder"
          @confirm="handleSearch"
        />
      </view>
      <button class="search-btn" @click="handleSearch">搜索</button>
    </view>

    <!-- 类型筛选 -->
    <view class="type-filter">
      <scroll-view scroll-x class="scroll-view">
        <view class="type-list">
          <view
            v-for="type in typeOptions"
            :key="type.value"
            :class="['type-item', currentType === type.value ? 'active' : '']"
            @click="handleTypeChange(type.value)"
          >
            {{ type.label }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 地图 -->
    <view class="map-section">
      <map
        id="map"
        class="map"
        :latitude="currentLocation.latitude"
        :longitude="currentLocation.longitude"
        :scale="15"
        :markers="markers"
        :polyline="polyline"
        show-location
        @markertap="onMarkerTap"
        @updated="onMapUpdated"
      >
        <!-- 定位按钮 -->
        <view class="map-control-btn" @click="relocate">
          <text class="control-icon">📍</text>
        </view>
      </map>
    </view>

    <!-- 商家列表 -->
    <view class="shop-list-section">
      <view class="list-header">
        <text class="list-title">附近商家 ({{ shopList.length }})</text>
        <view class="sort-btn">
          <text class="sort-text">距离优先</text>
        </view>
      </view>

      <scroll-view
        scroll-y
        class="shop-scroll"
        :refresher-enabled="true"
        :refresher-triggered="refreshing"
        @refresherrefresh="onRefresh"
        @scrolltolower="loadMore"
      >
        <view v-if="shopList.length === 0" class="empty-state">
          <text class="empty-icon">🏪</text>
          <text class="empty-text">暂无附近商家</text>
        </view>

        <view v-else class="shop-list">
          <view
            v-for="shop in shopList"
            :key="shop.id"
            class="shop-card"
            @click="goToShopDetail(shop.id)"
          >
            <image :src="shop.coverImage" mode="aspectFill" class="shop-cover" />
            <view class="shop-info">
              <view class="shop-header">
                <text class="shop-name">{{ shop.name }}</text>
                <view :class="['shop-status', shop.isOpen ? 'open' : 'closed']">
                  {{ shop.isOpen ? '营业中' : '休息中' }}
                </view>
              </view>

              <view class="shop-meta">
                <text class="shop-type">{{ getShopTypeText(shop.type) }}</text>
                <text class="shop-rating">
                  <text class="rating-icon">⭐</text>
                  {{ shop.rating.toFixed(1) }}
                </text>
                <text class="shop-reviews">({{ shop.reviewCount }}条评价)</text>
              </view>

              <view class="shop-address">
                <text class="address-icon">📍</text>
                <text class="address-text">{{ shop.address }}</text>
              </view>

              <view class="shop-footer">
                <text class="shop-distance">距离 {{ formatDistance(shop.distance || 0) }}</text>
                <text class="shop-price">{{ shop.priceRange }}</text>
              </view>

              <view class="shop-services">
                <text
                  v-for="(service, index) in shop.services.slice(0, 3)"
                  :key="index"
                  class="service-tag"
                >
                  {{ service }}
                </text>
              </view>
            </view>
          </view>

          <!-- 加载更多 -->
          <view v-if="hasMore" class="load-more">
            <text class="loading-text">加载中...</text>
          </view>
          <view v-else-if="shopList.length > 0" class="no-more">
            <text class="no-more-text">没有更多了</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 商家详情弹窗 -->
    <view v-if="selectedShop" class="shop-detail-popup" @click="closeShopDetail">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <image :src="selectedShop.coverImage" mode="aspectFill" class="popup-cover" />
          <view class="popup-close" @click="closeShopDetail">✕</view>
        </view>
        <view class="popup-body">
          <text class="popup-name">{{ selectedShop.name }}</text>
          <view class="popup-meta">
            <text class="popup-type">{{ getShopTypeText(selectedShop.type) }}</text>
            <text class="popup-rating">
              ⭐ {{ selectedShop.rating.toFixed(1) }}
            </text>
          </view>
          <text class="popup-address">📍 {{ selectedShop.address }}</text>
          <text class="popup-distance">距离 {{ formatDistance(selectedShop.distance || 0) }}</text>
          <view class="popup-actions">
            <button class="action-btn route" @click="goToRoute">导航</button>
            <button class="action-btn call" @click="callShop">电话</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  getNearbyShops,
  getShopDetail,
  type ShopLocation,
  type ShopType,
  type Location
} from '@/api/map'

// 当前位置
const currentLocation = ref<Location>({
  latitude: 39.908823,
  longitude: 116.39747
})

// 搜索关键词
const keyword = ref('')

// 当前类型
const currentType = ref<ShopType | ''>('')

// 分页参数
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

// 商家列表
const shopList = ref<ShopLocation[]>([])

// 加载状态
const loading = ref(false)
const refreshing = ref(false)
const hasMore = computed(() => shopList.value.length < total.value)

// 地图标记
const markers = ref<any[]>([])

// 选中的商家
const selectedShop = ref<ShopLocation | null>(null)

// 类型选项
const typeOptions = [
  { label: '全部', value: '' },
  { label: '🏪 宠物店', value: 'pet_shop' },
  { label: '🏥 医院', value: 'hospital' },
  { label: '✂️ 美容', value: 'grooming' },
  { label: '🎓 训练', value: 'training' },
  { label: '🏨 寄养', value: 'hotel' },
  { label: '🐾 繁殖', value: 'breeding' }
]

/**
 * 获取位置
 */
const getLocation = () => {
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      currentLocation.value = {
        latitude: res.latitude,
        longitude: res.longitude
      }
      loadNearbyShops(true)
    },
    fail: () => {
      uni.showToast({
        title: '定位失败',
        icon: 'none'
      })
    }
  })
}

/**
 * 加载附近商家
 */
const loadNearbyShops = async (isRefresh = false) => {
  if (loading.value) return

  if (isRefresh) {
    refreshing.value = true
    page.value = 1
    shopList.value = []
  } else {
    loading.value = true
  }

  try {
    const params: any = {
      latitude: currentLocation.value.latitude,
      longitude: currentLocation.value.longitude,
      page: page.value,
      pageSize: pageSize.value
    }

    if (currentType.value) params.type = currentType.value
    if (keyword.value) params.keyword = keyword.value

    const res = await getNearbyShops(params)
    total.value = res.total

    if (isRefresh) {
      shopList.value = res.list
    } else {
      shopList.value = [...shopList.value, ...res.list]
    }

    // 更新地图标记
    updateMarkers(res.list)
  } catch (error) {
    console.error('加载附近商家失败:', error)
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
 * 更新地图标记
 */
const updateMarkers = (shops: ShopLocation[]) => {
  markers.value = shops.map((shop, index) => ({
    id: index,
    latitude: shop.latitude,
    longitude: shop.longitude,
    iconPath: '/static/map/marker.png',
    width: 30,
    height: 30,
    callout: {
      content: shop.name,
      display: 'ALWAYS',
      padding: 10,
      borderRadius: 5,
      bgColor: '#fff',
      color: '#333',
      fontSize: 12
    }
  }))
}

/**
 * 搜索处理
 */
const handleSearch = () => {
  loadNearbyShops(true)
}

/**
 * 类型筛选
 */
const handleTypeChange = (type: ShopType | '') => {
  currentType.value = type
  loadNearbyShops(true)
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadNearbyShops(true)
}

/**
 * 加载更多
 */
const loadMore = () => {
  if (!hasMore.value || loading.value) return
  page.value++
  loadNearbyShops()
}

/**
 * 重新定位
 */
const relocate = () => {
  getLocation()
}

/**
 * 标记点击
 */
const onMarkerTap = (e: any) => {
  const markerId = e.detail.markerId
  const shop = shopList.value[markerId]
  if (shop) {
    selectedShop.value = shop
  }
}

/**
 * 地图更新
 */
const onMapUpdated = () => {
  console.log('地图已更新')
}

/**
 * 跳转商家详情
 */
const goToShopDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/merchant/detail?id=${id}`
  })
}

/**
 * 关闭商家详情
 */
const closeShopDetail = () => {
  selectedShop.value = null
}

/**
 * 跳转路线规划
 */
const goToRoute = () => {
  if (!selectedShop.value) return
  uni.navigateTo({
    url: `/pages/map/route?latitude=${selectedShop.value.latitude}&longitude=${selectedShop.value.longitude}&name=${selectedShop.value.name}`
  })
}

/**
 * 拨打电话
 */
const callShop = () => {
  if (!selectedShop.value) return
  uni.makePhoneCall({
    phoneNumber: selectedShop.value.phone
  })
}

/**
 * 获取商家类型文本
 */
const getShopTypeText = (type: ShopType) => {
  const map: any = {
    pet_shop: '🏪 宠物店',
    hospital: '🏥 医院',
    grooming: '✂️ 美容',
    training: '🎓 训练',
    hotel: '🏨 寄养',
    breeding: '🐾 繁殖'
  }
  return map[type] || '🏪 商家'
}

/**
 * 格式化距离
 */
const formatDistance = (distance: number) => {
  if (distance < 1000) {
    return `${Math.round(distance)}m`
  } else {
    return `${(distance / 1000).toFixed(1)}km`
  }
}

// 页面加载
onMounted(() => {
  getLocation()
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '附近商家',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.nearby-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

// 搜索栏
.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
  z-index: 100;

  .search-input-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    height: 72rpx;
    padding: 0 24rpx;
    background-color: #f5f5f5;
    border-radius: 36rpx;

    .search-icon {
      margin-right: 16rpx;
      font-size: 32rpx;
    }

    input {
      flex: 1;
      font-size: 28rpx;
    }

    .placeholder {
      color: #999;
    }
  }

  .search-btn {
    margin-left: 20rpx;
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

// 类型筛选
.type-filter {
  padding: 16rpx 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
  z-index: 99;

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

// 地图区域
.map-section {
  height: 400rpx;
  background-color: #fff;

  .map {
    width: 100%;
    height: 100%;
  }

  .map-control-btn {
    position: absolute;
    right: 20rpx;
    bottom: 20rpx;
    width: 72rpx;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #fff;
    border-radius: 50%;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);

    .control-icon {
      font-size: 36rpx;
    }
  }
}

// 商家列表区域
.shop-list-section {
  flex: 1;
  overflow: hidden;
  background-color: #fff;
  border-top: 1rpx solid #eee;

  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .list-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }

    .sort-btn {
      padding: 12rpx 24rpx;
      background-color: #f5f5f5;
      border-radius: 20rpx;

      .sort-text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }

  .shop-scroll {
    height: calc(100% - 100rpx);
  }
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

// 商家列表
.shop-list {
  padding: 20rpx;
}

// 商家卡片
.shop-card {
  display: flex;
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .shop-cover {
    width: 240rpx;
    height: 240rpx;
  }

  .shop-info {
    flex: 1;
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .shop-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12rpx;

      .shop-name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }

      .shop-status {
        padding: 6rpx 16rpx;
        font-size: 24rpx;
        color: #fff;
        border-radius: 16rpx;

        &.open {
          background-color: #07c160;
        }

        &.closed {
          background-color: #999;
        }
      }
    }

    .shop-meta {
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;
      font-size: 26rpx;

      .shop-type {
        color: #666;
        margin-right: 16rpx;
      }

      .shop-rating {
        color: #ff976a;
        margin-right: 12rpx;

        .rating-icon {
          margin-right: 4rpx;
        }
      }

      .shop-reviews {
        color: #999;
      }
    }

    .shop-address {
      display: flex;
      align-items: flex-start;
      margin-bottom: 12rpx;
      font-size: 26rpx;
      color: #666;

      .address-icon {
        margin-right: 8rpx;
      }

      .address-text {
        flex: 1;
        line-height: 1.4;
      }
    }

    .shop-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12rpx;
      font-size: 26rpx;

      .shop-distance {
        color: #1989fa;
        font-weight: bold;
      }

      .shop-price {
        color: #ff4400;
      }
    }

    .shop-services {
      display: flex;
      flex-wrap: wrap;
      gap: 8rpx;

      .service-tag {
        padding: 6rpx 16rpx;
        font-size: 24rpx;
        color: #666;
        background-color: #f5f5f5;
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

// 商家详情弹窗
.shop-detail-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;

  .popup-content {
    width: 100%;
    background-color: #fff;
    border-radius: 32rpx 32rpx 0 0;
    overflow: hidden;

    .popup-header {
      position: relative;
      height: 300rpx;

      .popup-cover {
        width: 100%;
        height: 100%;
      }

      .popup-close {
        position: absolute;
        top: 20rpx;
        right: 20rpx;
        width: 60rpx;
        height: 60rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        color: #fff;
        font-size: 32rpx;
      }
    }

    .popup-body {
      padding: 32rpx;

      .popup-name {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 16rpx;
      }

      .popup-meta {
        display: flex;
        align-items: center;
        margin-bottom: 16rpx;
        font-size: 28rpx;

        .popup-type {
          color: #666;
          margin-right: 16rpx;
        }

        .popup-rating {
          color: #ff976a;
        }
      }

      .popup-address {
        display: block;
        font-size: 28rpx;
        color: #666;
        margin-bottom: 12rpx;
      }

      .popup-distance {
        display: block;
        font-size: 28rpx;
        color: #1989fa;
        font-weight: bold;
        margin-bottom: 32rpx;
      }

      .popup-actions {
        display: flex;
        gap: 20rpx;

        .action-btn {
          flex: 1;
          height: 80rpx;
          line-height: 80rpx;
          font-size: 32rpx;
          color: #fff;
          border-radius: 40rpx;
          border: none;

          &.route {
            background-color: #1989fa;
          }

          &.call {
            background-color: #07c160;
          }
        }
      }
    }
  }
}
</style>
