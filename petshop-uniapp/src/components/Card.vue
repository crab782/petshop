<script setup lang="ts">
/**
 * 卡片组件
 * @description 通用卡片容器，支持标题、副标题和阴影效果
 */

interface Props {
  /** 卡片标题 */
  title?: string
  /** 卡片副标题 */
  subtitle?: string
  /** 是否显示阴影 */
  shadow?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  subtitle: '',
  shadow: false
})

/**
 * 获取卡片样式类名
 */
const cardClasses = computed(() => {
  const baseClass = 'pet-card'
  const shadowClass = props.shadow ? `${baseClass}--shadow` : ''
  
  return `${baseClass} ${shadowClass}`.trim()
})
</script>

<template>
  <view :class="cardClasses">
    <view v-if="$slots.header || title" class="pet-card__header">
      <slot name="header">
        <view v-if="title" class="pet-card__title">
          <text class="pet-card__title-text">{{ title }}</text>
          <text v-if="subtitle" class="pet-card__subtitle">{{ subtitle }}</text>
        </view>
      </slot>
    </view>
    
    <view class="pet-card__body">
      <slot />
    </view>
    
    <view v-if="$slots.footer" class="pet-card__footer">
      <slot name="footer" />
    </view>
  </view>
</template>

<style scoped>
.pet-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  margin: 24rpx;
}

.pet-card--shadow {
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.08);
}

.pet-card__header {
  padding: 32rpx 32rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.pet-card__title {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.pet-card__title-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.pet-card__subtitle {
  font-size: 26rpx;
  color: #999999;
  margin-top: 8rpx;
}

.pet-card__body {
  padding: 32rpx;
}

.pet-card__footer {
  padding: 24rpx 32rpx 32rpx;
  border-top: 1rpx solid #f0f0f0;
  background-color: #fafafa;
}
</style>
