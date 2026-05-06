<script setup lang="ts">
/**
 * 标签页组件
 * @description 支持多个标签切换，显示对应内容
 */

interface TabItem {
  /** 标签文本 */
  text: string
  /** 标签值 */
  value?: string | number
}

interface Props {
  /** 标签列表 */
  tabs: TabItem[]
  /** 当前选中的标签索引 */
  current?: number
}

const props = withDefaults(defineProps<Props>(), {
  tabs: () => [],
  current: 0
})

const emit = defineEmits<{
  /** 切换事件 */
  change: [index: number]
}>()

/**
 * 处理标签切换
 */
const handleTabChange = (index: number) => {
  if (index !== props.current) {
    emit('change', index)
  }
}

/**
 * 获取标签样式类名
 */
const getTabClasses = (index: number) => {
  const baseClass = 'pet-tabs__item'
  const activeClass = index === props.current ? `${baseClass}--active` : ''
  
  return `${baseClass} ${activeClass}`.trim()
}
</script>

<template>
  <view class="pet-tabs">
    <scroll-view
      scroll-x
      class="pet-tabs__header"
      :scroll-into-view="`tab-${current}`"
      scroll-with-animation
    >
      <view
        v-for="(tab, index) in tabs"
        :id="`tab-${index}`"
        :key="index"
        :class="getTabClasses(index)"
        class="pet-tabs__item"
        @click="handleTabChange(index)"
      >
        <text class="pet-tabs__text">{{ tab.text }}</text>
        <view v-if="index === current" class="pet-tabs__indicator"></view>
      </view>
    </scroll-view>
    
    <view class="pet-tabs__content">
      <slot />
    </view>
  </view>
</template>

<style scoped>
.pet-tabs {
  width: 100%;
}

.pet-tabs__header {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
  white-space: nowrap;
}

.pet-tabs__item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24rpx 32rpx;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pet-tabs__item--active {
  color: #07c160;
}

.pet-tabs__text {
  font-size: 28rpx;
  color: #666666;
  transition: color 0.3s ease;
}

.pet-tabs__item--active .pet-tabs__text {
  color: #07c160;
  font-weight: 600;
}

.pet-tabs__indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 48rpx;
  height: 6rpx;
  background-color: #07c160;
  border-radius: 3rpx;
}

.pet-tabs__content {
  background-color: #ffffff;
  min-height: 200rpx;
}
</style>
