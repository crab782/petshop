<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text>🔍</text>
        <input 
          v-model="searchKeyword" 
          placeholder="搜索供应商名称/联系人/电话" 
          placeholder-class="placeholder"
          @confirm="handleSearch"
        />
      </view>
      <button class="search-btn" @click="handleSearch">搜索</button>
    </view>

    <!-- 供应商列表 -->
    <scroll-view scroll-y class="list-container" @scrolltolower="loadMore">
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>

      <view v-else-if="supplierList.length === 0" class="empty">
        <text class="empty-icon">🏢</text>
        <text class="empty-text">暂无供应商</text>
      </view>

      <view v-else class="supplier-list">
        <view v-for="item in supplierList" :key="item.id" class="supplier-card" @click="handleDetail(item.id)">
          <view class="card-header">
            <view class="supplier-info">
              <text class="supplier-name">{{ item.name }}</text>
              <view :class="['status-tag', item.status]">
                <text>{{ item.status === 'active' ? '合作中' : '已停用' }}</text>
              </view>
            </view>
          </view>
          
          <view class="card-body">
            <view class="info-row">
              <text class="label">📋 类别:</text>
              <text class="value">{{ item.categoryName }}</text>
            </view>
            <view class="info-row">
              <text class="label">👤 联系人:</text>
              <text class="value">{{ item.contact }}</text>
            </view>
            <view class="info-row">
              <text class="label">📞 电话:</text>
              <text class="value">{{ item.phone }}</text>
            </view>
            <view class="info-row">
              <text class="label">⭐ 评分:</text>
              <text class="value rating">{{ '★'.repeat(Math.floor(item.rating)) }}{{ '☆'.repeat(5 - Math.floor(item.rating)) }} {{ item.rating }}</text>
            </view>
            <view class="info-row">
              <text class="label">📦 订单数:</text>
              <text class="value">{{ item.totalOrders }} 单</text>
            </view>
            <view class="info-row">
              <text class="label">💰 累计金额:</text>
              <text class="value price">¥{{ item.totalAmount.toLocaleString() }}</text>
            </view>
          </view>

          <view class="card-footer">
            <button class="action-btn" @click.stop="handleCall(item.phone)">
              <text>📞 联系</text>
            </button>
            <button class="action-btn primary" @click.stop="handleEdit(item.id)">
              <text>编辑</text>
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
        <text>+</text> 新增供应商
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getSupplierList, type Supplier } from '@/api/merchant-purchase'

const supplierList = ref<Supplier[]>([])
const loading = ref(false)
const page = ref(1)
const size = ref(10)
const hasMore = ref(true)

const searchKeyword = ref('')

const loadSupplierList = async (reset = false) => {
  if (reset) {
    page.value = 1
    supplierList.value = []
    hasMore.value = true
  }

  if (loading.value || !hasMore.value) return
  loading.value = true

  try {
    const data = await getSupplierList({
      page: page.value,
      size: size.value,
      keyword: searchKeyword.value || undefined
    })

    if (data.length < size.value) {
      hasMore.value = false
    }

    supplierList.value = [...supplierList.value, ...data]
    page.value++
  } catch (error) {
    console.error('加载供应商列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadSupplierList(true)
}

const loadMore = () => {
  loadSupplierList()
}

const handleAdd = () => {
  uni.navigateTo({ url: '/pages/merchant/purchase/supplier-edit' })
}

const handleEdit = (id: number) => {
  uni.showToast({ title: `编辑供应商 ${id}`, icon: 'none' })
}

const handleDetail = (id: number) => {
  uni.showToast({ title: `供应商详情 ${id}`, icon: 'none' })
}

const handleCall = (phone: string) => {
  uni.makePhoneCall({ phoneNumber: phone })
}

onMounted(() => {
  loadSupplierList()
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
  display: flex;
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

.supplier-list {
  padding-bottom: 15px;
}

.supplier-card {
  background-color: #fff;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-header {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.supplier-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.supplier-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.status-tag {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.status-tag.active {
  background-color: #e6f7e6;
  color: #52c41a;
}

.status-tag.inactive {
  background-color: #f5f5f5;
  color: #999;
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

.info-row .value.price {
  color: #ff4d4f;
  font-weight: bold;
}

.info-row .value.rating {
  color: #faad14;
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
