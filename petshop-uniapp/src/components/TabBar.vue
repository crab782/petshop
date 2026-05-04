<template>
  <view class="tab-bar">
    <view 
      v-for="(item, index) in tabs" 
      :key="index"
      class="tab-item"
      :class="{ active: currentIndex === index }"
      @click="handleTabClick(index)"
    >
      <image class="tab-icon" :src="currentIndex === index ? item.activeIcon : item.icon" mode="aspectFit" />
      <text class="tab-text">{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface TabItem {
  text: string
  icon: string
  activeIcon: string
  path: string
}

const tabs: TabItem[] = [
  {
    text: '首页',
    icon: '/static/tabbar/home.png',
    activeIcon: '/static/tabbar/home-active.png',
    path: '/pages/index/index'
  },
  {
    text: '分类',
    icon: '/static/tabbar/category.png',
    activeIcon: '/static/tabbar/category-active.png',
    path: '/pages/category/index'
  },
  {
    text: '购物车',
    icon: '/static/tabbar/cart.png',
    activeIcon: '/static/tabbar/cart-active.png',
    path: '/pages/cart/index'
  },
  {
    text: '我的',
    icon: '/static/tabbar/user.png',
    activeIcon: '/static/tabbar/user-active.png',
    path: '/pages/user/index'
  }
]

const currentIndex = ref(0)

watch(
  () => {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const index = tabs.findIndex(tab => tab.path === `/${currentPage.route}`)
    return index >= 0 ? index : 0
  },
  (val) => {
    currentIndex.value = val
  },
  { immediate: true }
)

function handleTabClick(index: number) {
  if (currentIndex.value === index) return
  
  const tab = tabs[index]
  uni.switchTab({
    url: tab.path
  })
}
</script>

<style lang="scss" scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50px;
  background-color: #fff;
  display: flex;
  border-top: 1px solid #ebedf0;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  
  &.active {
    .tab-text {
      color: #1989fa;
    }
  }
}

.tab-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 2px;
}

.tab-text {
  font-size: 12px;
  color: #999;
}
</style>
