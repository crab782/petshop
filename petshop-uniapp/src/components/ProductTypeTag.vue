<template>
  <view :class="['product-type-tag', tagClass]">
    <text v-if="showIcon" :class="['tag-icon', iconClass]">{{ iconText }}</text>
    <text class="tag-text">{{ displayText }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type TagType = 'hot' | 'new' | 'promotion' | 'live_pet' | 'pet_supplies' | 'custom'

interface Props {
  type: TagType
  text?: string
  showIcon?: boolean
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  text: '',
  showIcon: true,
  size: 'small'
})

const tagConfig = computed(() => {
  const config: Record<TagType, { text: string; icon: string; color: string; bgColor: string }> = {
    hot: {
      text: '热门',
      icon: '🔥',
      color: '#ff4444',
      bgColor: 'rgba(255, 68, 68, 0.1)'
    },
    new: {
      text: '新品',
      icon: '✨',
      color: '#00c853',
      bgColor: 'rgba(0, 200, 83, 0.1)'
    },
    promotion: {
      text: '促销',
      icon: '🏷️',
      color: '#ff9800',
      bgColor: 'rgba(255, 152, 0, 0.1)'
    },
    live_pet: {
      text: '活体宠物',
      icon: '🐾',
      color: '#ff6b6b',
      bgColor: 'rgba(255, 107, 107, 0.1)'
    },
    pet_supplies: {
      text: '宠物用品',
      icon: '🦴',
      color: '#4ecdc4',
      bgColor: 'rgba(78, 205, 196, 0.1)'
    },
    custom: {
      text: '',
      icon: '⭐',
      color: '#666',
      bgColor: 'rgba(102, 102, 102, 0.1)'
    }
  }
  
  return config[props.type]
})

const displayText = computed(() => {
  return props.text || tagConfig.value.text
})

const iconText = computed(() => {
  return props.showIcon ? tagConfig.value.icon : ''
})

const tagClass = computed(() => {
  const baseClass = 'product-type-tag'
  const sizeClass = `tag-${props.size}`
  const customStyle = {
    color: tagConfig.value.color,
    backgroundColor: tagConfig.value.bgColor
  }
  
  return {
    [baseClass]: true,
    [sizeClass]: true,
    [`tag-${props.type}`]: true,
    customStyle
  }
})

const iconClass = computed(() => {
  return {
    'tag-icon': true,
    [`icon-${props.size}`]: true
  }
})
</script>

<style lang="scss" scoped>
.product-type-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.2s ease;
  
  &:active {
    opacity: 0.8;
    transform: scale(0.95);
  }
}

.tag-small {
  padding: 4rpx 12rpx;
  font-size: 20rpx;
}

.tag-medium {
  padding: 6rpx 16rpx;
  font-size: 22rpx;
}

.tag-large {
  padding: 8rpx 20rpx;
  font-size: 24rpx;
}

.tag-icon {
  margin-right: 4rpx;
  line-height: 1;
}

.icon-small {
  font-size: 20rpx;
}

.icon-medium {
  font-size: 24rpx;
}

.icon-large {
  font-size: 28rpx;
}

.tag-text {
  line-height: 1;
}

.tag-hot {
  border: 1px solid rgba(255, 68, 68, 0.3);
}

.tag-new {
  border: 1px solid rgba(0, 200, 83, 0.3);
}

.tag-promotion {
  border: 1px solid rgba(255, 152, 0, 0.3);
}

.tag-live_pet {
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.tag-pet_supplies {
  border: 1px solid rgba(78, 205, 196, 0.3);
}

.tag-custom {
  border: 1px solid rgba(102, 102, 102, 0.3);
}
</style>
