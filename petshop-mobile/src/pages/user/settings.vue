<template>
  <view class="settings-container">
    <view class="settings-section">
      <view class="settings-item" @click="handleClearCache">
        <text class="item-label">清除缓存</text>
        <view class="item-value">
          <text class="cache-size">{{ cacheSize }}</text>
          <u-icon name="arrow-right" color="#999" />
        </view>
      </view>

      <view class="settings-item">
        <text class="item-label">消息推送</text>
        <u-switch v-model="settings.pushEnabled" @change="handlePushChange" />
      </view>

      <view class="settings-item">
        <text class="item-label">自动更新</text>
        <u-switch v-model="settings.autoUpdate" @change="handleAutoUpdateChange" />
      </view>
    </view>

    <view class="settings-section">
      <view class="settings-item" @click="navigateTo('/pages/webview/index?url=agreement')">
        <text class="item-label">用户协议</text>
        <u-icon name="arrow-right" color="#999" />
      </view>

      <view class="settings-item" @click="navigateTo('/pages/webview/index?url=privacy')">
        <text class="item-label">隐私政策</text>
        <u-icon name="arrow-right" color="#999" />
      </view>

      <view class="settings-item" @click="handleCheckUpdate">
        <text class="item-label">检查更新</text>
        <view class="item-value">
          <text class="version">v1.0.0</text>
          <u-icon name="arrow-right" color="#999" />
        </view>
      </view>
    </view>

    <view class="settings-section">
      <view class="settings-item" @click="handleFeedback">
        <text class="item-label">意见反馈</text>
        <u-icon name="arrow-right" color="#999" />
      </view>

      <view class="settings-item" @click="handleAbout">
        <text class="item-label">关于我们</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { navigateTo, showToast, showConfirm } from '@/utils/index'

const cacheSize = ref('0KB')

const settings = ref({
  pushEnabled: true,
  autoUpdate: true,
})

onMounted(() => {
  calculateCacheSize()
})

function calculateCacheSize() {
  // 计算缓存大小
  uni.getStorageInfo({
    success: (res) => {
      const size = res.currentSize
      if (size < 1024) {
        cacheSize.value = `${size}KB`
      } else {
        cacheSize.value = `${(size / 1024).toFixed(2)}MB`
      }
    },
  })
}

async function handleClearCache() {
  const confirmed = await showConfirm('确定要清除缓存吗？')
  if (!confirmed) return

  try {
    uni.clearStorageSync()
    calculateCacheSize()
    showToast('清除成功', 'success')
  } catch (error) {
    console.error('clearCache error:', error)
  }
}

function handlePushChange(value: boolean) {
  // TODO: 保存推送设置
}

function handleAutoUpdateChange(value: boolean) {
  // TODO: 保存自动更新设置
}

function handleCheckUpdate() {
  showToast('已是最新版本')
}

function handleFeedback() {
  // TODO: 打开反馈页面
}

function handleAbout() {
  // TODO: 打开关于页面
}
</script>

<style lang="scss" scoped>
.settings-container {
  min-height: 100vh;
  background: #f8f8f8;
}

.settings-section {
  background: #fff;
  margin-bottom: 20rpx;

  .settings-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .item-label {
      font-size: 30rpx;
      color: #333;
    }

    .item-value {
      display: flex;
      align-items: center;
      gap: 16rpx;

      .cache-size,
      .version {
        font-size: 26rpx;
        color: #999;
      }
    }
  }
}
</style>
