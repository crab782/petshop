<template>
  <view class="message-list-container">
    <view class="header-actions">
      <u-button size="small" text="全部已读" @click="handleMarkAllRead" :disabled="unreadCount === 0" />
    </view>

    <scroll-view
      scroll-y
      class="message-scroll"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view class="message-list">
        <view
          v-for="item in messageList"
          :key="item.id"
          class="message-item"
          :class="{ unread: !item.isRead }"
          @click="handleMessageClick(item)"
        >
          <view class="message-icon">
            <u-icon :name="getMessageIcon(item.type)" :color="getMessageColor(item.type)" size="40" />
          </view>
          <view class="message-content">
            <view class="message-header">
              <text class="message-title">{{ item.title }}</text>
              <text class="message-time">{{ formatTime(new Date(item.createTime).getTime()) }}</text>
            </view>
            <text class="message-text">{{ item.content }}</text>
          </view>
          <view v-if="!item.isRead" class="unread-dot" />
        </view>
      </view>

      <u-loadmore :status="loadStatus" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMessageStore } from '@/stores/message'
import { formatTime, navigateTo } from '@/utils/index'
import type { Message, PaginationResult } from '@/types'

const messageStore = useMessageStore()

const messageList = ref<Message[]>([])
const page = ref(1)
const pageSize = 20
const total = ref(0)
const loadStatus = ref<'loadmore' | 'loading' | 'nomore'>('loadmore')
const isRefreshing = ref(false)

const unreadCount = computed(() => messageStore.unreadCount)

onMounted(async () => {
  await fetchMessages()
  await messageStore.fetchUnreadCount()
})

async function fetchMessages(isRefresh = false) {
  if (loadStatus.value === 'loading') return

  loadStatus.value = 'loading'
  try {
    const result: PaginationResult<Message> = await messageStore.fetchMessages(page.value, pageSize)

    if (isRefresh || page.value === 1) {
      messageList.value = result.list
    } else {
      messageList.value.push(...result.list)
    }
    total.value = result.total

    if (messageList.value.length >= total.value) {
      loadStatus.value = 'nomore'
    } else {
      loadStatus.value = 'loadmore'
    }
  } catch (error) {
    console.error('fetchMessages error:', error)
    loadStatus.value = 'loadmore'
  }
}

async function onRefresh() {
  isRefreshing.value = true
  page.value = 1
  await fetchMessages(true)
  await messageStore.fetchUnreadCount()
  isRefreshing.value = false
}

async function loadMore() {
  if (loadStatus.value === 'nomore' || loadStatus.value === 'loading') return
  page.value++
  await fetchMessages()
}

async function handleMessageClick(item: Message) {
  if (!item.isRead) {
    await messageStore.markAsRead(item.id)
  }
  navigateTo(`/pages/message/detail?id=${item.id}`)
}

async function handleMarkAllRead() {
  await messageStore.markAllAsRead()
}

function getMessageIcon(type: number): string {
  const icons = ['bell', 'order', 'coupon', 'info-circle']
  return icons[type] || 'info-circle'
}

function getMessageColor(type: number): string {
  const colors = ['#1890ff', '#52c41a', '#ff9500', '#999']
  return colors[type] || '#999'
}
</script>

<style lang="scss" scoped>
.message-list-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.header-actions {
  padding: 20rpx 30rpx;
  background: #fff;
  display: flex;
  justify-content: flex-end;
}

.message-scroll {
  flex: 1;
  height: 0;
}

.message-list {
  .message-item {
    display: flex;
    gap: 20rpx;
    padding: 30rpx;
    background: #fff;
    border-bottom: 1rpx solid #f0f0f0;
    position: relative;

    &.unread {
      background: #f0f7ff;
    }

    .message-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .message-content {
      flex: 1;

      .message-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12rpx;

        .message-title {
          font-size: 30rpx;
          font-weight: bold;
          color: #333;
        }

        .message-time {
          font-size: 24rpx;
          color: #999;
        }
      }

      .message-text {
        font-size: 26rpx;
        color: #666;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .unread-dot {
      position: absolute;
      top: 30rpx;
      right: 30rpx;
      width: 16rpx;
      height: 16rpx;
      border-radius: 50%;
      background: #ff4d4f;
    }
  }
}
</style>
