<template>
  <view class="page-container">
    <slot />
  </view>
</template>

<script setup lang="ts">
defineProps<{
  padding?: boolean
}>()
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #f7f8fa;
  
  &:has(.no-bg) {
    background-color: transparent;
  }
}
</style>
