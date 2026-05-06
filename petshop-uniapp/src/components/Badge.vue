<script setup lang="ts">
/**
 * 徽章组件
 * @description 在元素右上角显示数字徽章或红点
 */

type BadgeType = 'primary' | 'success' | 'warning' | 'danger'

interface Props {
  /** 显示的数字，为 0 时隐藏 */
  count?: number
  /** 最大值，超过最大值显示 {max}+ */
  max?: number
  /** 徽章类型 */
  type?: BadgeType
  /** 是否显示为红点模式 */
  dot?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
  max: 99,
  type: 'danger',
  dot: false
})

/**
 * 获取徽章显示内容
 */
const displayCount = computed(() => {
  if (props.dot) return ''
  if (props.count === 0) return ''
  if (props.count > props.max) return `${props.max}+`
  return props.count.toString()
})

/**
 * 是否显示徽章
 */
const showBadge = computed(() => {
  if (props.dot) return true
  return props.count > 0
})

/**
 * 获取徽章样式类名
 */
const badgeClasses = computed(() => {
  const baseClass = 'pet-badge'
  const typeClass = `${baseClass}--${props.type}`
  const dotClass = props.dot ? `${baseClass}--dot` : ''
  
  return `${baseClass} ${typeClass} ${dotClass}`.trim()
})
</script>

<template>
  <view class="pet-badge-wrapper">
    <slot />
    <view v-if="showBadge" :class="badgeClasses" class="pet-badge">
      {{ displayCount }}
    </view>
  </view>
</template>

<style scoped>
.pet-badge-wrapper {
  position: relative;
  display: inline-block;
}

.pet-badge {
  position: absolute;
  top: -16rpx;
  right: -16rpx;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 12rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  text-align: center;
  white-space: nowrap;
  border-radius: 16rpx;
  color: #ffffff;
  transform: scale(1);
  transition: transform 0.3s ease;
  z-index: 1;
}

.pet-badge--dot {
  min-width: 16rpx;
  height: 16rpx;
  padding: 0;
  border-radius: 8rpx;
}

.pet-badge--primary {
  background-color: #1890ff;
}

.pet-badge--success {
  background-color: #52c41a;
}

.pet-badge--warning {
  background-color: #faad14;
}

.pet-badge--danger {
  background-color: #ff4d4f;
}
</style>
