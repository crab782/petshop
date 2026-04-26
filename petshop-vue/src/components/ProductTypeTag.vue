<script setup lang="ts">
import { computed } from 'vue'
import { Pet, Box } from '@element-plus/icons-vue'

// 定义 props 类型
const props = defineProps({
  type: {
    type: String as () => 'live_pet' | 'pet_supplies',
    required: true,
    validator: (value: string) => ['live_pet', 'pet_supplies'].includes(value)
  }
})

// 计算标签类型
const tagType = computed(() => {
  return props.type === 'live_pet' ? 'warning' : 'success'
})

// 计算标签文本
const tagText = computed(() => {
  return props.type === 'live_pet' ? '活体宠物' : '宠物周边'
})

// 计算图标组件
const iconComponent = computed(() => {
  return props.type === 'live_pet' ? Pet : Box
})
</script>

<template>
  <el-tag
    :type="tagType"
    effect="dark"
    round
    size="small"
    class="product-type-tag"
  >
    <component :is="iconComponent" class="tag-icon" />
    <span class="tag-text">{{ tagText }}</span>
  </el-tag>
</template>

<style scoped>
.product-type-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  font-weight: 500;
}

.tag-icon {
  width: 14px;
  height: 14px;
}

.tag-text {
  font-size: 12px;
}
</style>
