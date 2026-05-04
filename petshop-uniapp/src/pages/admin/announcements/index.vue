<template>
  <view class="announcements-page">
    <view class="header-actions">
      <van-button type="primary" size="small" @click="goToCreate">发布公告</van-button>
    </view>

    <van-search
      v-model="searchKeyword"
      placeholder="搜索公告标题"
      show-action
      @search="handleSearch"
    >
      <template #action>
        <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
      </template>
    </van-search>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="announcement-list">
      <view
        v-for="announcement in paginatedAnnouncements"
        :key="announcement.id"
        class="announcement-item"
        @click="goToDetail(announcement.id)"
      >
        <view class="announcement-header">
          <text class="announcement-title">{{ announcement.title }}</text>
          <van-tag :type="announcement.status === 'published' ? 'success' : 'default'">
            {{ announcement.status === 'published' ? '已发布' : '草稿' }}
          </van-tag>
        </view>

        <view class="announcement-content">
          <text>{{ announcement.content }}</text>
        </view>

        <view class="announcement-footer">
          <text class="publish-time">发布时间: {{ announcement.publishTime || '-' }}</text>
          <text class="publisher">发布人: {{ announcement.publisher || '-' }}</text>
        </view>

        <view class="announcement-actions">
          <van-button size="small" type="primary" @click.stop="handleEdit(announcement)">编辑</van-button>
          <van-button
            v-if="announcement.status === 'draft'"
            size="small"
            type="success"
            @click.stop="handlePublish(announcement)"
          >
            发布
          </van-button>
          <van-button size="small" type="danger" @click.stop="handleDelete(announcement)">删除</van-button>
        </view>
      </view>

      <van-empty v-if="paginatedAnnouncements.length === 0" description="暂无数据" />
    </view>

    <view v-if="total > 0" class="pagination">
      <text class="pagination-info">共 {{ total }} 条</text>
      <van-pagination
        v-model="currentPage"
        :total-items="total"
        :items-per-page="pageSize"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const loading = ref(false)
const searchKeyword = ref('')
const announcements = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const paginatedAnnouncements = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return announcements.value.slice(start, end)
})

const fetchAnnouncements = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/announcements',
      method: 'GET'
    })
    announcements.value = (res.data as any[]).map((item: any) => ({
      ...item,
      publishTime: item.publishTime ? new Date(item.publishTime).toLocaleString('zh-CN') : '-'
    }))
    total.value = announcements.value.length
  } catch (error) {
    uni.showToast({ title: '获取公告列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/admin/announcements/edit' })
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/announcements/detail?id=${id}` })
}

const handleEdit = (announcement: any) => {
  uni.navigateTo({ url: `/pages/admin/announcements/edit?id=${announcement.id}` })
}

const handlePublish = async (announcement: any) => {
  uni.showModal({
    title: '发布确认',
    content: '确定要发布该公告吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/announcements/${announcement.id}/publish`,
            method: 'PUT'
          })
          uni.showToast({ title: '发布成功', icon: 'success' })
          fetchAnnouncements()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleDelete = async (announcement: any) => {
  uni.showModal({
    title: '删除确认',
    content: '确定要删除该公告吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/announcements/${announcement.id}`,
            method: 'DELETE'
          })
          uni.showToast({ title: '删除成功', icon: 'success' })
          fetchAnnouncements()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchAnnouncements()
})
</script>

<style lang="scss" scoped>
.announcements-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.header-actions {
  padding: 20rpx;
  background: #fff;
  display: flex;
  justify-content: flex-end;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.announcement-list {
  .announcement-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .announcement-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .announcement-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .announcement-content {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
      margin-bottom: 16rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .announcement-footer {
      display: flex;
      justify-content: space-between;
      margin-bottom: 16rpx;

      .publish-time, .publisher {
        font-size: 24rpx;
        color: #999;
      }
    }

    .announcement-actions {
      display: flex;
      gap: 16rpx;
      justify-content: flex-end;
    }
  }
}

.pagination {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;

  .pagination-info {
    font-size: 24rpx;
    color: #999;
  }
}
</style>
