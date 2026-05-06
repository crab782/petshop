<template>
  <view class="prescription-detail">
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!prescription" class="empty-state">
      <van-empty description="暂无处方数据" />
    </view>

    <scroll-view v-else scroll-y class="detail-scroll">
      <!-- 基本信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">基本信息</text>
        </view>
        <view class="card-body">
          <view class="detail-row">
            <text class="detail-label">处方号</text>
            <text class="detail-value">{{ prescription.prescriptionNo }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">宠物名称</text>
            <text class="detail-value">{{ prescription.petName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">主人姓名</text>
            <text class="detail-value">{{ prescription.ownerName }}</text>
          </view>
          <view class="detail-row" v-if="prescription.ownerPhone">
            <text class="detail-label">联系电话</text>
            <text class="detail-value">{{ prescription.ownerPhone }}</text>
          </view>
          <view class="detail-row" v-if="prescription.doctorName">
            <text class="detail-label">医生</text>
            <text class="detail-value">{{ prescription.doctorName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">状态</text>
            <van-tag :type="getStatusType(prescription.status)">
              {{ getStatusText(prescription.status) }}
            </van-tag>
          </view>
          <view class="detail-row" v-if="prescription.createTime">
            <text class="detail-label">创建时间</text>
            <text class="detail-value">{{ formatTime(prescription.createTime) }}</text>
          </view>
        </view>
      </view>

      <!-- 药品清单 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">药品清单</text>
        </view>
        <view class="card-body">
          <view v-for="(item, index) in prescription.items" :key="index" class="medicine-item">
            <view class="medicine-header">
              <text class="medicine-name">{{ item.medicineName }}</text>
              <text class="medicine-price">¥{{ item.price.toFixed(2) }}</text>
            </view>
            <view class="medicine-spec">{{ item.specification }}</view>
            <view class="medicine-info">
              <text class="info-label">数量:</text>
              <text class="info-value">{{ item.quantity }} {{ item.unit }}</text>
            </view>
            <view class="medicine-info">
              <text class="info-label">用法:</text>
              <text class="info-value">{{ item.usage }}</text>
            </view>
            <view class="medicine-info">
              <text class="info-label">用量:</text>
              <text class="info-value">{{ item.dosage }}</text>
            </view>
            <view class="medicine-info">
              <text class="info-label">频率:</text>
              <text class="info-value">{{ item.frequency }}</text>
            </view>
            <view class="medicine-total">
              <text class="total-label">小计:</text>
              <text class="total-value">¥{{ item.total.toFixed(2) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 使用说明 -->
      <view class="card" v-if="prescription.usageInstructions">
        <view class="card-header">
          <text class="card-title">使用说明</text>
        </view>
        <view class="card-body">
          <text class="content">{{ prescription.usageInstructions }}</text>
        </view>
      </view>

      <!-- 备注 -->
      <view class="card" v-if="prescription.notes">
        <view class="card-header">
          <text class="card-title">备注</text>
        </view>
        <view class="card-body">
          <text class="content">{{ prescription.notes }}</text>
        </view>
      </view>

      <!-- 总计 -->
      <view class="card total-card">
        <view class="total-row">
          <text class="total-label">处方总金额:</text>
          <text class="total-amount">¥{{ prescription.totalAmount.toFixed(2) }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="action-bar" v-if="prescription">
      <van-button size="large" plain @click="handleBack">返回</van-button>
      <van-button
        v-if="prescription.status === 'pending'"
        size="large"
        type="primary"
        @click="handleDispense"
      >
        配药
      </van-button>
      <van-button
        v-if="prescription.status === 'dispensing'"
        size="large"
        type="success"
        @click="handleComplete"
      >
        完成
      </van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Prescription } from '@/api/merchant-prescription'
import {
  getMerchantPrescriptionById,
  dispensePrescription
} from '@/api/merchant-prescription'

const loading = ref(false)
const prescription = ref<Prescription | null>(null)
const prescriptionId = ref<number>(0)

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

const fetchDetail = async () => {
  loading.value = true
  try {
    const res = await getMerchantPrescriptionById(prescriptionId.value)
    prescription.value = res
  } catch (error) {
    console.error('获取处方详情失败:', error)
    uni.showToast({ title: '获取处方详情失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  uni.navigateBack()
}

const handleDispense = async () => {
  try {
    await dispensePrescription(prescriptionId.value)
    uni.showToast({ title: '开始配药', icon: 'success' })
    fetchDetail()
  } catch (error) {
    console.error('配药失败:', error)
    uni.showToast({ title: '配药失败', icon: 'none' })
  }
}

const handleComplete = async () => {
  uni.showModal({
    title: '确认完成',
    content: '确定要标记该处方为已完成吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await dispensePrescription(prescriptionId.value)
          uni.showToast({ title: '处方已完成', icon: 'success' })
          fetchDetail()
        } catch (error) {
          console.error('完成处方失败:', error)
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  prescriptionId.value = Number(currentPage.options?.id || 0)
  if (prescriptionId.value) {
    fetchDetail()
  }
})
</script>

<style scoped lang="scss">
.prescription-detail {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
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

.detail-scroll {
  height: calc(100vh - 120rpx);
  padding: 20rpx;
}

.card {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.card-header {
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.card-body {
  padding: 30rpx;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f7f8fa;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 28rpx;
  color: #999;
}

.detail-value {
  font-size: 28rpx;
  color: #333;
}

.medicine-item {
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
}

.medicine-item:last-child {
  margin-bottom: 0;
}

.medicine-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.medicine-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.medicine-price {
  font-size: 28rpx;
  color: #ee0a24;
  font-weight: 600;
}

.medicine-spec {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.medicine-info,
.medicine-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8rpx 0;
}

.info-label,
.total-label {
  font-size: 26rpx;
  color: #999;
}

.info-value,
.total-value {
  font-size: 26rpx;
  color: #333;
}

.content {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.total-card {
  margin-top: 20rpx;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
}

.total-label {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.total-amount {
  font-size: 36rpx;
  color: #ee0a24;
  font-weight: 600;
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 1rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;
  padding: 20rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.action-bar .van-button {
  flex: 1;
}
</style>
