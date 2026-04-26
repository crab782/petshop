<template>
  <div class="search-container">
    <van-nav-bar title="搜索" left-arrow @click-left="goBack" />
    <van-search
      v-model="keyword"
      placeholder="搜索服务、商品、商家"
      show-action
      @search="onSearch"
    >
      <template #action>
        <div @click="onSearch">搜索</div>
      </template>
    </van-search>
    <van-empty description="搜索功能开发中" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const keyword = ref('')

const onSearch = () => {
  // Search functionality to be implemented
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.search-container {
  min-height: 100vh;
  background-color: #F5F5F5;
}
</style>