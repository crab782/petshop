<script setup lang="ts">
/**
 * 头像组件
 * @description 支持圆形和方形头像，图片加载失败时显示默认内容
 */

type AvatarSize = 'small' | 'normal' | 'large'
type AvatarShape = 'circle' | 'square'

interface Props {
  /** 头像图片地址 */
  src?: string
  /** 头像尺寸 */
  size?: AvatarSize
  /** 头像形状 */
  shape?: AvatarShape
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  size: 'normal',
  shape: 'circle'
})

const emit = defineEmits<{
  /** 图片加载失败事件 */
  error: [event: any]
}>()

/**
 * 图片加载状态
 */
const hasError = ref(false)

/**
 * 处理图片加载错误
 */
const handleError = (event: any) => {
  hasError.value = true
  emit('error', event)
}

/**
 * 获取头像样式类名
 */
const avatarClasses = computed(() => {
  const baseClass = 'pet-avatar'
  const sizeClass = `${baseClass}--${props.size}`
  const shapeClass = `${baseClass}--${props.shape}`
  
  return `${baseClass} ${sizeClass} ${shapeClass}`.trim()
})

/**
 * 获取头像尺寸
 */
const avatarSize = computed(() => {
  const sizeMap: Record<AvatarSize, string> = {
    small: '64rpx',
    normal: '80rpx',
    large: '100rpx'
  }
  return sizeMap[props.size]
})
</script>

<template>
  <view :class="avatarClasses" class="pet-avatar" :style="{ width: avatarSize, height: avatarSize }">
    <image
      v-if="src && !hasError"
      :src="src"
      mode="aspectFill"
      class="pet-avatar__image"
      @error="handleError"
    />
    <view v-else class="pet-avatar__default">
      <slot>
        <text class="pet-avatar__icon">👤</text>
      </slot>
    </view>
  </view>
</template>

<style scoped>
.pet-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #f0f0f0;
}

.pet-avatar--circle {
  border-radius: 50%;
}

.pet-avatar--square {
  border-radius: 8rpx;
}

.pet-avatar--small {
  width: 64rpx;
  height: 64rpx;
}

.pet-avatar--normal {
  width: 80rpx;
  height: 80rpx;
}

.pet-avatar--large {
  width: 100rpx;
  height: 100rpx;
}

.pet-avatar__image {
  width: 100%;
  height: 100%;
}

.pet-avatar__default {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e0e0e0;
}

.pet-avatar__icon {
  font-size: 40rpx;
  color: #999999;
}

.pet-avatar--small .pet-avatar__icon {
  font-size: 32rpx;
}

.pet-avatar--large .pet-avatar__icon {
  font-size: 48rpx;
}
</style>
