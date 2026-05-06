<template>
  <view class="star-rating" :class="{ 'star-rating-readonly': readonly }">
    <view
      v-for="star in maxRating"
      :key="star"
      class="star-item"
      @click="handleStarClick(star)"
    >
      <view class="star-wrapper">
        <!-- 完整星 -->
        <text
          v-if="star <= computedValue"
          class="star-icon star-filled"
          :style="{ fontSize: size + 'px', color: activeColor }"
        >
          ★
        </text>
        <!-- 半星 -->
        <text
          v-else-if="allowHalf && star - 0.5 === computedValue"
          class="star-icon star-half"
          :style="{ fontSize: size + 'px', color: activeColor }"
        >
          ★
        </text>
        <!-- 空星 -->
        <text
          v-else
          class="star-icon star-empty"
          :style="{ fontSize: size + 'px', color: inactiveColor }"
        >
          ★
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

/**
 * 评分组件 Props
 */
interface StarRatingProps {
  /** 当前评分值 */
  modelValue?: number
  /** 最大评分 */
  maxRating?: number
  /** 是否允许半星 */
  allowHalf?: boolean
  /** 是否只读 */
  readonly?: boolean
  /** 星星大小 (px) */
  size?: number
  /** 激活颜色 */
  activeColor?: string
  /** 未激活颜色 */
  inactiveColor?: string
  /** 是否可清除 (点击已选中的星可以取消) */
  clearable?: boolean
}

/**
 * 评分组件 Emits
 */
interface StarRatingEmits {
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}

const props = withDefaults(defineProps<StarRatingProps>(), {
  modelValue: 0,
  maxRating: 5,
  allowHalf: false,
  readonly: false,
  size: 24,
  activeColor: '#ff9900',
  inactiveColor: '#cccccc',
  clearable: false
})

const emit = defineEmits<StarRatingEmits>()

const internalValue = ref(props.modelValue)

/**
 * 计算当前评分值
 */
const computedValue = computed(() => {
  if (props.allowHalf) {
    return Math.round(internalValue.value * 2) / 2
  }
  return Math.round(internalValue.value)
})

/**
 * 监听外部值变化
 */
watch(
  () => props.modelValue,
  (newVal) => {
    internalValue.value = newVal
  }
)

/**
 * 处理星星点击
 */
const handleStarClick = (starIndex: number) => {
  if (props.readonly) {
    return
  }

  let newValue = starIndex

  // 处理半星逻辑
  if (props.allowHalf) {
    // 这里可以扩展为点击星星的不同位置来实现半星
    // 简化版本：直接取整
    newValue = Math.round(internalValue.value * 2) / 2
  }

  // 处理可清除逻辑
  if (props.clearable && newValue === internalValue.value) {
    newValue = 0
  }

  internalValue.value = newValue
  emit('update:modelValue', newValue)
  emit('change', newValue)
}

/**
 * 设置评分
 */
const setValue = (value: number) => {
  if (props.readonly) {
    return
  }

  const clampedValue = Math.max(0, Math.min(value, props.maxRating))
  internalValue.value = clampedValue
  emit('update:modelValue', clampedValue)
  emit('change', clampedValue)
}

/**
 * 重置评分
 */
const reset = () => {
  internalValue.value = 0
  emit('update:modelValue', 0)
  emit('change', 0)
}

defineExpose({
  setValue,
  reset
})
</script>

<style scoped lang="scss">
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &-readonly {
    cursor: default;
  }

  .star-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s ease;

    &:active {
      transform: scale(0.9);
    }

    .star-wrapper {
      position: relative;
      display: inline-flex;

      .star-icon {
        display: inline-block;
        line-height: 1;
        transition: all 0.3s ease;

        &.star-filled {
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
        }

        &.star-half {
          position: relative;

          &::before {
            content: '★';
            position: absolute;
            left: 0;
            top: 0;
            width: 50%;
            overflow: hidden;
            color: v-bind(activeColor);
          }
        }

        &.star-empty {
          opacity: 0.6;
        }
      }
    }
  }
}
</style>
