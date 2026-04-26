<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 字体继承自 main.css 的 var(--font-family-base) */
body {
  background-color: #f5f5f5;
  color: #333;
}
</style>
