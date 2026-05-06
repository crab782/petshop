<template>
  <view class="medical-record-detail">
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!record" class="empty-state">
      <van-empty description="暂无病历数据" />
    </view>

    <scroll-view v-else scroll-y class="detail-scroll">
      <!-- 基本信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">基本信息</text>
        </view>
        <view class="card-body">
          <view class="detail-row">
            <text class="detail-label">病历编号</text>
            <text class="detail-value">{{ record.id }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">宠物名称</text>
            <text class="detail-value">{{ record.petName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">宠物类型</text>
            <text class="detail-value">{{ getPetTypeText(record.petType) }}</text>
          </view>
          <view class="detail-row" v-if="record.petBreed">
            <text class="detail-label">宠物品种</text>
            <text class="detail-value">{{ record.petBreed }}</text>
          </view>
          <view class="detail-row" v-if="record.petAge">
            <text class="detail-label">宠物年龄</text>
            <text class="detail-value">{{ record.petAge }}岁</text>
          </view>
          <view class="detail-row" v-if="record.petGender">
            <text class="detail-label">宠物性别</text>
            <text class="detail-value">{{ getGenderText(record.petGender) }}</text>
          </view>
          <view class="detail-row" v-if="record.weight">
            <text class="detail-label">宠物体重</text>
            <text class="detail-value">{{ record.weight }}kg</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">主人姓名</text>
            <text class="detail-value">{{ record.ownerName }}</text>
          </view>
          <view class="detail-row" v-if="record.ownerPhone">
            <text class="detail-label">联系电话</text>
            <text class="detail-value">{{ record.ownerPhone }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">状态</text>
            <van-tag :type="getStatusType(record.status)">
              {{ getStatusText(record.status) }}
            </van-tag>
          </view>
          <view class="detail-row" v-if="record.createTime">
            <text class="detail-label">创建时间</text>
            <text class="detail-value">{{ formatTime(record.createTime) }}</text>
          </view>
        </view>
      </view>

      <!-- 病情信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">病情信息</text>
        </view>
        <view class="card-body">
          <view class="detail-section">
            <text class="section-label">主诉</text>
            <text class="section-value">{{ record.chiefComplaint || '-' }}</text>
          </view>
          <view class="detail-section" v-if="record.presentIllnessHistory">
            <text class="section-label">现病史</text>
            <text class="section-value">{{ record.presentIllnessHistory }}</text>
          </view>
          <view class="detail-section" v-if="record.pastMedicalHistory">
            <text class="section-label">既往病史</text>
            <text class="section-value">{{ record.pastMedicalHistory }}</text>
          </view>
        </view>
      </view>

      <!-- 体格检查 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">体格检查</text>
        </view>
        <view class="card-body">
          <view class="detail-row" v-if="record.temperature">
            <text class="detail-label">体温</text>
            <text class="detail-value">{{ record.temperature }}℃</text>
          </view>
          <view class="detail-row" v-if="record.heartRate">
            <text class="detail-label">心率</text>
            <text class="detail-value">{{ record.heartRate }}次/分</text>
          </view>
          <view class="detail-row" v-if="record.respiratoryRate">
            <text class="detail-label">呼吸</text>
            <text class="detail-value">{{ record.respiratoryRate }}次/分</text>
          </view>
          <view class="detail-section" v-if="record.physicalExamination">
            <text class="section-label">检查描述</text>
            <text class="section-value">{{ record.physicalExamination }}</text>
          </view>
        </view>
      </view>

      <!-- 诊断信息 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">诊断信息</text>
        </view>
        <view class="card-body">
          <view class="detail-section">
            <text class="section-label">初步诊断</text>
            <text class="section-value">{{ record.initialDiagnosis || '-' }}</text>
          </view>
          <view class="detail-section" v-if="record.finalDiagnosis">
            <text class="section-label">确诊诊断</text>
            <text class="section-value">{{ record.finalDiagnosis }}</text>
          </view>
        </view>
      </view>

      <!-- 治疗方案 -->
      <view class="card">
        <view class="card-header">
          <text class="card-title">治疗方案</text>
        </view>
        <view class="card-body">
          <view class="detail-section" v-if="record.treatmentPlan">
            <text class="section-label">治疗方案</text>
            <text class="section-value">{{ record.treatmentPlan }}</text>
          </view>
          <view class="detail-section" v-if="record.advice">
            <text class="section-label">医嘱建议</text>
            <text class="section-value">{{ record.advice }}</text>
          </view>
        </view>
      </view>

      <!-- SOAP 记录 -->
      <view class="card" v-if="record.soap">
        <view class="card-header">
          <text class="card-title">SOAP 记录</text>
        </view>
        <view class="card-body">
          <view class="detail-section" v-if="record.soap.subjective">
            <text class="section-label">主观信息 (S)</text>
            <text class="section-value">{{ record.soap.subjective }}</text>
          </view>
          <view class="detail-section" v-if="record.soap.objective">
            <text class="section-label">客观信息 (O)</text>
            <text class="section-value">{{ record.soap.objective }}</text>
          </view>
          <view class="detail-section" v-if="record.soap.assessment">
            <text class="section-label">评估信息 (A)</text>
            <text class="section-value">{{ record.soap.assessment }}</text>
          </view>
          <view class="detail-section" v-if="record.soap.plan">
            <text class="section-label">计划信息 (P)</text>
            <text class="section-value">{{ record.soap.plan }}</text>
          </view>
        </view>
      </view>

      <!-- 检查报告 -->
      <view class="card" v-if="record.examinationReports && record.examinationReports.length > 0">
        <view class="card-header">
          <text class="card-title">检查报告</text>
        </view>
        <view class="card-body">
          <view v-for="report in record.examinationReports" :key="report.id" class="report-item">
            <view class="report-header">
              <text class="report-name">{{ report.name }}</text>
              <van-tag size="small">{{ report.type }}</van-tag>
            </view>
            <view class="report-date">{{ formatTime(report.reportDate) }}</view>
            <view class="report-result">{{ report.result }}</view>
          </view>
        </view>
      </view>

      <!-- 处方信息 -->
      <view class="card" v-if="record.prescriptions && record.prescriptions.length > 0">
        <view class="card-header">
          <text class="card-title">处方药品</text>
        </view>
        <view class="card-body">
          <view v-for="medicine in record.prescriptions" :key="medicine.medicineId" class="medicine-item">
            <view class="medicine-name">{{ medicine.medicineName }}</view>
            <view class="medicine-spec">{{ medicine.specification }}</view>
            <view class="medicine-usage">
              <text class="usage-label">用法:</text>
              <text class="usage-value">{{ medicine.usage }}</text>
            </view>
            <view class="medicine-dosage">
              <text class="usage-label">用量:</text>
              <text class="usage-value">{{ medicine.dosage }}</text>
            </view>
            <view class="medicine-frequency">
              <text class="usage-label">频率:</text>
              <text class="usage-value">{{ medicine.frequency }}</text>
            </view>
            <view class="medicine-price">
              <text class="usage-label">价格:</text>
              <text class="usage-value price-text">¥{{ medicine.price.toFixed(2) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 影像资料 -->
      <view class="card" v-if="record.images && record.images.length > 0">
        <view class="card-header">
          <text class="card-title">影像资料</text>
        </view>
        <view class="card-body">
          <view class="image-grid">
            <image
              v-for="(img, index) in record.images"
              :key="index"
              :src="img"
              class="image-item"
              mode="aspectFill"
              @click="previewImage(img)"
            />
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="action-bar" v-if="record">
      <van-button size="large" plain @click="handleBack">返回</van-button>
      <van-button size="large" type="primary" @click="handleEdit">编辑</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { MedicalRecord, PetType, PetGender } from '@/api/merchant-his'
import { getMerchantMedicalRecordById } from '@/api/merchant-his'

const loading = ref(false)
const record = ref<MedicalRecord | null>(null)
const recordId = ref<number>(0)

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    initial: 'primary',
    treatment: 'warning',
    completed: 'success',
    archived: 'default'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    initial: '初诊',
    treatment: '治疗中',
    completed: '已完成',
    archived: '已归档'
  }
  return map[status] || status
}

const getPetTypeText = (petType?: PetType) => {
  if (!petType) return '-'
  const map: Record<PetType, string> = {
    cat: '猫',
    dog: '狗',
    rabbit: '兔',
    bird: '鸟',
    other: '其他'
  }
  return map[petType] || '-'
}

const getGenderText = (gender?: PetGender) => {
  if (!gender) return '-'
  const map: Record<PetGender, string> = {
    male: '公',
    female: '母'
  }
  return map[gender] || '-'
}

const formatTime = (time?: string) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

const fetchDetail = async () => {
  loading.value = true
  try {
    const res = await getMerchantMedicalRecordById(recordId.value)
    record.value = res
  } catch (error) {
    console.error('获取病历详情失败:', error)
    uni.showToast({ title: '获取病历详情失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const previewImage = (url: string) => {
  uni.previewImage({
    urls: record.value?.images || [],
    current: url
  })
}

const handleBack = () => {
  uni.navigateBack()
}

const handleEdit = () => {
  uni.navigateTo({ url: `/pages/merchant/medical-record/edit?id=${recordId.value}` })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  recordId.value = Number(currentPage.options?.id || 0)
  if (recordId.value) {
    fetchDetail()
  }
})
</script>

<style scoped lang="scss">
.medical-record-detail {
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
  max-width: 50%;
}

.detail-section {
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f7f8fa;
}

.detail-section:last-child {
  border-bottom: none;
}

.section-label {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.section-value {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
}

.report-item {
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
}

.report-item:last-child {
  margin-bottom: 0;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.report-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.report-date {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.report-result {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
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

.medicine-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.medicine-spec {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.medicine-usage,
.medicine-dosage,
.medicine-frequency,
.medicine-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8rpx 0;
}

.usage-label {
  font-size: 26rpx;
  color: #999;
}

.usage-value {
  font-size: 26rpx;
  color: #333;
}

.price-text {
  color: #ee0a24;
  font-weight: 600;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.image-item {
  width: 100%;
  height: 200rpx;
  border-radius: 12rpx;
  border: 1rpx solid #f0f0f0;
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
