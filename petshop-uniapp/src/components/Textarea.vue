<script setup lang="ts">
/**
 * 多行输入框组件
 * @description 支持 v-model 双向绑定的文本域，行数可配置
 */
import { computed } from 'vue'

interface Props {
  /** 输入值 (v-model) */
  modelValue?: string
  /** 占位符 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 最大长度 */
  maxlength?: number
  /** 行数 */
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请输入',
  disabled: false,
  maxlength: -1,
  rows: 3
})

const emit = defineEmits<{
  /** 输入事件 (v-model) */
  'update:modelValue': [value: string]
  /** 聚焦事件 */
  focus: [event: any]
  /** 失焦事件 */
  blur: [event: any]
}>()

/**
 * 处理输入事件
 */
const handleInput = (event: any) => {
  if (!props.disabled) {
    emit('update:modelValue', event.detail.value)
  }
}

/**
 * 处理聚焦事件
 */
const handleFocus = (event: any) => {
  if (!props.disabled) {
    emit('focus', event)
  }
}

/**
 * 处理失焦事件
 */
const handleBlur = (event: any) => {
  if (!props.disabled) {
    emit('blur', event)
  }
}

/**
 * 计算高度（uni-app textarea 高度按行数估算）
 */
const areaHeight = computed(() => `${props.rows * 48 + 24}rpx`)

/**
 * 获取文本域样式类名
 */
const areaClasses = computed(() => {
  const baseClass = 'pet-textarea'
  const disabledClass = props.disabled ? `${baseClass}--disabled` : ''
  return `${baseClass} ${disabledClass}`.trim()
})
</script>

<template>
  <view :class="areaClasses" class="pet-textarea">
    <textarea
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :style="{ height: areaHeight }"
      class="pet-textarea__field"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
    />
  </view>
</template>

<style scoped>
.pet-textarea {
  display: flex;
  padding: 24rpx 32rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
}

.pet-textarea:focus-within {
  background-color: #ffffff;
  border-color: #07c160;
}

.pet-textarea--disabled {
  opacity: 0.5;
  background-color: #f0f0f0;
}

.pet-textarea__field {
  width: 100%;
  font-size: 28rpx;
  line-height: 48rpx;
  color: #333333;
  background-color: transparent;
  border: none;
  outline: none;
}

.pet-textarea__field::placeholder {
  color: #cccccc;
}
</style>
