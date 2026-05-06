<template>
  <view class="page">
    <scroll-view class="content" scroll-y>
      <!-- 宠物图片 -->
      <view class="image-section">
        <image
          class="main-image"
          :src="petDetail?.image || getDefaultPetImage(petDetail?.type)"
          mode="aspectFill"
          lazy-load
          @click="previewImages"
        />
        <view class="status-badge" :class="petDetail?.status">
          {{ getStatusText(petDetail?.status || '') }}
        </view>
      </view>

      <!-- 基本信息 -->
      <view class="card">
        <view class="card-header">
          <text class="pet-name">{{ petDetail?.name }}</text>
          <view class="gender-badge" :class="petDetail?.gender">
            {{ getGenderText(petDetail?.gender || '') }}
          </view>
        </view>

        <view class="basic-info">
          <view class="info-row">
            <text class="info-label">品种</text>
            <text class="info-value">{{ petDetail?.breed }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">年龄</text>
            <text class="info-value">{{ petDetail?.age }}岁</text>
          </view>
          <view class="info-row">
            <text class="info-label">性别</text>
            <text class="info-value">{{ getGenderText(petDetail?.gender || '') }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">位置</text>
            <text class="info-value">{{ petDetail?.location }}</text>
          </view>
        </view>

        <view class="health-tags">
          <view class="health-tag" :class="petDetail?.sterilized ? 'success' : 'info'">
            {{ petDetail?.sterilized ? '已绝育' : '未绝育' }}
          </view>
          <view class="health-tag success">已疫苗</view>
          <view class="health-tag primary">健康</view>
        </view>
      </view>

      <!-- 宠物介绍 -->
      <view class="card">
        <view class="card-title">宠物介绍</view>
        <view class="section-content">
          <view class="section-item">
            <text class="section-label">宠物故事</text>
            <text class="section-text">{{ petDetail?.story || petDetail?.description || '暂无介绍' }}</text>
          </view>

          <view v-if="petDetail?.personality" class="section-item">
            <text class="section-label">性格特点</text>
            <text class="section-text">{{ petDetail.personality }}</text>
          </view>

          <view v-if="petDetail?.specialNeeds" class="section-item">
            <text class="section-label">特殊需求</text>
            <text class="section-text">{{ petDetail.specialNeeds }}</text>
          </view>
        </view>
      </view>

      <!-- 健康状况 -->
      <view class="card">
        <view class="card-title">健康状况</view>
        <view class="section-content">
          <view class="health-info-item">
            <text class="health-label">健康状态</text>
            <text class="health-value">{{ petDetail?.healthStatus || '健康' }}</text>
          </view>
          <view class="health-info-item">
            <text class="health-label">疫苗情况</text>
            <text class="health-value">{{ petDetail?.vaccinationStatus || '已完成基础疫苗接种' }}</text>
          </view>
          <view class="health-info-item">
            <text class="health-label">绝育情况</text>
            <text class="health-value">{{ petDetail?.sterilized ? '已绝育' : '未绝育' }}</text>
          </view>
        </view>
      </view>

      <!-- 领养要求 -->
      <view class="card">
        <view class="card-title">领养要求</view>
        <view class="section-content">
          <view class="notice-box">
            <text class="notice-title">领养须知</text>
            <text class="notice-desc">领养宠物需要满足以下条件，请仔细阅读并确保能够做到</text>
          </view>

          <view class="requirements">
            <text class="requirements-text">{{ petDetail?.adoptionRequirements || '暂无特殊要求' }}</text>
          </view>

          <view class="requirement-list">
            <text class="list-title">基本要求：</text>
            <view class="list-item">
              <text class="item-dot">•</text>
              <text class="item-text">有稳定的住所和收入来源</text>
            </view>
            <view class="list-item">
              <text class="item-dot">•</text>
              <text class="item-text">家人同意并支持领养</text>
            </view>
            <view class="list-item">
              <text class="item-dot">•</text>
              <text class="item-text">愿意为宠物提供良好的生活环境</text>
            </view>
            <view class="list-item">
              <text class="item-dot">•</text>
              <text class="item-text">定期接种疫苗和体检</text>
            </view>
            <view class="list-item">
              <text class="item-dot">•</text>
              <text class="item-text">科学喂养，不离不弃</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 送养人信息 -->
      <view class="card">
        <view class="card-title">送养人信息</view>
        <view class="section-content">
          <view class="contact-info">
            <view class="contact-row">
              <text class="contact-icon">📍</text>
              <text class="contact-text">{{ petDetail?.location }}</text>
            </view>
            <view class="contact-row">
              <text class="contact-icon">📞</text>
              <text class="contact-text">{{ petDetail?.contactPhone || '暂未公开' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 我的申请状态 -->
      <view v-if="application" class="card">
        <view class="card-title">我的申请</view>
        <view class="section-content">
          <view class="application-status" :class="application.status">
            <view class="status-icon">
              <text v-if="application.status === 'approved'">✅</text>
              <text v-else-if="application.status === 'rejected'">❌</text>
              <text v-else>⏳</text>
            </view>
            <view class="status-info">
              <text class="status-title">
                {{ application.status === 'approved' ? '申请已通过' : application.status === 'rejected' ? '申请未通过' : '审核中' }}
              </text>
              <text class="status-desc">
                {{ application.status === 'approved' ? '请尽快联系送养人办理领养手续' : application.status === 'rejected' ? '很遗憾，请继续关注其他宠物' : '我们会尽快审核您的申请' }}
              </text>
            </view>
          </view>

          <view class="application-detail">
            <view class="detail-row">
              <text class="detail-label">申请时间</text>
              <text class="detail-value">{{ formatDate(application.appliedAt) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">领养原因</text>
              <text class="detail-value">{{ application.reason }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">养宠经验</text>
              <text class="detail-value">{{ application.experience || '无' }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="action-bar">
      <view class="action-left">
        <view class="action-icon" @click="contactOwner">
          <text class="icon">📞</text>
          <text class="text">联系</text>
        </view>
      </view>
      <view class="action-right">
        <button
          v-if="canApply"
          class="apply-button primary"
          @click="goToApply"
        >
          立即申请
        </button>
        <button v-else-if="application" class="apply-button disabled" disabled>
          已申请
        </button>
        <button v-else class="apply-button disabled" disabled>
          不可申请
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  getAdoptionDetail,
  checkAdoptionStatus,
  type AdoptionPet,
  type AdoptionApplication
} from '@/api/adoption'

/**
 * 响应式数据
 */
const petId = ref<number>(0)
const petDetail = ref<AdoptionPet | null>(null)
const application = ref<AdoptionApplication | null>(null)
const loading = ref(false)

/**
 * 计算是否可以申请
 */
const canApply = computed(() => {
  return petDetail.value?.status === 'available' && !application.value
})

/**
 * 获取默认宠物图片
 */
const getDefaultPetImage = (type?: string): string => {
  if (!type) return 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600'
  const images: Record<string, string> = {
    cat: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600',
    dog: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600',
    other: 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=600'
  }
  return images[type] || images.other
}

/**
 * 获取状态文本
 */
const getStatusText = (status: string): string => {
  const texts: Record<string, string> = {
    available: '可领养',
    pending: '审核中',
    adopted: '已领养'
  }
  return texts[status] || status
}

/**
 * 获取性别文本
 */
const getGenderText = (gender: string): string => {
  return gender === 'male' ? '公' : '母'
}

/**
 * 格式化日期
 */
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

/**
 * 加载宠物详情
 */
const loadPetDetail = async () => {
  if (!petId.value) {
    uni.showToast({ title: '宠物 ID 无效', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await getAdoptionDetail(petId.value)
    petDetail.value = res
    await checkApplicationStatus(petId.value)
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 检查申请状态
 */
const checkApplicationStatus = async (petId: number) => {
  try {
    const res = await checkAdoptionStatus(petId)
    application.value = res
  } catch (error) {
    console.error('检查申请状态失败:', error)
  }
}

/**
 * 预览图片
 */
const previewImages = () => {
  const images = petDetail.value?.images || [
    petDetail.value?.image || getDefaultPetImage(petDetail.value?.type)
  ]
  uni.previewImage({
    urls: images,
    current: 0
  })
}

/**
 * 联系送养人
 */
const contactOwner = () => {
  if (!petDetail.value?.contactPhone) {
    uni.showToast({ title: '暂无联系方式', icon: 'none' })
    return
  }
  uni.makePhoneCall({
    phoneNumber: petDetail.value.contactPhone
  })
}

/**
 * 跳转申请页
 */
const goToApply = () => {
  uni.navigateTo({
    url: `/pages/adoption/apply?petId=${petId.value}`
  })
}

/**
 * 页面加载
 */
onLoad((options) => {
  if (options.id) {
    petId.value = parseInt(options.id)
  }
})

/**
 * 初始化加载
 */
onMounted(() => {
  loadPetDetail()
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

.content {
  flex: 1;
  padding-bottom: 140rpx;
}

/* 图片区域 */
.image-section {
  position: relative;
  width: 100%;
  height: 500rpx;
  background-color: #ffffff;
}

.main-image {
  width: 100%;
  height: 100%;
}

.status-badge {
  position: absolute;
  top: 24rpx;
  right: 24rpx;
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  font-size: 24rpx;
  color: #ffffff;
  font-weight: 500;
  
  &.available {
    background-color: #07c160;
  }
  
  &.pending {
    background-color: #faad14;
  }
  
  &.adopted {
    background-color: #999999;
  }
}

/* 卡片样式 */
.card {
  background-color: #ffffff;
  margin: 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 32rpx 24rpx;
}

.pet-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.gender-badge {
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  
  &.male {
    background-color: #e3f2fd;
    color: #2196f3;
  }
  
  &.female {
    background-color: #fce4ec;
    color: #e91e63;
  }
}

.card-title {
  padding: 32rpx 32rpx 24rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  border-bottom: 1rpx solid #f0f0f0;
}

/* 基本信息 */
.basic-info {
  padding: 0 32rpx 24rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 26rpx;
  color: #999999;
}

.info-value {
  font-size: 26rpx;
  color: #333333;
  font-weight: 500;
}

/* 健康标签 */
.health-tags {
  display: flex;
  gap: 16rpx;
  padding: 0 32rpx 32rpx;
}

.health-tag {
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  
  &.success {
    background-color: #e8f5e9;
    color: #4caf50;
  }
  
  &.primary {
    background-color: #e3f2fd;
    color: #2196f3;
  }
  
  &.info {
    background-color: #f5f5f5;
    color: #999999;
  }
}

/* 内容区域 */
.section-content {
  padding: 0 32rpx 32rpx;
}

.section-item {
  margin-bottom: 32rpx;
}

.section-item:last-child {
  margin-bottom: 0;
}

.section-label {
  display: block;
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 12rpx;
}

.section-text {
  display: block;
  font-size: 28rpx;
  color: #666666;
  line-height: 1.8;
}

/* 健康信息 */
.health-info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.health-info-item:last-child {
  border-bottom: none;
}

.health-label {
  font-size: 26rpx;
  color: #999999;
}

.health-value {
  font-size: 26rpx;
  color: #333333;
}

/* 提示框 */
.notice-box {
  padding: 24rpx;
  background-color: #fff3e0;
  border-left: 4rpx solid #ff9800;
  border-radius: 8rpx;
  margin-bottom: 24rpx;
}

.notice-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
}

.notice-desc {
  display: block;
  font-size: 24rpx;
  color: #666666;
  line-height: 1.6;
}

/* 领养要求 */
.requirements {
  margin-bottom: 24rpx;
}

.requirements-text {
  display: block;
  font-size: 28rpx;
  color: #666666;
  line-height: 1.8;
  white-space: pre-wrap;
}

/* 列表 */
.requirement-list {
  .list-title {
    display: block;
    font-size: 26rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 16rpx;
  }
}

.list-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12rpx;
}

.item-dot {
  font-size: 24rpx;
  color: #07c160;
  margin-right: 12rpx;
}

.item-text {
  flex: 1;
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
}

/* 联系信息 */
.contact-info {
  .contact-row {
    display: flex;
    align-items: center;
    margin-bottom: 16rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
}

.contact-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.contact-text {
  font-size: 28rpx;
  color: #333333;
}

/* 申请状态 */
.application-status {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 12rpx;
  margin-bottom: 24rpx;
  
  &.approved {
    background-color: #e8f5e9;
  }
  
  &.rejected {
    background-color: #ffebee;
  }
  
  &.pending {
    background-color: #fff3e0;
  }
}

.status-icon {
  font-size: 48rpx;
  margin-right: 24rpx;
}

.status-info {
  flex: 1;
}

.status-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
}

.status-desc {
  display: block;
  font-size: 24rpx;
  color: #666666;
  line-height: 1.5;
}

/* 申请详情 */
.application-detail {
  .detail-row {
    display: flex;
    flex-direction: column;
    margin-bottom: 20rpx;
    
    &:last-child {
      margin-bottom: 0;
    }
  }
}

.detail-label {
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.detail-value {
  font-size: 26rpx;
  color: #333333;
  line-height: 1.6;
}

/* 底部操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  background-color: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.action-left {
  display: flex;
  align-items: center;
}

.action-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 32rpx;
}

.icon {
  font-size: 40rpx;
  margin-bottom: 4rpx;
}

.text {
  font-size: 22rpx;
  color: #666666;
}

.action-right {
  flex: 1;
}

.apply-button {
  width: 100%;
  height: 80rpx;
  border-radius: 40rpx;
  border: none;
  font-size: 30rpx;
  font-weight: 600;
  
  &.primary {
    background-color: #07c160;
    color: #ffffff;
  }
  
  &.disabled {
    background-color: #f5f5f5;
    color: #999999;
  }
}
</style>
