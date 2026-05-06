<template>
  <view class="prescription-list">
    <!-- 搜索栏 -->
    <view class="search-section">
      <van-search
        v-model="searchForm.keyword"
        placeholder="宠物名称/主人姓名"
        @search="handleSearch"
      />
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <van-tabs v-model:active="activeTab" sticky @change="handleTabChange">
        <van-tab title="全部" name="all" />
        <van-tab title="待配药" name="pending" />
        <van-tab title="配药中" name="dispensing" />
        <van-tab title="已完成" name="completed" />
        <van-tab title="已取消" name="cancelled" />
      </van-tabs>
    </view>

    <!-- 列表内容 -->
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="prescriptions.length === 0" class="empty-state">
      <van-empty description="暂无处方数据" />
    </view>

    <scroll-view v-else scroll-y class="prescription-scroll">
      <view v-for="item in prescriptions" :key="item.id" class="prescription-card">
        <view class="card-header">
          <view class="card-title">
            <text class="pet-name">{{ item.petName }}</text>
            <van-tag :type="getStatusType(item.status)" size="medium">
              {{ getStatusText(item.status) }}
            </van-tag>
          </view>
          <text class="prescription-no">处方号：{{ item.prescriptionNo }}</text>
        </view>

        <view class="card-body">
          <view class="info-row">
            <text class="info-label">主人姓名</text>
            <text class="info-value">{{ item.ownerName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">医生</text>
            <text class="info-value">{{ item.doctorName || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">药品数量</text>
            <text class="info-value">{{ item.items.length }} 种</text>
          </view>
          <view class="info-row">
            <text class="info-label">总金额</text>
            <text class="info-value price">¥{{ item.totalAmount.toFixed(2) }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">创建时间</text>
            <text class="info-value">{{ formatTime(item.createTime) }}</text>
          </view>
        </view>

        <view class="card-footer">
          <van-button size="small" plain @click="handleView(item)">详情</van-button>
          <van-button
            v-if="item.status === 'pending'"
            size="small"
            type="primary"
            @click="handleDispense(item)"
          >
            配药
          </van-button>
          <van-button
            v-if="item.status === 'dispensing'"
            size="small"
            type="success"
            @click="handleComplete(item)"
          >
            完成
          </van-button>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { Prescription, PrescriptionStatus } from '@/api/merchant-prescription'
import {
  getMerchantPrescriptions,
  dispensePrescription
} from '@/api/merchant-prescription'

interface SearchForm {
  keyword: string
}

const loading = ref(false)
const prescriptions = ref<Prescription[]>([])
const searchForm = reactive<SearchForm>({
  keyword: ''
})
const activeTab = ref('all')

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    dispensing: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待配药',
    dispensing: '配药中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const formatTime = (time?: string) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

const fetchPrescriptions = async () => {
  loading.value = true
  try {
    const params: any = {
      page: 1,
      pageSize: 20,
      keyword: searchForm.keyword || undefined,
      status: activeTab.value !== 'all' ? activeTab.value : undefined
    }
    
    const res = await getMerchantPrescriptions(params)
    prescriptions.value = res.data || []
  } catch (error) {
    console.error('获取处方列表失败:', error)
    uni.showToast({ title: '获取处方列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchPrescriptions()
}

const handleTabChange = () => {
  fetchPrescriptions()
}

const handleView = (item: Prescription) => {
  uni.navigateTo({ url: `/pages/merchant/prescription/detail?id=${item.id}` })
}

const handleDispense = async (item: Prescription) => {
  try {
    await dispensePrescription(item.id!)
    uni.showToast({ title: '开始配药', icon: 'success' })
    fetchPrescriptions()
  } catch (error) {
    console.error('配药失败:', error)
    uni.showToast({ title: '配药失败', icon: 'none' })
  }
}

const handleComplete = async (item: Prescription) => {
  uni.showModal({
    title: '确认完成',
    content: '确定要标记该处方为已完成吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await dispensePrescription(item.id!)
          uni.showToast({ title: '处方已完成', icon: 'success' })
          fetchPrescriptions()
        } catch (error) {
          console.error('完成处方失败:', error)
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchPrescriptions()
})
</script>

<style scoped lang="scss">
.prescription-list {
  min-height: 100vh;
  background: #f7f8fa;
}

.search-section {
  background: #fff;
  padding: 20rpx;
}

.filter-section {
  background: #fff;
  margin-top: 1rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
  background: #fff;
}

.empty-state {
  padding: 100rpx 0;
  background: #fff;
}

.prescription-scroll {
  height: calc(100vh - 300rpx);
  padding: 20rpx;
}

.prescription-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.pet-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.prescription-no {
  font-size: 24rpx;
  color: #999;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #999;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  
  &.price {
    color: #ee0a24;
    font-weight: 600;
  }
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}
</style>
