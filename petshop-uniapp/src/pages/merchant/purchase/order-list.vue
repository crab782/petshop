<template>
  <view class="container">
    <!-- 搜索筛选 -->
    <view class="search-bar">
      <view class="filter-row">
        <picker :range="statusOptions" range-key="label" :value="statusIndex" @change="onStatusChange">
          <view class="filter-item">
            <text>{{ statusOptions[statusIndex].label }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>
    </view>

    <!-- 订单列表 -->
    <scroll-view scroll-y class="list-container" @scrolltolower="loadMore">
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>

      <view v-else-if="orderList.length === 0" class="empty">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无采购订单</text>
      </view>

      <view v-else class="order-list">
        <view v-for="item in orderList" :key="item.id" class="order-card" @click="handleDetail(item.id)">
          <view class="card-header">
            <text class="order-no">{{ item.orderNo }}</text>
            <view :class="['status-tag', item.status]">
              <text>{{ getStatusLabel(item.status) }}</text>
            </view>
          </view>
          
          <view class="card-body">
            <view class="info-row">
              <text class="label">供应商:</text>
              <text class="value">{{ item.supplierName }}</text>
            </view>
            <view class="info-row">
              <text class="label">商品数:</text>
              <text class="value">{{ item.totalCount }} 种</text>
            </view>
            <view class="info-row">
              <text class="label">订单金额:</text>
              <text class="value price">¥{{ item.totalAmount.toFixed(2) }}</text>
            </view>
            <view class="info-row">
              <text class="label">创建时间:</text>
              <text class="value">{{ item.createTime }}</text>
            </view>
          </view>

          <view class="card-footer">
            <button v-if="item.status === 'draft'" class="action-btn" @click.stop="handleEdit(item.id)">
              <text>编辑</text>
            </button>
            <button class="action-btn primary" @click.stop="handleView(item.id)">
              <text>查看详情</text>
            </button>
          </view>
        </view>
      </view>

      <view v-if="hasMore" class="load-more">
        <text>上拉加载更多</text>
      </view>
    </scroll-view>

    <!-- 底部按钮 -->
    <view class="bottom-bar">
      <button class="add-btn" @click="handleAdd">
        <text>+</text> 新增订单
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getPurchaseOrderList, type PurchaseOrder } from '@/api/merchant-purchase'

const orderList = ref<PurchaseOrder[]>([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const hasMore = ref(true)

const statusOptions = ref([
  { value: '', label: '全部状态' },
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已审批' },
  { value: 'ordered', label: '已下单' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
])
const statusIndex = ref(0)
const selectedStatus = ref('')

const getStatusLabel = (status: string) => {
  const option = statusOptions.value.find(o => o.value === status)
  return option?.label || status
}

const loadOrderList = async (reset = false) => {
  if (reset) {
    page.value = 1
    orderList.value = []
    hasMore.value = true
  }

  if (loading.value || !hasMore.value) return
  loading.value = true

  try {
    const data = await getPurchaseOrderList({
      page: page.value,
      size: size.value,
      status: selectedStatus.value || undefined
    })

    if (data.length < size.value) {
      hasMore.value = false
    }

    orderList.value = [...orderList.value, ...data]
    page.value++
  } catch (error) {
    console.error('加载订单列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const onStatusChange = (e: any) => {
  statusIndex.value = e.detail.value
  selectedStatus.value = statusOptions.value[e.detail.value].value
  loadOrderList(true)
}

const loadMore = () => {
  loadOrderList()
}

const handleAdd = () => {
  uni.showToast({ title: '创建采购订单', icon: 'none' })
}

const handleEdit = (id: number) => {
  uni.showToast({ title: `编辑订单 ${id}`, icon: 'none' })
}

const handleView = (id: number) => {
  uni.showToast({ title: `查看订单详情 ${id}`, icon: 'none' })
}

const handleDetail = (id: number) => {
  uni.showToast({ title: `订单详情 ${id}`, icon: 'none' })
}

onMounted(() => {
  loadOrderList()
})
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

.search-bar {
  background-color: #fff;
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
}

.filter-row {
  display: flex;
  gap: 15px;
}

.filter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 15px;
  background-color: #f5f5f5;
  border-radius: 20px;
  font-size: 14px;
  color: #333;
}

.arrow {
  font-size: 16px;
  color: #999;
  margin-left: 5px;
}

.list-container {
  flex: 1;
  padding: 0 15px 80px;
}

.loading, .load-more {
  text-align: center;
  padding: 15px;
  color: #999;
  font-size: 14px;
}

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

.order-list {
  padding-bottom: 15px;
}

.order-card {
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

.order-no {
  font-size: 15px;
  font-weight: bold;
  color: #333;
}

.status-tag {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.status-tag.draft {
  background-color: #f5f5f5;
  color: #666;
}

.status-tag.pending {
  background-color: #fff7e6;
  color: #fa8c16;
}

.status-tag.approved {
  background-color: #e6f7ff;
  color: #1989fa;
}

.status-tag.ordered {
  background-color: #f0f5ff;
  color: #722ed1;
}

.status-tag.completed {
  background-color: #e6f7e6;
  color: #52c41a;
}

.status-tag.cancelled {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.info-row .label {
  color: #999;
}

.info-row .value {
  color: #333;
}

.info-row .price {
  color: #ff4d4f;
  font-weight: bold;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.action-btn {
  background: none;
  border: 1px solid #ddd;
  border-radius: 5px;
  padding: 5px 15px;
  font-size: 13px;
}

.action-btn.primary {
  background-color: #1989fa;
  color: #fff;
  border: none;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  border-top: 1px solid #f0f0f0;
}

.add-btn {
  background-color: #1989fa;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 12px;
  font-size: 16px;
  font-weight: bold;
}
</style>
