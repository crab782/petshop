<script setup lang="ts">
/**
 * 按钮组件
 * @description 提供多种类型、尺寸的按钮，支持禁用、加载状态
 */

type ButtonType = 'primary' | 'success' | 'warning' | 'danger' | 'default'
type ButtonSize = 'small' | 'normal' | 'large'

interface Props {
  /** 按钮类型 */
  type?: ButtonType
  /** 按钮尺寸 */
  size?: ButtonSize
  /** 是否禁用 */
  disabled?: boolean
  /** 是否加载中 */
  loading?: boolean
  /** 是否块级按钮 */
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  size: 'normal',
  disabled: false,
  loading: false,
  block: false
})

const emit = defineEmits<{
  /** 点击事件 */
  click: []
}>()

/**
 * 处理点击事件
 */
const handleClick = () => {
  if (!props.loading && !props.disabled) {
    emit('click')
  }
}

/**
 * 获取按钮样式类名
 */
const buttonClasses = computed(() => {
  const baseClass = 'pet-button'
  const typeClass = `${baseClass}--${props.type}`
  const sizeClass = `${baseClass}--${props.size}`
  const blockClass = props.block ? `${baseClass}--block` : ''
  const disabledClass = props.disabled || props.loading ? `${baseClass}--disabled` : ''
  
  return `${baseClass} ${typeClass} ${sizeClass} ${blockClass} ${disabledClass}`.trim()
})
</script>

<template>
  <view :class="buttonClasses" @click="handleClick">
    <view v-if="loading" class="pet-button__loading">
      <view class="pet-loading-spinner"></view>
    </view>
    <text class="pet-button__text">
      <slot />
    </text>
  </view>
</template>

<style scoped>
.pet-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  transition: all 0.3s ease;
  border: none;
  outline: none;
}

.pet-button--block {
  display: flex;
  width: 100%;
}

.pet-button--small {
  height: 56rpx;
  padding: 0 20rpx;
  font-size: 24rpx;
}

.pet-button--normal {
  height: 72rpx;
  padding: 0 32rpx;
  font-size: 28rpx;
}

.pet-button--large {
  height: 88rpx;
  padding: 0 48rpx;
  font-size: 32rpx;
}

.pet-button--primary {
  background-color: #07c160;
  color: #ffffff;
}

.pet-button--primary:active {
  background-color: #06ad56;
}

.pet-button--success {
  background-color: #52c41a;
  color: #ffffff;
}

.pet-button--success:active {
  background-color: #4ab117;
}

.pet-button--warning {
  background-color: #faad14;
  color: #ffffff;
}

.pet-button--warning:active {
  background-color: #e19a0f;
}

.pet-button--danger {
  background-color: #ff4d4f;
  color: #ffffff;
}

.pet-button--danger:active {
  background-color: #e64446;
}

.pet-button--default {
  background-color: #f5f5f5;
  color: #333333;
  border: 1rpx solid #e0e0e0;
}

.pet-button--default:active {
  background-color: #e8e8e8;
}

.pet-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pet-button__loading {
  margin-right: 12rpx;
}

.pet-button__text {
  display: flex;
  align-items: center;
}

.pet-loading-spinner {
  width: 28rpx;
  height: 28rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.pet-button--default .pet-loading-spinner {
  border: 4rpx solid rgba(0, 0, 0, 0.3);
  border-top-color: #333333;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
