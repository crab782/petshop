<script setup lang="ts">
/**
 * 平台 ERP 监管列表页面
 * @description 显示店铺/商品监管数据，支持搜索和处理违规
 */

import { ref, onMounted, computed } from 'vue'
import { getShopMonitorList, getProductMonitorList, getViolationList, handleViolation } from '@/api/admin-erp'
import type { ShopMonitor, ProductMonitor, Violation } from '@/api/admin-erp'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Tabs from '@/components/Tabs.vue'

const loading = ref(false)

/**
 * Tab 选项
 */
const tabOptions = [
  { label: '店铺监管', value: 'shop' },
  { label: '商品监管', value: 'product' },
  { label: '违规记录', value: 'violation' }
]

const selectedTab = ref('shop')

/**
 * 店铺监管数据
 */
const shopList = ref<ShopMonitor[]>([])
const shopPage = ref(1)
const shopPageSize = ref(10)
const shopTotal = ref(0)
const shopKeyword = ref('')
const shopStatus = ref('')

/**
 * 商品监管数据
 */
const productList = ref<ProductMonitor[]>([])
const productPage = ref(1)
const productPageSize = ref(10)
const productTotal = ref(0)
const productKeyword = ref('')
const productStatus = ref('')

/**
 * 违规数据
 */
const violationList = ref<Violation[]>([])
const violationPage = ref(1)
const violationPageSize = ref(10)
const violationTotal = ref(0)
const violationKeyword = ref('')
const violationStatus = ref('')
const violationLevel = ref('')

/**
 * 店铺状态选项
 */
const shopStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '正常', value: 'normal' },
  { label: '警告', value: 'warning' },
  { label: '封禁', value: 'forbidden' }
]

/**
 * 商品状态选项
 */
const productStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '正常', value: 'normal' },
  { label: '警告', value: 'warning' },
  { label: '下架', value: 'offline' },
  { label: '封禁', value: 'forbidden' }
]

/**
 * 违规状态选项
 */
const violationStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '待处理', value: 'pending' },
  { label: '已处理', value: 'handled' },
  { label: '已忽略', value: 'ignored' }
]

/**
 * 违规等级选项
 */
const violationLevelOptions = [
  { label: '全部等级', value: '' },
  { label: '轻微', value: 'minor' },
  { label: '中等', value: 'moderate' },
  { label: '严重', value: 'severe' }
]

/**
 * 获取店铺状态标签样式
 */
const getShopStatusBadgeType = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const statusMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    normal: 'success',
    warning: 'warning',
    forbidden: 'danger'
  }
  return statusMap[status] || 'default'
}

/**
 * 获取商品状态标签样式
 */
const getProductStatusBadgeType = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const statusMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    normal: 'success',
    warning: 'warning',
    offline: 'default',
    forbidden: 'danger'
  }
  return statusMap[status] || 'default'
}

/**
 * 获取违规状态标签样式
 */
const getViolationStatusBadgeType = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const statusMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    pending: 'warning',
    handled: 'success',
    ignored: 'default'
  }
  return statusMap[status] || 'default'
}

/**
 * 获取违规等级标签样式
 */
const getViolationLevelBadgeType = (level: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const levelMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    minor: 'default',
    moderate: 'warning',
    severe: 'danger'
  }
  return levelMap[level] || 'default'
}

/**
 * 加载店铺监管列表
 */
