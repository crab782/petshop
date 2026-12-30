<script setup lang="ts">
/**
 * 复选框组件
 * @description 受控组件：由父组件通过 checked 属性控制选中态
 */
import { computed } from 'vue'

interface Props {
  /** 是否选中 */
  checked?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 标签文本 */
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  checked: false,
  disabled: false,
  label: ''
})

const emit = defineEmits<{
  /** 选中状态变化 */
  change: [value: boolean]
}>()

/**
 * 切换选中态
 */
const toggle = () => {
  if (!props.disabled) {
    emit('change', !props.checked)
  }
}

/**
 * 获取样式类名
 */
const boxClasses = computed(() => {
  const baseClass = 'pet-checkbox'
  const checkedClass = props.checked ? `${baseClass}--checked` : ''
  const disabledClass = props.disabled ? `${baseClass}--disabled` : ''
  return `${baseClass} ${checkedClass} ${disabledClass}`.trim()
})
</script>

<template>
  <view :class="boxClasses" class="pet-checkbox" @click="toggle">
    <view class="pet-checkbox__box">
      <text v-if="checked" class="pet-checkbox__check">✓</text>
    </view>
    <text v-if="label || $slots.default" class="pet-checkbox__label">
      <slot>{{ label }}</slot>
    </text>
  </view>
</template>

<style scoped>
.pet-checkbox {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.pet-checkbox__box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36rpx;
  height: 36rpx;
  border: 2rpx solid #cccccc;
  border-radius: 6rpx;
  background-color: #ffffff;
  transition: all 0.2s ease;
}

.pet-checkbox--checked .pet-checkbox__box {
  background-color: #07c160;
  border-color: #07c160;
}

.pet-checkbox__check {
  font-size: 24rpx;
  color: #ffffff;
}

.pet-checkbox--disabled {
  opacity: 0.5;
}

.pet-checkbox__label {
  font-size: 28rpx;
  color: #333333;
}
</style>
