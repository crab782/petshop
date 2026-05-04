<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else-if="messageList.length === 0" class="empty-wrapper">
      <van-empty description="暂无消息" />
    </view>

    <view v-else class="message-list">
      <view
        v-for="message in messageList"
        :key="message.id"
        class="message-item"
        :class="{ unread: !message.isRead }"
      >
        <view class="message-header">
          <text class="message-title">{{ message.title }}</text>
          <text class="message-time">{{ message.time }}</text>
        </view>
        <text class="message-content">{{ message.content }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Message {
  id: number
  title: string
  content: string
  time: string
  isRead: boolean
}

const loading = ref(false)
const messageList = ref<Message[]>([])

const fetchMessages = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    messageList.value = [
      { id: 1, title: '预约提醒', content: '您预约的宠物美容服务将于明天下午2点开始', time: '2024-01-15 10:00', isRead: false },
      { id: 2, title: '订单发货', content: '您的订单已发货，快递单号：SF1234567890', time: '2024-01-14 15:30', isRead: true },
      { id: 3, title: '系统通知', content: '欢迎使用宠物服务平台', time: '2024-01-10 09:00', isRead: true }
    ]
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchMessages()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.empty-wrapper {
  padding: 50px;
}

.message-list {
  padding: 10px;
}

.message-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;

  &.unread {
    border-left: 3px solid #1989fa;
  }
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.message-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.message-time {
  font-size: 12px;
  color: #969799;
}

.message-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}
</style>
