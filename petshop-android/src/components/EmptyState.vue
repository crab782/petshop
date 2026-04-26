<template>
  <div class="empty-state">
    <van-empty :image="imageType" :description="description">
      <template v-if="actionText">
        <van-button type="primary" round @click="handleAction">
          {{ actionText }}
        </van-button>
      </template>
    </van-empty>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  description?: string
  image?: string
  actionText?: string
  actionHandler?: () => void
}>()

const imageType = computed(() => {
  const imageMap: Record<string, string> = {
    'no-data': 'https://fastly.jsdelivr.net/npm/@vant/assets/custom-empty-image.png',
    'no-search': 'https://fastly.jsdelivr.net/npm/@vant/assets/custom-empty-image.png',
    'no-network': 'https://fastly.jsdelivr.net/npm/@vant/assets/custom-empty-image.png',
    'error': 'https://fastly.jsdelivr.net/npm/@vant/assets/custom-empty-image.png'
  }
  if (props.image && imageMap[props.image]) {
    return imageMap[props.image]
  }
  return 'default'
})

const handleAction = () => {
  if (props.actionHandler) {
    props.actionHandler()
  }
}
</script>

<style scoped>
.empty-state {
  padding: 60px 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}
</style>
