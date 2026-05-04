<template>
  <view class="users-page">
    <van-search
      v-model="searchQuery"
      placeholder="请输入用户名或邮箱"
      show-action
      @search="handleSearch"
      @clear="handleReset"
    >
      <template #action>
        <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
      </template>
    </van-search>

    <view class="batch-actions">
      <text class="selected-info">已选择 {{ selectedUsers.length }} 项</text>
      <van-button size="small" type="primary" :disabled="selectedUsers.length === 0" @click="handleBatchEnable">
        批量启用
      </van-button>
      <van-button size="small" type="warning" :disabled="selectedUsers.length === 0" @click="handleBatchDisable">
        批量禁用
      </van-button>
      <van-button size="small" type="danger" :disabled="selectedUsers.length === 0" @click="handleBatchDelete">
        批量删除
      </van-button>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="user-list">
      <van-checkbox-group v-model="selectedUsers">
        <view
          v-for="user in paginatedUsers"
          :key="user.id"
          class="user-item"
        >
          <van-checkbox :name="user.id" />
          
          <view class="user-content" @click="goToDetail(user.id)">
            <view class="user-header">
              <text class="user-name">{{ user.username }}</text>
              <van-tag :type="user.status === '正常' ? 'success' : 'danger'">
                {{ user.status }}
              </van-tag>
            </view>
            
            <view class="user-info">
              <text class="info-item">ID: {{ user.id }}</text>
              <text class="info-item">邮箱: {{ user.email || '-' }}</text>
              <text class="info-item">手机: {{ user.phone || '-' }}</text>
              <text class="info-item">注册时间: {{ user.createTime }}</text>
            </view>

            <view class="user-actions">
              <van-button size="small" type="primary" @click.stop="goToDetail(user.id)">详情</van-button>
              <van-button
                v-if="user.status === '正常'"
                size="small"
                type="warning"
                @click.stop="handleStatusChange(user)"
              >
                禁用
              </van-button>
              <van-button
                v-else
                size="small"
                type="primary"
                @click.stop="handleStatusChange(user)"
              >
                启用
              </van-button>
              <van-button size="small" type="danger" @click.stop="handleDelete(user)">删除</van-button>
            </view>
          </view>
        </view>
      </van-checkbox-group>

      <van-empty v-if="paginatedUsers.length === 0" description="暂无数据" />
    </view>

    <view v-if="pagination.total > 0" class="pagination">
      <view class="pagination-info">
        <text>共 {{ pagination.total }} 条</text>
        <text>每页</text>
        <picker :value="pageSizeIndex" :range="pageSizeOptions" @change="handlePageSizeChange">
          <view class="picker">{{ pageSizeOptions[pageSizeIndex] }}</view>
        </picker>
        <text>条</text>
      </view>
      <van-pagination
        v-model="pagination.current"
        :total-items="pagination.total"
        :items-per-page="pagination.pageSize"
        @change="handlePageChange"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const loading = ref(false)
