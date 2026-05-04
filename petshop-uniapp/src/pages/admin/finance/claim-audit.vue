<template>
  <view class="claim-audit-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索申请人/保单号"
      @search="handleSearch"
    />

    <van-dropdown-menu>
      <van-dropdown-item v-model="statusFilter" :options="statusOptions" @change="handleSearch" />
    </van-dropdown-menu>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="claim-list">
      <view
        v-for="claim in paginatedClaims"
        :key="claim.id"
        class="claim-item"
      >
        <view class="claim-header">
          <text class="claim-user">{{ claim.userName }}</text>
          <van-tag :type="getStatusType(claim.status)">
            {{ getStatusText(claim.status) }}
          </van-tag>
        </view>
        
        <view class="claim-info">
          <text class="info-item">保单号: {{ claim.policyNo }}</text>
          <text class="info-item">理赔金额: ¥{{ claim.amount }}</text>
          <text class="info-item">申请时间: {{ claim.applyTime }}</text>
          <text class="info-item">理赔原因: {{ claim.reason }}</text>
        </view>

        <view v-if="claim.images && claim.images.length > 0" class="claim-images">
          <image
            v-for="(img, index) in claim.images"
            :key="index"
            class="claim-image"
            :src="img"
            mode="aspectFill"
            @click="previewImage(claim.images, index)"
          />
        </view>

        <view v-if="claim.status === 'pending'" class="claim-actions">
          <van-button size="small" type="primary" @click.stop="handleApprove(claim)">通过</van-button>
          <van-button size="small" type="danger" @click.stop="handleReject(claim)">拒绝</van-button>
        </view>
      </view>

      <van-empty v-if="paginatedClaims.length === 0" description="暂无数据" />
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
const statusFilter = ref('pending')
const claims = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions = [
  { text: '全部状态', value: '' },
  { text: '待审核', value: 'pending' },
  { text: '已通过', value: 'approved' },
  { text: '已拒绝', value: 'rejected' }
]

const paginatedClaims = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return claims.value.slice(start, end)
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

const fetchClaims = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/finance/claims',
      method: 'GET'
    })
    claims.value = (res.data as any[]).map((item: any) => ({
      ...item,
      applyTime: item.applyTime ? new Date(item.applyTime).toLocaleString('zh-CN') : ''
    }))
    total.value = claims.value.length
  } catch (error) {
    uni.showToast({ title: '获取理赔申请列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const previewImage = (images: string[], index: number) => {
  uni.previewImage({
    urls: images,
    current: index
  })
}

const handleApprove = async (claim: any) => {
  uni.showModal({
    title: '审核确认',
    content: '确认通过该理赔申请?',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/finance/claims/${claim.id}/audit`,
            method: 'PUT',
            data: { status: 'approved' }
          })
          uni.showToast({ title: '审核通过', icon: 'success' })
          fetchClaims()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleReject = async (claim: any) => {
  uni.showModal({
    title: '拒绝原因',
    editable: true,
    placeholderText: '请输入拒绝原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          await uni.request({
            url: `/api/admin/finance/claims/${claim.id}/audit`,
            method: 'PUT',
            data: { status: 'rejected', reason: res.content }
          })
          uni.showToast({ title: '已拒绝', icon: 'success' })
          fetchClaims()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchClaims()
})
</script>

<style lang="scss" scoped>
.claim-audit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.claim-list {
  .claim-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .claim-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .claim-user {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .claim-info {
      display: flex;
      flex-direction: column;
      gap: 8rpx;
      margin-bottom: 16rpx;

      .info-item {
        font-size: 26rpx;
        color: #666;
      }
    }

    .claim-images {
      display: flex;
      gap: 12rpx;
      margin-bottom: 16rpx;

      .claim-image {
        width: 120rpx;
        height: 120rpx;
        border-radius: 8rpx;
      }
    }

    .claim-actions {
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
