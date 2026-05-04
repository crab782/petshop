<template>
  <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav-content" :style="{ height: navBarHeight + 'px' }">
      <view class="nav-left" @click="handleBack">
        <van-icon v-if="showBack" name="arrow-left" size="18" />
      </view>
      <view class="nav-title">{{ title }}</view>
      <view class="nav-right">
        <slot name="right" />
      </view>
    </view>
  </view>
  <view class="nav-placeholder" :style="{ height: (statusBarHeight + navBarHeight) + 'px' }"></view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  title: string
  showBack?: boolean
}>()

const emit = defineEmits<{
  back: []
}>()

const statusBarHeight = ref(0)
const navBarHeight = ref(44)

const systemInfo = uni.getSystemInfoSync()
statusBarHeight.value = systemInfo.statusBarHeight || 0

function handleBack() {
  if (props.showBack) {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      uni.navigateBack()
    } else {
      uni.switchTab({ url: '/pages/index/index' })
    }
    emit('back')
  }
}
</script>

<style lang="scss" scoped>
.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background-color: #1989fa;
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.nav-left {
  width: 60px;
  display: flex;
  align-items: center;
  color: #fff;
}

.nav-title {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 500;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-right {
  width: 60px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  color: #fff;
}

.nav-placeholder {
  width: 100%;
}
</style>
