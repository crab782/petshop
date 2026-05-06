<script setup lang="ts">
/**
 * 输入框组件
 * @description 支持 v-model 双向绑定，提供多种输入类型和前缀后缀插槽
 */

type InputType = 'text' | 'number' | 'digit' | 'idcard' | 'safe-password' | 'nickname'

interface Props {
  /** 输入框类型 */
  type?: InputType
  /** 输入值 (v-model) */
  value?: string
  /** 占位符 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 最大长度 */
  maxlength?: number
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  value: '',
  placeholder: '请输入',
  disabled: false,
  maxlength: -1
})

const emit = defineEmits<{
  /** 输入事件 */
  input: [value: string]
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
    const value = event.detail.value
    emit('input', value)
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
 * 获取输入框样式类名
 */
const inputClasses = computed(() => {
  const baseClass = 'pet-input'
  const disabledClass = props.disabled ? `${baseClass}--disabled` : ''
  
  return `${baseClass} ${disabledClass}`.trim()
})
</script>

<template>
  <view :class="inputClasses" class="pet-input">
    <view v-if="$slots.prefix" class="pet-input__prefix">
      <slot name="prefix" />
    </view>
    
    <input
      v-model="value"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      class="pet-input__field"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
    />
    
    <view v-if="$slots.suffix" class="pet-input__suffix">
      <slot name="suffix" />
    </view>
  </view>
</template>

<style scoped>
.pet-input {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
}

.pet-input:focus-within {
  background-color: #ffffff;
  border-color: #07c160;
}

.pet-input--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #f0f0f0;
}

.pet-input__prefix {
  display: flex;
  align-items: center;
  margin-right: 16rpx;
}

.pet-input__field {
  flex: 1;
  height: 48rpx;
  font-size: 28rpx;
  color: #333333;
  background-color: transparent;
  border: none;
  outline: none;
}

.pet-input__field::placeholder {
  color: #cccccc;
}

.pet-input__suffix {
  display: flex;
  align-items: center;
  margin-left: 16rpx;
}
</style>
