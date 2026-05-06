<template>
  <view
    class="feedback-button"
    :class="{ 'feedback-button-visible': visible }"
    :style="buttonStyle"
    @click="handleClick"
  >
    <view class="feedback-button-content">
      <text class="feedback-button-icon">💬</text>
      <text v-if="showText" class="feedback-button-text">{{ buttonText }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/**
 * 反馈入口组件 Props
 */
interface FeedbackButtonProps {
  /** 是否显示 */
  visible?: boolean
  /** 按钮文字 */
  buttonText?: string
  /** 是否显示文字 */
  showText?: boolean
  /** 位置 */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  /** 距离底部的距离 (px) */
  bottom?: number
  /** 距离顶部的距离 (px) */
  top?: number
  /** 距离右侧的距离 (px) */
  right?: number
  /** 距离左侧的距离 (px) */
  left?: number
  /** 背景颜色 */
  backgroundColor?: string
  /** 文字颜色 */
  textColor?: string
  /** z-index */
  zIndex?: number
}

/**
 * 反馈入口组件 Emits
 */
interface FeedbackButtonEmits {
  (e: 'click'): void
}

const props = withDefaults(defineProps<FeedbackButtonProps>(), {
  visible: true,
  buttonText: '反馈',
  showText: false,
  position: 'bottom-right',
  bottom: 80,
  top: 0,
  right: 20,
  left: 0,
  backgroundColor: '#1989fa',
  textColor: '#ffffff',
  zIndex: 999
})

const emit = defineEmits<FeedbackButtonEmits>()

/**
 * 计算按钮样式
 */
const buttonStyle = computed(() => {
  const style: Record<string, string> = {
    'background-color': props.backgroundColor,
    'color': props.textColor,
    'z-index': String(props.zIndex)
  }

  // 根据位置设置定位
  if (props.position === 'bottom-right') {
    style.bottom = props.bottom + 'px'
    style.right = props.right + 'px'
  } else if (props.position === 'bottom-left') {
    style.bottom = props.bottom + 'px'
    style.left = props.left + 'px'
  } else if (props.position === 'top-right') {
    style.top = props.top + 'px'
    style.right = props.right + 'px'
  } else if (props.position === 'top-left') {
    style.top = props.top + 'px'
    style.left = props.left + 'px'
  }

  return style
})

/**
 * 处理点击事件
 */
const handleClick = () => {
  emit('click')
}
</script>

<style scoped lang="scss">
.feedback-button {
  position: fixed;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border-radius: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  transition: all 0.3s ease;
  opacity: 0;
  transform: scale(0.8);

  &-visible {
    opacity: 1;
    transform: scale(1);
  }

  &:active {
    transform: scale(0.95);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  &-content {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &-icon {
    font-size: 20px;
    line-height: 1;
  }

  &-text {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
  }
}
</style>
