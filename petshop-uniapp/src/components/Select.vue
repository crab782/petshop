<script setup lang="ts">
/**
 * 选择器组件
 * @description 支持下拉选择，v-model 双向绑定
 */

interface SelectOption {
  /** 选项值 */
  value: string | number
  /** 选项标签 */
  label: string
}

interface Props {
  /** 选项列表 */
  options: SelectOption[]
  /** 选中值 (v-model) */
  value?: string | number
  /** 占位符 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  value: '',
  placeholder: '请选择',
  disabled: false
})

const emit = defineEmits<{
  /** 改变事件 */
  change: [value: string | number]
  /** 聚焦事件 */
  focus: [event: any]
  /** 失焦事件 */
  blur: [event: any]
}>()

/**
 * 获取当前选中的标签
 */
const selectedLabel = computed(() => {
  const option = props.options.find(opt => opt.value === props.value)
  return option ? option.label : ''
})

/**
 * 处理选择器改变事件
 */
const handleChange = (event: any) => {
  if (!props.disabled) {
    const value = event.detail.value
    emit('change', value)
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
 * 获取选择器样式类名
 */
const selectClasses = computed(() => {
  const baseClass = 'pet-select'
  const disabledClass = props.disabled ? `${baseClass}--disabled` : ''
  
  return `${baseClass} ${disabledClass}`.trim()
})
</script>

<template>
  <view :class="selectClasses" class="pet-select">
    <picker
      :range="options"
      range-key="label"
      :value="options.findIndex(opt => opt.value === value)"
      :disabled="disabled"
      class="pet-select__picker"
      @change="handleChange"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <view class="pet-select__input">
        <text
          v-if="!selectedLabel"
          class="pet-select__placeholder"
        >
          {{ placeholder }}
        </text>
        <text v-else class="pet-select__value">{{ selectedLabel }}</text>
        <text class="pet-select__arrow">▼</text>
      </view>
    </picker>
  </view>
</template>

<style scoped>
.pet-select {
  padding: 24rpx 32rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
}

.pet-select:focus-within {
  background-color: #ffffff;
  border-color: #07c160;
}

.pet-select--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #f0f0f0;
}

.pet-select__picker {
  width: 100%;
}

.pet-select__input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48rpx;
}

.pet-select__value {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

.pet-select__placeholder {
  flex: 1;
  font-size: 28rpx;
  color: #cccccc;
}

.pet-select__arrow {
  font-size: 24rpx;
  color: #999999;
  margin-left: 16rpx;
  transform: rotate(0deg);
  transition: transform 0.3s ease;
}

.picker:active .pet-select__arrow {
  transform: rotate(180deg);
}
</style>
