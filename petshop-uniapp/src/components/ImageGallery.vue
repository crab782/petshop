<template>
  <view class="image-gallery">
    <view v-if="!images || images.length === 0" class="empty-gallery">
      <view class="empty-placeholder">
        <text class="empty-icon">🖼️</text>
        <text class="empty-text">暂无图片</text>
      </view>
    </view>

    <view v-else class="image-list" :style="gridStyle">
      <view
        v-for="(image, index) in images"
        :key="index"
        class="image-item"
        :style="imageItemStyle"
        @click="handleImageClick(index)"
      >
        <image
          class="gallery-image"
          :src="image"
          mode="aspectFill"
          lazy-load
          @error="handleImageError"
        />
        <view v-if="loadingImages.includes(index)" class="image-loading">
          <text class="loading-icon">⏳</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
  images: string[]
  columns?: number
}

const props = withDefaults(defineProps<Props>(), {
  columns: 3
})

const loadingImages = ref<number[]>([])

const gridStyle = computed(() => {
  const gap = 12
  const columnWidth = `calc((100% - ${(props.columns - 1) * gap}px) / ${props.columns})`
  return {
    gridTemplateColumns: `repeat(${props.columns}, ${columnWidth})`
  }
})

const imageItemStyle = computed(() => {
  const size = 200
  return {
    width: `${size}px`,
    height: `${size}px`
  }
})

const handleImageClick = (index: number) => {
  if (!props.images || props.images.length === 0) return
  
  uni.previewImage({
    urls: props.images,
    current: index,
    success: () => {
      console.log('图片预览成功')
    },
    fail: (err) => {
      console.error('图片预览失败:', err)
    }
  })
}

const handleImageError = (e: any, index: number) => {
  console.error('图片加载失败:', e)
  loadingImages.value = loadingImages.value.filter(i => i !== index)
}

const handleImageLoad = (index: number) => {
  loadingImages.value = loadingImages.value.filter(i => i !== index)
}

defineExpose({
  handleImageLoad
})
</script>

<style lang="scss" scoped>
.image-gallery {
  width: 100%;
  padding: 20rpx 0;
}

.empty-gallery {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80rpx 40rpx;
  background-color: #f8f9fa;
  border-radius: 12rpx;
}

.empty-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.image-list {
  display: grid;
  gap: 12px;
  width: 100%;
}

.image-item {
  position: relative;
  border-radius: 12rpx;
  overflow: hidden;
  background-color: #f5f5f5;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  
  &:active {
    opacity: 0.8;
    transform: scale(0.98);
  }
}

.gallery-image {
  width: 100%;
  height: 100%;
  display: block;
  background-color: #f5f5f5;
}

.image-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.8);
}

.loading-icon {
  font-size: 48rpx;
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.image-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
}

.error-icon {
  font-size: 48rpx;
  color: #ccc;
  margin-bottom: 12rpx;
}

.error-text {
  font-size: 24rpx;
  color: #999;
}

@media (max-width: 375px) {
  .image-item {
    width: 160px !important;
    height: 160px !important;
  }
}
</style>
