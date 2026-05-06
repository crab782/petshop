<template>
  <view class="page">
    <scroll-view class="content" scroll-y>
      <!-- 宠物信息卡片 -->
      <view class="pet-card">
        <image
          class="pet-image"
          :src="petInfo?.image || getDefaultPetImage(petInfo?.type)"
          mode="aspectFill"
          lazy-load
        />
        <view class="pet-info">
          <view class="pet-header">
            <text class="pet-name">{{ petInfo?.name }}</text>
            <view class="gender-tag" :class="petInfo?.gender">
              {{ getGenderText(petInfo?.gender || '') }}
            </view>
          </view>
          <text class="pet-breed">{{ petInfo?.breed }} · {{ petInfo?.age }}岁</text>
        </view>
      </view>

      <!-- 基本信息 -->
      <view class="form-section">
        <view class="section-title">基本信息</view>
        
        <view class="form-item">
          <text class="form-label required">姓名</text>
          <input
            v-model="form.userName"
            class="form-input"
            placeholder="请输入您的真实姓名"
            maxlength="20"
          />
        </view>

        <view class="form-item">
          <text class="form-label required">联系方式</text>
          <input
            v-model="form.userPhone"
            class="form-input"
            type="number"
            placeholder="请输入手机号码"
            maxlength="11"
          />
        </view>

        <view class="form-item">
          <text class="form-label required">居住地址</text>
          <textarea
            v-model="form.userAddress"
            class="form-textarea"
            placeholder="请输入详细居住地址"
            maxlength="255"
            :auto-height="true"
          />
        </view>
      </view>

      <!-- 领养原因 -->
      <view class="form-section">
        <view class="section-title">领养信息</view>

        <view class="form-item">
          <text class="form-label required">领养原因</text>
          <textarea
            v-model="form.reason"
            class="form-textarea"
            placeholder="请详细说明您为什么想领养这只宠物，以及您将如何照顾它"
            maxlength="500"
            :auto-height="true"
          />
          <text class="char-count">{{ form.reason.length }}/500</text>
        </view>

        <view class="form-item">
          <text class="form-label">养宠经验</text>
          <textarea
            v-model="form.experience"
            class="form-textarea"
            placeholder="请描述您的养宠经验（如有）"
            maxlength="500"
            :auto-height="true"
          />
          <text class="char-count">{{ form.experience.length }}/500</text>
        </view>
      </view>

      <!-- 条件确认 -->
      <view class="form-section">
        <view class="section-title">条件确认</view>

        <view class="checkbox-item">
          <view class="checkbox-left">
            <text class="checkbox-label">是否有稳定工作</text>
          </view>
          <view class="checkbox-group">
            <view
              class="checkbox-btn"
              :class="{ active: form.hasJob }"
              @click="form.hasJob = true"
            >
              是
            </view>
            <view
              class="checkbox-btn"
              :class="{ active: !form.hasJob }"
              @click="form.hasJob = false"
            >
              否
            </view>
          </view>
        </view>

        <view class="checkbox-item">
          <view class="checkbox-left">
            <text class="checkbox-label">是否有稳定住房</text>
          </view>
          <view class="checkbox-group">
            <view
              class="checkbox-btn"
              :class="{ active: form.hasHouse }"
              @click="form.hasHouse = true"
            >
              是
            </view>
            <view
              class="checkbox-btn"
              :class="{ active: !form.hasHouse }"
              @click="form.hasHouse = false"
            >
              否
            </view>
          </view>
        </view>

        <view class="checkbox-item">
          <view class="checkbox-left">
            <text class="checkbox-label">家人是否同意</text>
          </view>
          <view class="checkbox-group">
            <view
              class="checkbox-btn"
              :class="{ active: form.familySupport }"
              @click="form.familySupport = true"
            >
              是
            </view>
            <view
              class="checkbox-btn"
              :class="{ active: !form.familySupport }"
              @click="form.familySupport = false"
            >
              否
            </view>
          </view>
        </view>

        <view class="checkbox-item">
          <view class="checkbox-left">
            <text class="checkbox-label">是否接受定期回访</text>
          </view>
          <view class="checkbox-group">
            <view
              class="checkbox-btn"
              :class="{ active: form.agreeToVisit }"
              @click="form.agreeToVisit = true"
            >
              是
            </view>
            <view
              class="checkbox-btn"
              :class="{ active: !form.agreeToVisit }"
              @click="form.agreeToVisit = false"
            >
              否
            </view>
          </view>
        </view>
      </view>

      <!-- 温馨提示 -->
      <view class="tips-section">
        <view class="tips-title">温馨提示</view>
        <view class="tips-content">
          <text class="tips-text">1. 请确保填写的信息真实有效</text>
          <text class="tips-text">2. 提交申请后，送养人会查看您的申请信息</text>
          <text class="tips-text">3. 审核通过后，送养人会与您联系安排见面</text>
          <text class="tips-text">4. 请勿重复提交申请</text>
        </view>
      </view>
    </scroll-view>

    <!-- 提交按钮 -->
    <view class="submit-bar">
      <button class="submit-button" :loading="submitting" @click="handleSubmit">
        提交申请
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getAdoptionDetail, submitAdoptionApply, type AdoptionPet } from '@/api/adoption'

/**
 * 申请表单接口
 */
interface AdoptionForm {
  userName: string
  userPhone: string
  userAddress: string
  reason: string
  experience: string
  hasJob: boolean
  hasHouse: boolean
  familySupport: boolean
  agreeToVisit: boolean
}

