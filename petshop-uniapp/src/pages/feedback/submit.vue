<template>
  <view class="feedback-submit-page">
    <view class="feedback-form">
      <!-- 反馈类型选择 -->
      <view class="form-section">
        <text class="section-title">反馈类型</text>
        <view class="type-selector">
          <view
            v-for="type in feedbackTypes"
            :key="type.value"
            class="type-item"
            :class="{ 'type-item-active': formData.type === type.value }"
            @click="selectType(type.value)"
          >
            <text class="type-icon">{{ type.icon }}</text>
            <text class="type-label">{{ type.label }}</text>
          </view>
        </view>
      </view>

      <!-- 评分 (可选) -->
      <view class="form-section">
        <text class="section-title">满意度评分</text>
        <view class="rating-section">
          <StarRating
            v-model="formData.rating"
            :size="32"
            :allow-half="true"
            active-color="#ff9900"
            inactive-color="#cccccc"
          />
          <text v-if="formData.rating" class="rating-text">
            {{ getRatingText(formData.rating) }}
          </text>
        </view>
      </view>

      <!-- 反馈内容 -->
      <view class="form-section">
        <text class="section-title">
          反馈内容
          <text class="required">*</text>
        </text>
        <textarea
          v-model="formData.content"
          class="content-input"
          placeholder="请详细描述您遇到的问题或建议，我们将认真倾听..."
          maxlength="500"
          :auto-height="true"
        />
        <text class="char-count">{{ formData.content.length }}/500</text>
      </view>

      <!-- 截图上传 -->
      <view class="form-section">
        <text class="section-title">截图上传</text>
        <view class="image-uploader">
          <view
            v-for="(image, index) in formData.images"
            :key="index"
            class="image-item"
          >
            <image :src="image" class="uploaded-image" mode="aspectFill" />
            <view class="image-delete" @click="deleteImage(index)">
              <text class="delete-icon">×</text>
            </view>
          </view>
          <view
            v-if="formData.images.length < maxImages"
            class="upload-btn"
            @click="uploadImage"
          >
            <text class="upload-icon">+</text>
            <text class="upload-text">上传截图</text>
          </view>
        </view>
      </view>

      <!-- 联系方式 (可选) -->
      <view class="form-section">
        <text class="section-title">联系方式</text>
        <input
          v-model="formData.contact"
          class="contact-input"
          placeholder="您的手机号或微信 (选填，方便我们回复您)"
          type="text"
        />
      </view>

      <!-- 提交按钮 -->
      <view class="submit-section">
        <button class="submit-btn" :loading="submitting" @click="handleSubmit">
          {{ submitting ? '提交中...' : '提交反馈' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { submitFeedback } from '@/api/feedback'
import StarRating from '@/components/StarRating.vue'

/**
 * 反馈类型选项
 */
interface FeedbackTypeOption {
  value: 'bug' | 'suggestion' | 'other'
  label: string
  icon: string
}

const feedbackTypes: FeedbackTypeOption[] = [
  { value: 'bug', label: '问题反馈', icon: '🐛' },
  { value: 'suggestion', label: '功能建议', icon: '💡' },
  { value: 'other', label: '其他', icon: '💬' }
]

const maxImages = 9

const formData = reactive({
  type: 'bug' as 'bug' | 'suggestion' | 'other',
  content: '',
  images: [] as string[],
  contact: '',
  rating: 0 as number
})

const submitting = ref(false)

/**
 * 选择反馈类型
 */
const selectType = (type: 'bug' | 'suggestion' | 'other') => {
  formData.type = type
}

/**
 * 获取评分文字
 */
const getRatingText = (rating: number): string => {
  const texts: Record<number, string> = {
    1: '非常不满意',
    2: '不满意',
    3: '一般',
    4: '满意',
    5: '非常满意'
  }
  return texts[Math.round(rating)] || ''
}

/**
 * 上传图片
 */
const uploadImage = () => {
  if (formData.images.length >= maxImages) {
    uni.showToast({
      title: `最多上传${maxImages}张图片`,
      icon: 'none'
    })
    return
  }

  uni.chooseImage({
    count: maxImages - formData.images.length,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const tempFilePaths = res.tempFilePaths
      formData.images.push(...tempFilePaths)
    },
    fail: (err) => {
      console.error('选择图片失败:', err)
      uni.showToast({
        title: '选择图片失败',
        icon: 'none'
      })
    }
  })
}

/**
 * 删除图片
 */
const deleteImage = (index: number) => {
  formData.images.splice(index, 1)
}

/**
 * 验证表单
 */
const validateForm = (): boolean => {
  if (!formData.content.trim()) {
    uni.showToast({
      title: '请填写反馈内容',
      icon: 'none'
    })
    return false
  }

  if (formData.content.length > 500) {
    uni.showToast({
      title: '反馈内容不能超过 500 字',
      icon: 'none'
    })
    return false
  }

  return true
}

/**
 * 提交反馈
 */
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  submitting.value = true

  try {
    // 实际场景中，这里需要先将图片上传到服务器，获取图片 URL
    // 简化版本：直接使用本地路径或空数组
    const imageUrls = formData.images.length > 0 ? formData.images : []

    await submitFeedback({
      type: formData.type,
      content: formData.content,
      images: imageUrls,
      contact: formData.contact,
      rating: formData.rating || undefined
    })

    uni.showToast({
      title: '提交成功',
      icon: 'success'
    })

    // 重置表单
    setTimeout(() => {
      formData.type = 'bug'
      formData.content = ''
      formData.images = []
      formData.contact = ''
      formData.rating = 0
      uni.navigateBack()
    }, 1500)
  } catch (error: any) {
    console.error('提交反馈失败:', error)
    uni.showToast({
      title: error?.message || '提交失败，请稍后重试',
      icon: 'none'
    })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped lang="scss">
.feedback-submit-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 20px;
}

.feedback-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16px;

  .required {
    color: #ff4d4f;
    margin-left: 4px;
  }
}

