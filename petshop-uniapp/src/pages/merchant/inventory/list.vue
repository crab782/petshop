<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="iconfont">🔍</text>
        <input 
          v-model="searchKeyword" 
          placeholder="搜索商品名称/SKU" 
          placeholder-class="placeholder"
          confirm-type="search"
          @confirm="handleSearch"
        />
      </view>
      <button class="search-btn" @click="handleSearch">搜索</button>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-bar">
      <view class="filter-item" @click="showWarehouseFilter = true">
        <text>{{ selectedWarehouse || '全部仓库' }}</text>
        <text class="arrow">▼</text>
      </view>
      <view class="filter-item" @click="showStatusFilter = true">
        <text>{{ selectedStatus || '全部状态' }}</text>
        <text class="arrow">▼</text>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-cards">
      <view class="stat-card">
        <text class="stat-value">{{ stats.totalSkuCount }}</text>
        <text class="stat-label">总 SKU 数</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">¥{{ stats.totalInventoryValue.toLocaleString() }}</text>
        <text class="stat-label">库存总额</text>
      </view>
      <view class="stat-card warning">
        <text class="stat-value">{{ stats.warningCount }}</text>
        <text class="stat-label">预警商品</text>
      </view>
    </view>

    <!-- 库存列表 -->
    <scroll-view scroll-y class="list-container" @scrolltolower="loadMore">
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>
      
      <view v-else-if="inventoryList.length === 0" class="empty">
        <text class="empty-icon">📦</text>
        <text class="empty-text">暂无库存数据</text>
      </view>

      <view v-else class="inventory-list">
        <view 
          v-for="item in inventoryList" 
          :key="item.id" 
          class="inventory-card"
          @click="handleDetail(item.id)"
        >
          <view class="card-header">
            <text class="product-name">{{ item.productName }}</text>
            <view :class="['status-tag', item.status]">
              <text>{{ getStatusLabel(item.status) }}</text>
            </view>
          </view>
          
          <view class="card-body">
            <view class="info-row">
              <text class="label">SKU:</text>
              <text class="value">{{ item.sku }}</text>
            </view>
            <view class="info-row">
              <text class="label">仓库:</text>
              <text class="value">{{ item.warehouseName }}</text>
            </view>
            <view class="info-row">
              <text class="label">库存:</text>
              <text :class="['value', 'quantity', item.quantity <= item.warningThreshold ? 'warning' : '']">
                {{ item.quantity }} {{ item.unit }}
              </text>
            </view>
            <view class="info-row">
              <text class="label">预警值:</text>
              <text class="value">{{ item.warningThreshold }} {{ item.unit }}</text>
            </view>
            <view class="info-row">
              <text class="label">单价:</text>
              <text class="value price">¥{{ item.price.toFixed(2) }}</text>
            </view>
            <view class="info-row">
              <text class="label">总价:</text>
              <text class="value price">¥{{ item.totalValue.toFixed(2) }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="hasMore" class="load-more">
        <text>上拉加载更多</text>
      </view>
    </scroll-view>

    <!-- 仓库筛选弹窗 -->
    <view v-if="showWarehouseFilter" class="modal-mask" @click="showWarehouseFilter = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text>选择仓库</text>
          <text class="close" @click="showWarehouseFilter = false">✕</text>
        </view>
        <view class="modal-body">
          <view 
            v-for="warehouse in warehouses" 
            :key="warehouse.id"
            :class="['option', selectedWarehouseId === warehouse.id ? 'active' : '']"
            @click="selectWarehouse(warehouse)"
          >
            <text>{{ warehouse.name }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 状态筛选弹窗 -->
    <view v-if="showStatusFilter" class="modal-mask" @click="showStatusFilter = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text>选择状态</text>
          <text class="close" @click="showStatusFilter = false">✕</text>
        </view>
        <view class="modal-body">
          <view 
            :class="['option', selectedStatus === '' ? 'active' : '']"
            @click="selectStatus('')"
          >
            <text>全部状态</text>
          </view>
          <view 
            :class="['option', selectedStatus === 'normal' ? 'active' : '']"
            @click="selectStatus('normal')"
          >
            <text>正常</text>
          </view>
          <view 
            :class="['option', selectedStatus === 'warning' ? 'active' : '']"
            @click="selectStatus('warning')"
          >
            <text>预警</text>
          </view>
          <view 
            :class="['option', selectedStatus === 'out_of_stock' ? 'active' : '']"
            @click="selectStatus('out_of_stock')"
          >
            <text>缺货</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getInventoryList, getInventoryStats, getWarehouseList, type InventoryItem, type Warehouse } from '@/api/merchant-inventory'

// 列表数据
const inventoryList = ref<InventoryItem[]>([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const hasMore = ref(true)

// 统计数据
const stats = ref({
  totalSkuCount: 0,
  totalInventoryValue: 0,
  warningCount: 0,
  outOfStockCount: 0
})

// 仓库列表
const warehouses = ref<Warehouse[]>([])

// 搜索和筛选
const searchKeyword = ref('')
const selectedWarehouse = ref('')
const selectedWarehouseId = ref<number | undefined>()
const selectedStatus = ref('')

// 弹窗控制
const showWarehouseFilter = ref(false)
const showStatusFilter = ref(false)

/**
 * 获取状态标签
 */
const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    normal: '正常',
    warning: '预警',
    out_of_stock: '缺货'
  }
  return map[status] || status
}

/**
 * 加载库存列表
 */
const loadInventoryList = async (reset = false) => {
  if (reset) {
    page.value = 1
    inventoryList.value = []
    hasMore.value = true
  }

  if (loading.value || !hasMore.value) return

  loading.value = true

  try {
    const data = await getInventoryList({
      page: page.value,
      size: size.value,
      keyword: searchKeyword.value || undefined,
      warehouseId: selectedWarehouseId.value,
      status: selectedStatus.value || undefined
    })

    if (data.length < size.value) {
      hasMore.value = false
    }

    inventoryList.value = [...inventoryList.value, ...data]
    page.value++
  } catch (error) {
    console.error('加载库存列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载统计数据
 */
const loadStats = async () => {
  try {
    const data = await getInventoryStats()
    stats.value = data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

/**
 * 加载仓库列表
 */
const loadWarehouses = async () => {
  try {
    const data = await getWarehouseList()
    warehouses.value = [
      { id: 0, name: '全部仓库', code: 'ALL', status: 'active' },
      ...data
    ]
  } catch (error) {
    console.error('加载仓库列表失败:', error)
  }
}

/**
 * 搜索处理
 */
const handleSearch = () => {
  loadInventoryList(true)
}

/**
 * 选择仓库
 */
const selectWarehouse = (warehouse: Warehouse) => {
  selectedWarehouseId.value = warehouse.id
  selectedWarehouse.value = warehouse.name
  showWarehouseFilter.value = false
  
  if (warehouse.id === 0) {
    selectedWarehouseId.value = undefined
  }
  
  loadInventoryList(true)
}

/**
 * 选择状态
 */
const selectStatus = (status: string) => {
  selectedStatus.value = status
  showStatusFilter.value = false
  loadInventoryList(true)
}

/**
 * 加载更多
 */
const loadMore = () => {
  loadInventoryList()
}

/**
 * 查看详情
 */
const handleDetail = (id: number) => {
  uni.showToast({ title: `查看库存详情 ${id}`, icon: 'none' })
  // TODO: 跳转到详情页
}

onMounted(() => {
  loadStats()
  loadWarehouses()
  loadInventoryList()
})
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  padding: 10px 15px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.search-input {
  flex: 1;
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 20px;
  padding: 8px 15px;
  margin-right: 10px;
}

.search-input .iconfont {
  font-size: 14px;
  margin-right: 8px;
}

.search-input input {
  flex: 1;
  font-size: 14px;
  height: 24px;
}

.placeholder {
  color: #999;
}

.search-btn {
  background-color: #1989fa;
  color: #fff;
  border: none;
  border-radius: 20px;
  padding: 8px 20px;
  font-size: 14px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  padding: 10px 15px;
  background-color: #fff;
  border-bottom: 1px solid #eee;
}

.filter-item {
  display: flex;
  align-items: center;
  margin-right: 20px;
  font-size: 14px;
  color: #333;
}

.filter-item .arrow {
  font-size: 12px;
  margin-left: 5px;
  color: #999;
}

/* 统计卡片 */
.stats-cards {
  display: flex;
  padding: 15px;
  background-color: #fff;
  margin-bottom: 10px;
}

.stat-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #1989fa;
  margin-bottom: 5px;
}

.stat-card.warning .stat-value {
  color: #ff6b6b;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

/* 列表容器 */
.list-container {
  flex: 1;
  padding: 0 15px 15px;
}

/* 加载状态 */
.loading, .load-more {
  text-align: center;
  padding: 15px;
  color: #999;
  font-size: 14px;
}

/* 空状态 */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #999;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 15px;
}

.empty-text {
  font-size: 14px;
}

/* 库存卡片 */
.inventory-list {
  padding-bottom: 15px;
}

.inventory-card {
  background-color: #fff;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.product-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  flex: 1;
}

.status-tag {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  margin-left: 10px;
}

.status-tag.normal {
  background-color: #e6f7e6;
  color: #52c41a;
}

.status-tag.warning {
  background-color: #fff7e6;
  color: #fa8c16;
}

.status-tag.out_of_stock {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-row .label {
  font-size: 13px;
  color: #999;
}

.info-row .value {
  font-size: 13px;
  color: #333;
}

.info-row .quantity.warning {
  color: #ff4d4f;
  font-weight: bold;
}

.info-row .price {
  color: #ff4d4f;
  font-weight: bold;
}

/* 弹窗 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #fff;
  border-radius: 10px;
  width: 80%;
  max-height: 60%;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 16px;
  font-weight: bold;
}

.close {
  font-size: 20px;
  color: #999;
  cursor: pointer;
}

.modal-body {
  padding: 10px 0;
  max-height: 300px;
  overflow-y: auto;
}

.option {
  padding: 12px 15px;
  font-size: 14px;
  cursor: pointer;
}

.option.active {
  background-color: #e6f7ff;
  color: #1989fa;
}

.option:active {
  background-color: #f5f5f5;
}
</style>