const loadShopList = async () => {
  try {
    loading.value = true
    
    const params: any = {
      page: shopPage.value,
      pageSize: shopPageSize.value,
      keyword: shopKeyword.value
    }
    
    if (shopStatus.value) {
      params.status = shopStatus.value
    }
    
    const res = await getShopMonitorList(params)
    shopList.value = res.data?.list || []
    shopTotal.value = res.data?.total || 0
  } catch (error) {
    console.error('加载店铺监管列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 加载商品监管列表
 */
const loadProductList = async () => {
  try {
    loading.value = true
    
    const params: any = {
      page: productPage.value,
      pageSize: productPageSize.value,
      keyword: productKeyword.value
    }
    
    if (productStatus.value) {
      params.status = productStatus.value
    }
    
    const res = await getProductMonitorList(params)
    productList.value = res.data?.list || []
    productTotal.value = res.data?.total || 0
  } catch (error) {
    console.error('加载商品监管列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 加载违规列表
 */
const loadViolationList = async () => {
  try {
    loading.value = true
    
    const params: any = {
      page: violationPage.value,
      pageSize: violationPageSize.value,
      keyword: violationKeyword.value
    }
    
    if (violationStatus.value) {
      params.status = violationStatus.value
    }
    
    if (violationLevel.value) {
      params.level = violationLevel.value
    }
    
    const res = await getViolationList(params)
    violationList.value = res.data?.list || []
    violationTotal.value = res.data?.total || 0
  } catch (error) {
    console.error('加载违规列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 加载当前 Tab 数据
 */
const loadCurrentTabData = () => {
  if (selectedTab.value === 'shop') {
    loadShopList()
  } else if (selectedTab.value === 'product') {
    loadProductList()
  } else if (selectedTab.value === 'violation') {
    loadViolationList()
  }
}

/**
 * Tab 切换
 */
const handleTabChange = (value: string) => {
  selectedTab.value = value
  loadCurrentTabData()
}

/**
 * 处理搜索
 */
const handleSearch = () => {
  if (selectedTab.value === 'shop') {
    shopPage.value = 1
    loadShopList()
  } else if (selectedTab.value === 'product') {
    productPage.value = 1
    loadProductList()
  } else if (selectedTab.value === 'violation') {
    violationPage.value = 1
    loadViolationList()
  }
}

/**
 * 重置筛选
 */
const handleReset = () => {
  if (selectedTab.value === 'shop') {
    shopKeyword.value = ''
    shopStatus.value = ''
    shopPage.value = 1
    loadShopList()
  } else if (selectedTab.value === 'product') {
    productKeyword.value = ''
    productStatus.value = ''
    productPage.value = 1
    loadProductList()
  } else if (selectedTab.value === 'violation') {
    violationKeyword.value = ''
    violationStatus.value = ''
    violationLevel.value = ''
    violationPage.value = 1
    loadViolationList()
  }
}

/**
 * 处理违规
 */
const handleViolationAction = async (violation: Violation) => {
  try {
    const actions = [
      { label: '警告', value: 'warning' },
      { label: '下架', value: 'offline' },
      { label: '封禁', value: 'forbidden' }
    ]
    
    const res = await uni.showActionSheet({
      itemList: actions.map(a => a.label)
    })
    
    if (res.tapIndex !== -1) {
      const selectedAction = actions[res.tapIndex]
      
      await handleViolation({
        violationId: violation.id,
        action: 'handle',
        penaltyType: selectedAction.value,
        penaltyDescription: `${selectedAction.label}处理`,
        remark: '已处理'
      })
      
      uni.showToast({
        title: '处理成功',
        icon: 'success'
      })
      
      loadViolationList()
    }
  } catch (error) {
    if (error && (error as any).errMsg !== 'showActionSheet:fail cancel') {
      console.error('处理违规失败:', error)
      uni.showToast({
        title: '操作失败',
        icon: 'none'
      })
    }
  }
}

/**
 * 加载更多
 */
const loadMore = () => {
  if (selectedTab.value === 'shop' && shopPage.value * shopPageSize.value < shopTotal.value) {
    shopPage.value++
    loadShopList()
  } else if (selectedTab.value === 'product' && productPage.value * productPageSize.value < productTotal.value) {
    productPage.value++
    loadProductList()
  } else if (selectedTab.value === 'violation' && violationPage.value * violationPageSize.value < violationTotal.value) {
    violationPage.value++
    loadViolationList()
  }
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadCurrentTabData()
}

/**
 * Tab 切换时重置分页
 */
const handleTabChangeWithReset = (value: string) => {
  selectedTab.value = value
  if (value === 'shop') {
    shopPage.value = 1
  } else if (value === 'product') {
    productPage.value = 1
  } else if (value === 'violation') {
    violationPage.value = 1
  }
  handleTabChange(value)
}

onMounted(() => {
  loadCurrentTabData()
})
</script>

<template>
  <view class="erp-monitor-page">
    <!-- Tab 切换 -->
    <view class="tab-section">
      <Tabs :tabs="tabOptions" :active="selectedTab" @change="handleTabChangeWithReset" />
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <!-- 店铺监管筛选 -->
      <view v-if="selectedTab === 'shop'" class="filter-content">
        <view class="filter-row">
          <input
            v-model="shopKeyword"
            class="search-input"
            placeholder="搜索店铺名称"
            placeholder-class="input-placeholder"
          />
          <picker
            :value="shopStatusOptions.findIndex(o => o.value === shopStatus)"
            :range="shopStatusOptions"
            range-key="label"
            @change="(e: any) => { shopStatus = shopStatusOptions[e.detail.value]?.value || '' }"
          >
            <view class="filter-picker">
              <text>{{ shopStatusOptions.find(o => o.value === shopStatus)?.label || '状态' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="filter-actions">
          <Button type="primary" size="small" @click="handleSearch">搜索</Button>
          <Button type="default" size="small" @click="handleReset">重置</Button>
        </view>
      </view>

      <!-- 商品监管筛选 -->
      <view v-else-if="selectedTab === 'product'" class="filter-content">
        <view class="filter-row">
          <input
            v-model="productKeyword"
            class="search-input"
            placeholder="搜索商品名称"
            placeholder-class="input-placeholder"
          />
          <picker
            :value="productStatusOptions.findIndex(o => o.value === productStatus)"
            :range="productStatusOptions"
            range-key="label"
            @change="(e: any) => { productStatus = productStatusOptions[e.detail.value]?.value || '' }"
          >
            <view class="filter-picker">
              <text>{{ productStatusOptions.find(o => o.value === productStatus)?.label || '状态' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="filter-actions">
          <Button type="primary" size="small" @click="handleSearch">搜索</Button>
          <Button type="default" size="small" @click="handleReset">重置</Button>
        </view>
      </view>

      <!-- 违规记录筛选 -->
      <view v-else-if="selectedTab === 'violation'" class="filter-content">
        <view class="filter-row">
          <input
            v-model="violationKeyword"
            class="search-input"
            placeholder="搜索违规对象"
            placeholder-class="input-placeholder"
          />
          <picker
            :value="violationStatusOptions.findIndex(o => o.value === violationStatus)"
            :range="violationStatusOptions"
            range-key="label"
            @change="(e: any) => { violationStatus = violationStatusOptions[e.detail.value]?.value || '' }"
          >
            <view class="filter-picker">
              <text>{{ violationStatusOptions.find(o => o.value === violationStatus)?.label || '状态' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
          <picker
            :value="violationLevelOptions.findIndex(o => o.value === violationLevel)"
            :range="violationLevelOptions"
            range-key="label"
            @change="(e: any) => { violationLevel = violationLevelOptions[e.detail.value]?.value || '' }"
          >
            <view class="filter-picker">
              <text>{{ violationLevelOptions.find(o => o.value === violationLevel)?.label || '等级' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="filter-actions">
          <Button type="primary" size="small" @click="handleSearch">搜索</Button>
          <Button type="default" size="small" @click="handleReset">重置</Button>
        </view>
      </view>
    </view>

    <!-- 列表内容 -->
    <view class="list-content">
      <!-- 店铺监管列表 -->
      <view v-if="selectedTab === 'shop'" class="list-wrapper">
        <view
          v-for="shop in shopList"
          :key="shop.id"
          class="list-item"
        >
          <view class="item-header">
            <view class="item-title">{{ shop.shopName }}</view>
            <Badge :type="getShopStatusBadgeType(shop.status)">{{ shop.statusName }}</Badge>
          </view>
          <view class="item-info">
            <view class="info-row">
              <text class="info-label">商家:</text>
              <text class="info-value">{{ shop.merchantName }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">评分:</text>
              <text class="info-value">{{ shop.score }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">商品数:</text>
              <text class="info-value">{{ shop.productCount }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">订单数:</text>
              <text class="info-value">{{ shop.orderCount }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">违规次数:</text>
              <text class="info-value">{{ shop.violationCount }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">投诉次数:</text>
              <text class="info-value">{{ shop.complaintCount }}</text>
            </view>
          </view>
          <view v-if="shop.monitorReason" class="item-reason">
            <text class="reason-label">监管原因:</text>
            <text class="reason-text">{{ shop.monitorReason }}</text>
          </view>
        </view>
        <view v-if="!shopList.length && !loading" class="empty-state">
          <text class="empty-text">暂无店铺监管数据</text>
        </view>
      </view>

      <!-- 商品监管列表 -->
      <view v-else-if="selectedTab === 'product'" class="list-wrapper">
        <view
          v-for="product in productList"
          :key="product.id"
          class="list-item"
        >
          <view class="item-header">
            <view class="item-title">{{ product.productName }}</view>
            <Badge :type="getProductStatusBadgeType(product.status)">{{ product.statusName }}</Badge>
          </view>
          <view class="item-info">
            <view class="info-row">
              <text class="info-label">店铺:</text>
              <text class="info-value">{{ product.shopName }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">价格:</text>
              <text class="info-value">¥{{ product.price }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">销量:</text>
              <text class="info-value">{{ product.sales }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">违规次数:</text>
              <text class="info-value">{{ product.violationCount }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">投诉次数:</text>
              <text class="info-value">{{ product.complaintCount }}</text>
            </view>
          </view>
          <view v-if="product.monitorReason" class="item-reason">
            <text class="reason-label">监管原因:</text>
            <text class="reason-text">{{ product.monitorReason }}</text>
          </view>
        </view>
        <view v-if="!productList.length && !loading" class="empty-state">
          <text class="empty-text">暂无商品监管数据</text>
        </view>
      </view>

      <!-- 违规记录列表 -->
      <view v-else-if="selectedTab === 'violation'" class="list-wrapper">
        <view
          v-for="violation in violationList"
          :key="violation.id"
          class="list-item"
        >
          <view class="item-header">
            <view class="item-title">{{ violation.title }}</view>
            <view class="header-badges">
              <Badge :type="getViolationLevelBadgeType(violation.level)">{{ violation.levelName }}</Badge>
              <Badge :type="getViolationStatusBadgeType(violation.status)">{{ violation.statusName }}</Badge>
            </view>
          </view>
          <view class="item-info">
            <view class="info-row">
              <text class="info-label">类型:</text>
              <text class="info-value">{{ violation.typeName }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">对象:</text>
              <text class="info-value">{{ violation.objectName }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">时间:</text>
              <text class="info-value">{{ violation.createTime }}</text>
            </view>
          </view>
          <view class="item-description">
            <text class="description-text">{{ violation.description }}</text>
          </view>
          <view v-if="violation.status === 'pending'" class="item-actions">
            <Button type="warning" size="small" @click="handleViolationAction(violation)">处理</Button>
          </view>
        </view>
        <view v-if="!violationList.length && !loading" class="empty-state">
          <text class="empty-text">暂无违规记录</text>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="
        (selectedTab === 'shop' && shopPage * shopPageSize < shopTotal) ||
        (selectedTab === 'product' && productPage * productPageSize < productTotal) ||
        (selectedTab === 'violation' && violationPage * violationPageSize < violationTotal)
      " class="load-more" @click="loadMore">
        <text>点击加载更多</text>
      </view>

      <!-- 加载中 -->
      <view v-if="loading" class="loading-state">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.erp-monitor-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* Tab 区域 */
.tab-section {
  margin-bottom: 24rpx;
}

/* 筛选区域 */
.filter-section {
  margin-bottom: 24rpx;
}

.filter-content {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.filter-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.search-input {
  flex: 1;
  height: 72rpx;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333333;
}

.input-placeholder {
  color: #999999;
}

.filter-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333333;
  min-width: 160rpx;
}

.filter-picker .arrow {
  font-size: 20rpx;
  color: #999999;
}

.filter-actions {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
}

/* 列表内容 */
.list-content {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.list-wrapper {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.list-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.item-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.header-badges {
  display: flex;
  gap: 12rpx;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.info-row {
  display: flex;
  gap: 12rpx;
  font-size: 28rpx;
}

.info-label {
  color: #999999;
  min-width: 120rpx;
}

.info-value {
  color: #333333;
  flex: 1;
}

.item-reason {
  padding: 16rpx;
  background-color: #fff5f5;
  border-radius: 8rpx;
  border-left: 4rpx solid #ff4d4f;
}

.reason-label {
  font-size: 24rpx;
  color: #ff4d4f;
  font-weight: 600;
}

.reason-text {
  font-size: 24rpx;
  color: #666666;
  margin-left: 8rpx;
}

.item-description {
  margin-bottom: 16rpx;
}

.description-text {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
}

.item-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

/* 空状态 */
.empty-state {
  padding: 96rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载更多 */
.load-more {
  padding: 32rpx;
  text-align: center;
  font-size: 28rpx;
  color: #1989fa;
}

/* 加载状态 */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  padding: 32rpx;
}

.loading-spinner {
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid #f0f0f0;
  border-top-color: #1989fa;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
