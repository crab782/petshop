<script setup lang="ts">
/**
 * 医疗记录详情页面
 * 显示完整医疗记录信息，包含诊断结果、处方、费用等
 */
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getMedicalRecordDetail, type MedicalRecord } from '@/api/medical-record'

const loading = ref(false)
const medicalRecord = ref<MedicalRecord | null>(null)
const recordId = ref<number>(0)

const statusTagType = (status: string) => {
  const map: Record<string, 'success' | 'warning' | 'default'> = {
    completed: 'success',
    pending: 'warning',
    cancelled: 'default'
  }
  return map[status] || 'default'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    completed: '已完成',
    pending: '进行中',
    cancelled: '已取消'
  }
  return map[status] || status
}

const typeLabel = (type: string) => {
  const map: Record<string, string> = {
    prescription: '处方',
    vaccine: '疫苗',
    checkup: '体检',
    other: '其他'
  }
  return map[type] || type
}

const fetchMedicalRecordDetail = async () => {
  if (!recordId.value) {
    uni.showToast({
      title: '无效的医疗记录 ID',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  loading.value = true
  try {
    const res = await getMedicalRecordDetail(recordId.value)
    medicalRecord.value = res
  } catch (error) {
    console.error('获取医疗记录详情失败', error)
    uni.showToast({
      title: '获取医疗记录详情失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  uni.navigateBack()
}

const handlePreviewImage = (url: string) => {
  if (url) {
    uni.previewImage({
      urls: [url],
      current: 0
    })
  }
}

onLoad((options) => {
  if (options && options.id) {
    recordId.value = Number(options.id)
    fetchMedicalRecordDetail()
  }
})
</script>

<template>
  <view class="medical-record-detail-page">
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else-if="!medicalRecord" class="empty-container">
      <text class="empty-text">医疗记录不存在</text>
    </view>

    <view v-else class="detail-content">
      <view class="header-section">
        <view class="header-top">
          <view class="header-info">
            <text class="record-title">{{ medicalRecord.title }}</text>
            <text class="record-id">就诊编号：{{ medicalRecord.id }}</text>
          </view>
          <uni-tag :type="statusTagType(medicalRecord.status)" :text="statusLabel(medicalRecord.status)" />
        </view>

        <view class="basic-info">
          <view class="info-row">
            <text class="info-label">宠物名称</text>
            <text class="info-value">{{ medicalRecord.petName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">就诊日期</text>
            <text class="info-value">{{ medicalRecord.visitDate }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">科室</text>
            <text class="info-value">{{ medicalRecord.departmentName || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">医生</text>
            <text class="info-value">{{ medicalRecord.doctorName || '-' }}</text>
          </view>
        </view>
      </view>

      <view class="soap-section">
        <view class="section-title">SOAP 病历记录</view>

        <view class="soap-cards">
          <view class="soap-card soap-s">
            <view class="soap-header">
              <text class="soap-icon">S</text>
              <text class="soap-title">主观资料</text>
            </view>
            <text class="soap-content">{{ medicalRecord.symptoms || '无' }}</text>
          </view>

          <view class="soap-card soap-o">
            <view class="soap-header">
              <text class="soap-icon">O</text>
              <text class="soap-title">客观资料</text>
            </view>
            <text class="soap-content">{{ medicalRecord.diagnosis || '无' }}</text>
          </view>

          <view class="soap-card soap-a">
            <view class="soap-header">
              <text class="soap-icon">A</text>
              <text class="soap-title">评估</text>
            </view>
            <text class="soap-content">{{ medicalRecord.diagnosis || '无' }}</text>
          </view>

          <view class="soap-card soap-p">
            <view class="soap-header">
              <text class="soap-icon">P</text>
              <text class="soap-title">计划</text>
            </view>
            <text class="soap-content">{{ medicalRecord.treatment || '无' }}</text>
          </view>
        </view>
      </view>

      <view class="prescription-section" v-if="medicalRecord.prescription">
        <view class="section-title">处方信息</view>
        <view class="prescription-card">
          <text class="prescription-content">{{ medicalRecord.prescription }}</text>
        </view>
      </view>

      <view class="fee-section" v-if="medicalRecord.totalFee">
        <view class="section-title">医疗费用</view>
        <view class="fee-card">
          <text class="fee-label">总费用:</text>
          <text class="fee-value">¥{{ medicalRecord.totalFee.toFixed(2) }}</text>
        </view>
      </view>

      <view class="attachments-section" v-if="medicalRecord.attachments && medicalRecord.attachments.length > 0">
        <view class="section-title">检查报告</view>
        <view class="attachments-list">
          <view
            v-for="attachment in medicalRecord.attachments"
            :key="attachment.id"
            class="attachment-item"
            @click="handlePreviewImage(attachment.fileUrl)"
          >
            <view class="attachment-icon">
              <text class="iconfont icon-file"></text>
            </view>
            <view class="attachment-info">
              <text class="attachment-name">{{ attachment.fileName }}</text>
              <text class="attachment-meta">{{ attachment.fileType }} · {{ (attachment.fileSize / 1024).toFixed(2) }}KB</text>
            </view>
            <text class="iconfont icon-arrow-right"></text>
          </view>
        </view>
      </view>

      <view class="followup-section" v-if="medicalRecord.followUpDate">
        <view class="section-title">复诊信息</view>
        <view class="followup-card">
          <text class="followup-label">复诊日期:</text>
          <text class="followup-value">{{ medicalRecord.followUpDate }}</text>
        </view>
      </view>

      <view class="bottom-safe-area"></view>
    </view>
  </view>
</template>

<style scoped>
.medical-record-detail-page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.loading-container,
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.detail-content {
  padding: 30rpx;
  padding-bottom: 120rpx;
}

.header-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  color: #ffffff;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}

.header-info {
  flex: 1;
}

.record-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 12rpx;
}

.record-id {
  display: block;
  font-size: 24rpx;
  opacity: 0.9;
}

.basic-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24rpx;
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.info-label {
  font-size: 22rpx;
  opacity: 0.8;
}

.info-value {
  font-size: 26rpx;
  font-weight: 500;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 24rpx;
  padding-left: 16rpx;
  border-left: 6rpx solid #667eea;
}

.soap-section {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.soap-cards {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.soap-card {
  padding: 24rpx;
  border-radius: 12rpx;
  border-left-width: 6rpx;
  border-left-style: solid;
}

.soap-s {
  background-color: rgba(34, 197, 94, 0.08);
  border-left-color: #22c55e;
}

.soap-o {
  background-color: rgba(59, 130, 246, 0.08);
  border-left-color: #3b82f6;
}

.soap-a {
  background-color: rgba(245, 158, 11, 0.08);
  border-left-color: #f59e0b;
}

.soap-p {
  background-color: rgba(168, 85, 247, 0.08);
  border-left-color: #a855f7;
}

.soap-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.soap-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: bold;
}

.soap-s .soap-icon {
  background-color: #22c55e;
}

.soap-o .soap-icon {
  background-color: #3b82f6;
}

.soap-a .soap-icon {
  background-color: #f59e0b;
}

.soap-p .soap-icon {
  background-color: #a855f7;
}

.soap-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.soap-content {
  font-size: 26rpx;
  line-height: 1.6;
  color: #666666;
}

.prescription-section,
.fee-section,
.attachments-section,
.followup-section {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.prescription-card {
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
}

.prescription-content {
  font-size: 26rpx;
  line-height: 1.8;
  color: #666666;
}

.fee-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
}

.fee-label {
  font-size: 28rpx;
  color: #999999;
}

.fee-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #f59e0b;
}

.attachments-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.attachment-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
}

.attachment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  background-color: #667eea;
  border-radius: 12rpx;
  margin-right: 24rpx;
  color: #ffffff;
  font-size: 36rpx;
}

.attachment-info {
  flex: 1;
}

.attachment-name {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 8rpx;
}

.attachment-meta {
  display: block;
  font-size: 22rpx;
  color: #999999;
}

.followup-card {
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.followup-label {
  font-size: 28rpx;
  color: #999999;
}

.followup-value {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.bottom-safe-area {
  height: 60rpx;
}
</style>