/**
 * 响应式数据
 */
const petId = ref<number>(0)
const petInfo = ref<AdoptionPet | null>(null)
const submitting = ref(false)

const form = ref<AdoptionForm>({
  userName: '',
  userPhone: '',
  userAddress: '',
  reason: '',
  experience: '',
  hasJob: true,
  hasHouse: true,
  familySupport: true,
  agreeToVisit: true
})

/**
 * 获取默认宠物图片
 */
const getDefaultPetImage = (type?: string): string => {
  if (!type) return 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200'
  const images: Record<string, string> = {
    cat: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200',
    dog: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=200',
    other: 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=200'
  }
  return images[type] || images.other
}

/**
 * 获取性别文本
 */
const getGenderText = (gender: string): string => {
  return gender === 'male' ? '公' : '母'
}

/**
 * 加载宠物信息
 */
const loadPetInfo = async () => {
  if (!petId.value) {
    uni.showToast({ title: '宠物 ID 无效', icon: 'none' })
    return
  }

  try {
    const res = await getAdoptionDetail(petId.value)
    petInfo.value = res
  } catch (error) {
    console.error('获取宠物信息失败:', error)
    uni.showToast({ title: '加载宠物信息失败', icon: 'none' })
  }
}

/**
 * 验证表单
 */
const validateForm = (): boolean => {
  if (!form.value.userName.trim()) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return false
  }

  if (!form.value.userPhone.trim()) {
    uni.showToast({ title: '请输入联系方式', icon: 'none' })
    return false
  }

  const phoneReg = /^1[3-9]\d{9}$/
  if (!phoneReg.test(form.value.userPhone)) {
    uni.showToast({ title: '请输入正确的手机号码', icon: 'none' })
    return false
  }

  if (!form.value.userAddress.trim()) {
    uni.showToast({ title: '请输入居住地址', icon: 'none' })
    return false
  }

  if (!form.value.reason.trim()) {
    uni.showToast({ title: '请输入领养原因', icon: 'none' })
    return false
  }

  if (form.value.reason.length < 20) {
    uni.showToast({ title: '领养原因不少于 20 字', icon: 'none' })
    return false
  }

  if (!form.value.hasJob) {
    uni.showToast({ title: '需要有稳定工作', icon: 'none' })
    return false
  }

  if (!form.value.hasHouse) {
    uni.showToast({ title: '需要有稳定住房', icon: 'none' })
    return false
  }

  if (!form.value.familySupport) {
    uni.showToast({ title: '需要家人同意', icon: 'none' })
    return false
  }

  if (!form.value.agreeToVisit) {
    uni.showToast({ title: '需要接受回访', icon: 'none' })
    return false
  }

  return true
}

/**
 * 提交申请
 */
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  submitting.value = true

  try {
    await submitAdoptionApply({
      petId: petId.value,
      ...form.value
    })

    uni.showToast({
      title: '申请提交成功',
      icon: 'success'
    })

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('提交申请失败:', error)
    uni.showToast({
      title: '提交失败，请重试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}

/**
 * 页面加载
 */
onLoad((options) => {
  if (options.petId) {
    petId.value = parseInt(options.petId)
  }
})

/**
 * 初始化加载
 */
onMounted(() => {
  loadPetInfo()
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

/* 宠物卡片 */
.pet-card {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.pet-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.pet-info {
  flex: 1;
}

.pet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.pet-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.gender-tag {
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  
  &.male {
    background-color: #e3f2fd;
    color: #2196f3;
  }
  
  &.female {
    background-color: #fce4ec;
    color: #e91e63;
  }
}

.pet-breed {
  display: block;
  font-size: 26rpx;
  color: #999999;
}

/* 表单区域 */
.form-section {
  background-color: #ffffff;
  padding: 32rpx 24rpx;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 24rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.form-item {
  margin-bottom: 24rpx;
  position: relative;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 26rpx;
  color: #333333;
  margin-bottom: 12rpx;
  
  &.required::before {
    content: '* ';
    color: #ff4d4f;
  }
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 20rpx 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333333;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
  
  &:focus {
    background-color: #ffffff;
    border-color: #07c160;
  }
}

.form-textarea {
  min-height: 160rpx;
}

.char-count {
  position: absolute;
  right: 24rpx;
  bottom: 8rpx;
  font-size: 22rpx;
  color: #cccccc;
}

/* 复选框 */
.checkbox-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.checkbox-item:last-child {
  border-bottom: none;
}

.checkbox-left {
  flex: 1;
}

.checkbox-label {
  font-size: 28rpx;
  color: #333333;
}

.checkbox-group {
  display: flex;
  gap: 16rpx;
}

.checkbox-btn {
  padding: 12rpx 32rpx;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #666666;
  background-color: #f7f8fa;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
  
  &.active {
    background-color: #e8f5e9;
    color: #07c160;
    border-color: #07c160;
  }
}

/* 提示区域 */
.tips-section {
  background-color: #fff3e0;
  border-left: 4rpx solid #ff9800;
  padding: 24rpx;
  margin: 24rpx;
  border-radius: 8rpx;
}

.tips-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16rpx;
}

.tips-content {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.tips-text {
  font-size: 24rpx;
  color: #666666;
  line-height: 1.6;
}

/* 提交按钮 */
.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 24rpx;
  background-color: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.submit-button {
  width: 100%;
  height: 80rpx;
  border-radius: 40rpx;
  border: none;
  background-color: #07c160;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
}
</style>