.type-selector {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.type-item {
  flex: 1;
  min-width: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background-color: #f7f8fa;
  border-radius: 8px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  cursor: pointer;

  &:active {
    transform: scale(0.95);
  }

  &-active {
    background-color: #e6f7ff;
    border-color: #1989fa;
  }

  .type-icon {
    font-size: 28px;
    margin-bottom: 8px;
  }

  .type-label {
    font-size: 14px;
    color: #666666;
  }
}

.rating-section {
  display: flex;
  align-items: center;
  gap: 16px;

  .rating-text {
    font-size: 14px;
    color: #ff9900;
    font-weight: 500;
  }
}

.content-input {
  width: 100%;
  min-height: 120px;
  padding: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: #333333;
  background-color: #f7f8fa;
  border-radius: 8px;
  border: 1px solid #eeeeee;
  box-sizing: border-box;
}

.char-count {
  display: block;
  text-align: right;
  font-size: 12px;
  color: #999999;
  margin-top: 8px;
}

.image-uploader {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f7f8fa;

  .uploaded-image {
    width: 100%;
    height: 100%;
  }

  .image-delete {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 24px;
    height: 24px;
    background-color: rgba(0, 0, 0, 0.6);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;

    .delete-icon {
      color: #ffffff;
      font-size: 18px;
      line-height: 1;
    }
  }
}

.upload-btn {
  width: 100px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f7f8fa;
  border-radius: 8px;
  border: 2px dashed #dddddd;
  cursor: pointer;

  &:active {
    background-color: #eeeeee;
  }

  .upload-icon {
    font-size: 32px;
    color: #999999;
    line-height: 1;
    margin-bottom: 4px;
  }

  .upload-text {
    font-size: 12px;
    color: #999999;
  }
}

.contact-input {
  width: 100%;
  padding: 12px;
  font-size: 14px;
  color: #333333;
  background-color: #f7f8fa;
  border-radius: 8px;
  border: 1px solid #eeeeee;
  box-sizing: border-box;
}

.submit-section {
  margin-top: 20px;
}

.submit-btn {
  width: 100%;
  height: 48px;
  background: linear-gradient(135deg, #1989fa 0%, #0e70e8 100%);
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  border-radius: 24px;
  border: none;
  box-shadow: 0 4px 12px rgba(25, 137, 250, 0.3);

  &[disabled] {
    background: linear-gradient(135deg, #cccccc 0%, #bbbbbb 100%);
    box-shadow: none;
  }
}
</style>
