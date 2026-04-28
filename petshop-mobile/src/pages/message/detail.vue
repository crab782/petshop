<template>
  <view class="message-detail-container">
    <view class="message-header">
      <text class="message-title">{{ message.title }}</text>
      <text class="message-time">{{ formatDate(message.createTime, 'YYYY-MM-DD HH:mm') }}</text>
    </view>

    <view class="message-content">
      <text class="message-text">{{ message.content }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { messageApi } from '@/api/message'
import { formatDate } from '@/utils/index'
import type { Message } from '@/types'

const messageId = ref(0)
const message = ref<Message>({
  id: 0,
  userId: 0,
  title: '',
  content: '',
  type: 0,
  isRead: false,
  createTime: '',
})

onLoad((options: any) => {
  messageId.value = Number(options.id)
})

onMounted(async () => {
  await fetchMessageDetail()
})

async function fetchMessageDetail() {
  try {
    message.value = await messageApi.getDetail(messageId.value)
  } catch (error) {
    console.error('fetchMessageDetail error:', error)
  }
}
</script>

<style lang="scss" scoped>
.message-detail-container {
  min-height: 100vh;
  background: #f8f8f8;
}

.message-header {
  background: #fff;
  padding: 40rpx 30rpx;
  text-align: center;

  .message-title {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }

  .message-time {
    display: block;
    font-size: 24rpx;
    color: #999;
  }
}

.message-content {
  background: #fff;
  margin-top: 20rpx;
  padding: 30rpx;

  .message-text {
    font-size: 28rpx;
    color: #666;
    line-height: 1.8;
  }
}
</style>
