<template>
  <van-nav-bar
    :title="title"
    :left-arrow="showBack"
    :right-text="rightText"
    left-arrow-color="#fff"
    title-color="#fff"
    right-text-color="#fff"
    style="background-color: #4CAF50"
    @click-left="handleBack"
    @click-right="emit('rightClick')"
  >
    <template v-if="$slots.right">
      <template #right>
        <slot name="right" />
      </template>
    </template>
  </van-nav-bar>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

defineProps<{
  title: string
  showBack?: boolean
  rightText?: string
}>()

const emit = defineEmits<{
  back: []
  rightClick: []
}>()

const router = useRouter()

const handleBack = () => {
  emit('back')
  router.back()
}
</script>