const userList = ref<any[]>([])
const searchQuery = ref('')
const selectedUsers = ref<number[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredUsers = ref<any[]>([])

const pageSizeOptions = ['10', '20', '50', '100']
const pageSizeIndex = ref(0)

const paginatedUsers = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredUsers.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const handleSearch = () => {
  let result = userList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = userList.value.filter(user =>
      user.username.toLowerCase().includes(query) ||
      (user.email && user.email.toLowerCase().includes(query))
    )
  }
  filteredUsers.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (e: any) => {
  pageSizeIndex.value = e.detail.value
  pagination.value.pageSize = parseInt(pageSizeOptions[e.detail.value])
  pagination.value.current = 1
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/users/detail?id=${id}` })
}

const handleStatusChange = async (user: any) => {
  const action = user.status === '正常' ? '禁用' : '启用'
  const newStatus = user.status === '正常' ? 'disabled' : 'active'

  uni.showModal({
    title: `${action}确认`,
    content: `确定要${action}用户 "${user.username}" 吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/users/${user.id}/status`,
            method: 'PUT',
            data: { status: newStatus }
          })
          uni.showToast({ title: `${action}成功`, icon: 'success' })
          loadUsers()
        } catch (error) {
          uni.showToast({ title: `${action}失败`, icon: 'none' })
        }
      }
    }
  })
}

const handleDelete = async (user: any) => {
  uni.showModal({
    title: '删除确认',
    content: `确定要删除用户 "${user.username}" 吗？此操作不可恢复！`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/users/${user.id}`,
            method: 'DELETE'
          })
          uni.showToast({ title: '删除成功', icon: 'success' })
          loadUsers()
        } catch (error) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchEnable = async () => {
  if (selectedUsers.value.length === 0) {
    uni.showToast({ title: '请先选择要启用的用户', icon: 'none' })
    return
  }

  uni.showModal({
    title: '批量启用',
    content: `确定要启用选中的 ${selectedUsers.value.length} 个用户吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: '/api/admin/users/batch/status',
            method: 'PUT',
            data: { ids: selectedUsers.value, status: 'active' }
          })
          uni.showToast({ title: '批量启用成功', icon: 'success' })
          selectedUsers.value = []
          loadUsers()
        } catch (error) {
          uni.showToast({ title: '批量启用失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchDisable = async () => {
  if (selectedUsers.value.length === 0) {
    uni.showToast({ title: '请先选择要禁用的用户', icon: 'none' })
    return
  }

  uni.showModal({
    title: '批量禁用',
    content: `确定要禁用选中的 ${selectedUsers.value.length} 个用户吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: '/api/admin/users/batch/status',
            method: 'PUT',
            data: { ids: selectedUsers.value, status: 'disabled' }
          })
          uni.showToast({ title: '批量禁用成功', icon: 'success' })
          selectedUsers.value = []
          loadUsers()
        } catch (error) {
          uni.showToast({ title: '批量禁用失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchDelete = async () => {
  if (selectedUsers.value.length === 0) {
    uni.showToast({ title: '请先选择要删除的用户', icon: 'none' })
    return
  }

  uni.showModal({
    title: '批量删除',
    content: `确定要删除选中的 ${selectedUsers.value.length} 个用户吗？此操作不可恢复！`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: '/api/admin/users/batch',
            method: 'DELETE',
            data: { ids: selectedUsers.value }
          })
          uni.showToast({ title: '批量删除成功', icon: 'success' })
          selectedUsers.value = []
          loadUsers()
        } catch (error) {
          uni.showToast({ title: '批量删除失败', icon: 'none' })
        }
      }
    }
  })
}

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/users',
      method: 'GET'
    })
    const users = res.data as any
    userList.value = users.map((user: any) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      status: user.status === 'active' ? '正常' : '禁用',
      createTime: user.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    uni.showToast({ title: '加载用户列表失败', icon: 'none' })
    console.error('Error loading users:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style lang="scss" scoped>
.users-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;

  .selected-info {
    font-size: 24rpx;
    color: #999;
    margin-right: auto;
  }
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.user-list {
  .user-item {
    display: flex;
    gap: 20rpx;
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .user-content {
      flex: 1;

      .user-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        .user-name {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }
      }

      .user-info {
        display: flex;
        flex-direction: column;
        gap: 8rpx;
        margin-bottom: 16rpx;

        .info-item {
          font-size: 26rpx;
          color: #666;
        }
      }

      .user-actions {
        display: flex;
        gap: 16rpx;
        justify-content: flex-end;
      }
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
    display: flex;
    align-items: center;
    gap: 8rpx;
    font-size: 24rpx;
    color: #999;

    .picker {
      padding: 4rpx 16rpx;
      border: 1rpx solid #ddd;
      border-radius: 8rpx;
    }
  }
}
</style>
