<template>
  <view class="audit-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索商家名称/联系人/手机号"
      show-action
      @search="handleSearch"
      @clear="handleSearch"
    >
      <template #action>
        <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
      </template>
    </van-search>

    <van-dropdown-menu>
      <van-dropdown-item v-model="statusFilter" :options="statusOptions" @change="handleSearch" />
    </van-dropdown-menu>

    <view class="batch-actions">
      <van-button size="small" type="primary" :disabled="selectedIds.length === 0" @click="handleBatchApprove">
        批量通过 ({{ selectedIds.length }})
      </van-button>
      <van-button size="small" type="danger" :disabled="selectedIds.length === 0" @click="handleBatchReject">
        批量拒绝 ({{ selectedIds.length }})
      </van-button>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="merchant-list">
      <van-checkbox-group v-model="selectedIds">
        <view
          v-for="merchant in paginatedMerchants"
          :key="merchant.id"
          class="merchant-item"
        >
          <van-checkbox :name="merchant.id" />
          
          <view class="merchant-content" @click="goToDetail(merchant.id)">
            <view class="merchant-header">
              <text class="merchant-name">{{ merchant.name }}</text>
              <van-tag :type="getStatusType(merchant.status)">
                {{ getStatusText(merchant.status) }}
              </van-tag>
            </view>
            
            <view class="merchant-info">
              <text class="info-item">联系人：{{ merchant.contactPerson || '-' }}</text>
              <text class="info-item">电话：{{ merchant.phone || '-' }}</text>
              <text class="info-item">地址：{{ merchant.address || '-' }}</text>
              <text class="info-item">申请时间：{{ merchant.createTime }}</text>
            </view>

            <view v-if="merchant.status === 'pending'" class="merchant-actions">
              <van-button size="small" type="primary" @click.stop="handleApprove(merchant)">通过</van-button>
              <van-button size="small" type="danger" @click.stop="handleReject(merchant)">拒绝</van-button>
            </view>
          </view>
        </view>
      </van-checkbox-group>

      <van-empty v-if="paginatedMerchants.length === 0" description="暂无数据" />
    </view>

    <view v-if="total > 0" class="pagination">
      <text class="pagination-info">共 {{ total }} 条</text>
      <van-pagination
        v-model="currentPage"
        :total-items="total"
        :items-per-page="pageSize"
        @change="handlePageChange"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const merchants = ref<any[]>([])
const selectedIds = ref<number[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { text: '全部状态', value: '' },
  { text: '待审核', value: 'pending' },
  { text: '已通过', value: 'approved' },
  { text: '已拒绝', value: 'rejected' }
]

const filteredMerchants = ref<any[]>([])

const paginatedMerchants = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredMerchants.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value)
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const fetchMerchants = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/merchants',
      method: 'GET'
    })
    const data = res.data as any
    merchants.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    uni.showToast({ title: '获取商家列表失败', icon: 'none' })
    console.error('Error fetching merchants:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = merchants.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      (m.phone && m.phone.includes(searchKeyword.value)) ||
      (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword))
    )
  }
  if (statusFilter.value) {
    result = result.filter(m => m.status === statusFilter.value)
  }
  filteredMerchants.value = result
  total.value = result.length
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/merchants/detail?id=${id}` })
}

const handleApprove = async (merchant: any) => {
  uni.showModal({
    title: '审核确认',
    content: '确认通过该商家审核?',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/merchants/${merchant.id}/audit`,
            method: 'PUT',
            data: { status: 'approved' }
          })
          uni.showToast({ title: '审核通过', icon: 'success' })
          fetchMerchants()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleReject = async (merchant: any) => {
  uni.showModal({
    title: '拒绝原因',
    editable: true,
    placeholderText: '请输入拒绝原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          await uni.request({
            url: `/api/admin/merchants/${merchant.id}/audit`,
            method: 'PUT',
            data: { status: 'rejected', reason: res.content }
          })
          uni.showToast({ title: '已拒绝', icon: 'success' })
          fetchMerchants()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchApprove = async () => {
  if (selectedIds.value.length === 0) {
    uni.showToast({ title: '请先选择要审核的商家', icon: 'none' })
    return
  }

  uni.showModal({
    title: '批量审核确认',
    content: `确认通过选中的 ${selectedIds.value.length} 家商家审核?`,
    success: async (res) => {
      if (res.confirm) {
        try {
          for (const id of selectedIds.value) {
            await uni.request({
              url: `/api/admin/merchants/${id}/audit`,
              method: 'PUT',
              data: { status: 'approved' }
            })
          }
          uni.showToast({ title: '批量审核成功', icon: 'success' })
          selectedIds.value = []
          fetchMerchants()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchReject = async () => {
  if (selectedIds.value.length === 0) {
    uni.showToast({ title: '请先选择要审核的商家', icon: 'none' })
    return
  }

  uni.showModal({
    title: '拒绝原因',
    editable: true,
    placeholderText: '请输入拒绝原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          for (const id of selectedIds.value) {
            await uni.request({
              url: `/api/admin/merchants/${id}/audit`,
              method: 'PUT',
              data: { status: 'rejected', reason: res.content }
            })
          }
          uni.showToast({ title: '批量拒绝成功', icon: 'success' })
          selectedIds.value = []
          fetchMerchants()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchMerchants()
})
</script>

<style lang="scss" scoped>
.audit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.batch-actions {
  display: flex;
  gap: 20rpx;
  padding: 20rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.merchant-list {
  .merchant-item {
    display: flex;
    gap: 20rpx;
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .merchant-content {
      flex: 1;

      .merchant-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        .merchant-name {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }
      }

      .merchant-info {
        display: flex;
        flex-direction: column;
        gap: 8rpx;
        margin-bottom: 16rpx;

        .info-item {
          font-size: 26rpx;
          color: #666;
        }
      }

      .merchant-actions {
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
    font-size: 24rpx;
    color: #999;
  }
}
</style>
