<template>
  <view class="service-edit-page">
    <view class="form-container">
      <!-- 基本信息 -->
      <view class="form-section">
        <view class="section-title">基本信息</view>
        <view class="form-item">
          <text class="form-label">服务名称 <text class="required">*</text></text>
          <input
            v-model="formData.name"
            class="form-input"
            placeholder="请输入服务名称"
            maxlength="50"
          />
        </view>
        <view class="form-item">
          <text class="form-label">服务编码</text>
          <input
            v-model="formData.code"
            class="form-input"
            placeholder="请输入服务编码（可选）"
            maxlength="20"
          />
        </view>
        <view class="form-item">
          <text class="form-label">服务分类 <text class="required">*</text></text>
          <picker
            :range="categories"
            range-key="label"
            :value="categoryIndex"
            @change="handleCategoryChange"
          >
            <view class="picker-input">
              <text>{{ selectedCategory ? selectedCategory.label : '请选择服务分类' }}</text>
            </view>
          </picker>
        </view>
        <view class="form-item">
          <text class="form-label">服务描述</text>
          <textarea
            v-model="formData.description"
            class="form-textarea"
            placeholder="请输入服务描述"
            maxlength="200"
          />
        </view>
      </view>

      <!-- 价格和时长 -->
      <view class="form-section">
        <view class="section-title">价格和时长</view>
        <view class="form-item">
          <text class="form-label">服务价格 <text class="required">*</text></text>
          <view class="price-input">
            <text class="price-symbol">¥</text>
            <input
              v-model.number="formData.price"
              type="number"
              class="form-input price-value"
              placeholder="0.00"
              step="0.01"
            />
          </view>
        </view>
        <view class="form-item">
          <text class="form-label">原价</text>
          <view class="price-input">
            <text class="price-symbol">¥</text>
            <input
              v-model.number="formData.originalPrice"
              type="number"
              class="form-input price-value"
              placeholder="0.00"
              step="0.01"
            />
          </view>
        </view>
        <view class="form-item">
          <text class="form-label">服务时长（分钟） <text class="required">*</text></text>
          <input
            v-model.number="formData.duration"
            type="number"
            class="form-input"
            placeholder="请输入服务时长"
          />
          <text class="form-tip">{{ formatDuration(formData.duration) }}</text>
        </view>
      </view>

      <!-- 服务图片 -->
      <view class="form-section">
        <view class="section-title">服务图片</view>
        <view class="image-uploader">
          <view class="image-list">
            <view
              v-for="(img, index) in imageList"
              :key="index"
              class="image-item"
            >
              <image :src="img" class="uploaded-image" mode="aspectFill" />
              <view class="image-delete" @click="handleDeleteImage(index)">
                <text class="delete-icon">✕</text>
              </view>
            </view>
            <view
              v-if="imageList.length < 9"
              class="upload-btn"
              @click="handleChooseImage"
            >
              <text class="upload-icon">+</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 服务流程和标准 -->
      <view class="form-section">
        <view class="section-title">服务流程和标准</view>
        <view class="form-item">
          <text class="form-label">服务流程</text>
          <textarea
            v-model="formData.serviceProcess"
            class="form-textarea"
            placeholder="请输入服务流程说明"
            maxlength="500"
          />
        </view>
        <view class="form-item">
          <text class="form-label">服务标准</text>
          <textarea
            v-model="formData.serviceStandard"
            class="form-textarea"
            placeholder="请输入服务标准说明"
            maxlength="500"
          />
        </view>
      </view>

      <!-- 其他设置 -->
      <view class="form-section">
        <view class="section-title">其他设置</view>
        <view class="form-item">
          <view class="form-label-row">
            <text class="form-label">设为热门服务</text>
            <switch
              :checked="formData.isPopular === 1"
              color="#07c160"
              @change="handlePopularChange"
            />
          </view>
          <text class="form-tip">热门服务将在首页优先展示</text>
        </view>
        <view class="form-item">
          <view class="form-label-row">
            <text class="form-label">启用服务</text>
            <switch
              :checked="formData.status === 1"
              color="#07c160"
              @change="handleStatusChange"
            />
          </view>
          <text class="form-tip">禁用后用户无法查看和预约该服务</text>
        </view>
      </view>

      <!-- 提交按钮 -->
      <view class="submit-bar">
        <button class="submit-btn" @click="handleSubmit" :disabled="submitting">
          {{ submitting ? '提交中...' : '保存服务' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import type {
  ServiceItem,
  ServiceType,
  CreateServiceItemParams,
  UpdateServiceItemParams
} from '@/api/merchant-service-item'
import {
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  serviceCategories
} from '@/api/merchant-service-item'

const submitting = ref(false)
const serviceId = ref<number>()
const imageList = ref<string[]>([])

const formData = reactive<Partial<ServiceItem>>({
  name: '',
  code: '',
  description: '',
  type: 'grooming',
  price: 0,
  originalPrice: undefined,
  duration: 60,
  images: '',
  status: 1,
  isPopular: 0,
  serviceProcess: '',
  serviceStandard: ''
})

const categories = serviceCategories

const categoryIndex = computed(() => {
  if (!formData.type) return 0
  return categories.findIndex(c => c.value === formData.type)
})

const selectedCategory = computed(() => {
  if (!formData.type) return null
  return categories.find(c => c.value === formData.type) || null
})

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '0 分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const handleCategoryChange = (e: any) => {
  const index = e.detail.value
  if (index >= 0 && index < categories.length) {
    formData.type = categories[index].value as ServiceType
  }
}

const handlePopularChange = (e: any) => {
  formData.isPopular = e.detail.value ? 1 : 0
}

const handleStatusChange = (e: any) => {
  formData.status = e.detail.value ? 1 : 0
}

const handleChooseImage = async () => {
  try {
    const { tempFilePaths } = await uni.chooseImage({
      count: 9 - imageList.value.length,
      sourceType: ['album', 'camera']
    })

    // 这里应该上传图片到服务器，返回图片 URL
    // 为了演示，我们直接使用本地路径
    imageList.value.push(...tempFilePaths)
    formData.images = imageList.value.join(',')
  } catch (error) {
    console.error('选择图片失败:', error)
  }
}

const handleDeleteImage = (index: number) => {
  imageList.value.splice(index, 1)
  formData.images = imageList.value.join(',')
}

const loadServiceDetail = async (id: number) => {
  try {
    const detail = await getServiceItemDetail(id)
    Object.assign(formData, detail)
    if (detail.images) {
      imageList.value = detail.images.split(',')
    }
  } catch (error: any) {
    console.error('获取服务详情失败:', error)
    uni.showToast({ title: error.message || '获取服务详情失败', icon: 'none' })
  }
}

const validateForm = () => {
  if (!formData.name) {
    uni.showToast({ title: '请输入服务名称', icon: 'none' })
    return false
  }
  if (!formData.type) {
    uni.showToast({ title: '请选择服务分类', icon: 'none' })
    return false
  }
  if (!formData.price || formData.price <= 0) {
    uni.showToast({ title: '请输入正确的服务价格', icon: 'none' })
    return false
  }
  if (!formData.duration || formData.duration <= 0) {
    uni.showToast({ title: '请输入正确的服务时长', icon: 'none' })
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    submitting.value = true

    const data: any = {
      name: formData.name,
      code: formData.code,
      description: formData.description,
      type: formData.type!,
      price: formData.price,
      originalPrice: formData.originalPrice,
      duration: formData.duration,
      images: formData.images,
      serviceProcess: formData.serviceProcess,
      serviceStandard: formData.serviceStandard,
      isPopular: formData.isPopular,
      status: formData.status
    }

    if (serviceId.value) {
      await updateServiceItem(serviceId.value, data)
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await createServiceItem(data)
      uni.showToast({ title: '创建成功', icon: 'success' })
    }

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error: any) {
    console.error('保存失败:', error)
    uni.showToast({ title: error.message || '保存失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onLoad((options) => {
  if (options.id) {
    serviceId.value = parseInt(options.id)
    loadServiceDetail(serviceId.value)
  }
})
</script>

<style scoped lang="scss">
.service-edit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.form-container {
  padding: 20rpx;
}

.form-section {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.form-item {
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
}

.required {
  color: #ee0a24;
}

.form-input,
.picker-input,
.form-textarea {
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #333;
  width: 100%;
}

.form-textarea {
  min-height: 160rpx;
  line-height: 1.6;
}

.picker-input {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-input {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 0 20rpx;
}

.price-symbol {
  font-size: 28rpx;
  color: #ee0a24;
  font-weight: 600;
}

.price-value {
  flex: 1;
  border: none;
  background: transparent;
  font-weight: 600;
  color: #ee0a24;
}

.form-tip {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
  display: block;
}

.form-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.image-uploader {
  margin-top: 16rpx;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.image-item {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.uploaded-image {
  width: 100%;
  height: 100%;
}

.image-delete {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 48rpx;
  height: 48rpx;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-icon {
  color: #fff;
  font-size: 28rpx;
}

.upload-btn {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
  border: 2rpx dashed #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-icon {
  font-size: 64rpx;
  color: #999;
  font-weight: 300;
}

.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.submit-btn {
  background: linear-gradient(135deg, #07c160, #06ad56);
  color: #fff;
  border: none;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 30rpx;
  font-weight: 500;
  width: 100%;

  &:disabled {
    opacity: 0.6;
  }
}
</style>
