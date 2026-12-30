<script setup lang="ts">
/**
 * 弹窗组件
 * @description 支持 v-model:visible 双向绑定，底部弹层，自定义标题与宽度
 */
import { computed } from 'vue'

interface Props {
  /** 是否显示 (v-model:visible) */
  visible?: boolean
  /** 标题 */
  title?: string
  /** 宽度 */
  width?: string
  /** 点击遮罩是否关闭 */
  closeOnClickOverlay?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  width: '80%',
  closeOnClickOverlay: true
})

const emit = defineEmits<{
  /** 关闭事件 (v-model:visible) */
  'update:visible': [value: boolean]
  /** 关闭回调 */
  close: []
}>()

/**
 * 弹窗样式
 */
const popupStyle = computed(() => ({ width: props.width }))

/**
 * 关闭弹窗
 */
const close = () => {
  emit('update:visible', false)
  emit('close')
}

/**
 * 处理遮罩点击
 */
const handleOverlayClick = () => {
  if (props.closeOnClickOverlay) {
    close()
  }
}
</script>

<template>
  <van-popup
    :show="visible"
    position="bottom"
    round
    :style="popupStyle"
    @update:show="(v: boolean) => !v && handleOverlayClick()"
  >
    <view class="pet-modal">
      <view class="pet-modal__header">
        <text class="pet-modal__title">{{ title }}</text>
        <view class="pet-modal__close" @click="close">
          <text class="pet-modal__close-icon">✕</text>
        </view>
      </view>
      <scroll-view scroll-y class="pet-modal__body">
        <slot />
      </scroll-view>
      <view v-if="$slots.footer" class="pet-modal__footer">
        <slot name="footer" />
      </view>
    </view>
  </van-popup>
</template>

<style scoped>
.pet-modal {
  padding: 32rpx;
}

.pet-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.pet-modal__title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.pet-modal__close {
  padding: 8rpx;
}

.pet-modal__close-icon {
  font-size: 32rpx;
  color: #999999;
}

.pet-modal__body {
  max-height: 60vh;
}

.pet-modal__footer {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}
</style>
