<template>
  <view class="loan-audit-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索申请人/商家名称"
      @search="handleSearch"
    />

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

    <view v-else class="loan-list">
      <van-checkbox-group v-model="selectedIds">
        <view
          v-for="loan in paginatedLoans"
          :key="loan.id"
          class="loan-item"
        >
          <van-checkbox :name="loan.id" />
          
          <view class="loan-content" @click="goToDetail(loan.id)">
            <view class="loan-header">
              <text class="loan-merchant">{{ loan.merchantName }}</text>
              <van-tag :type="getStatusType(loan.status)">
                {{ getStatusText(loan.status) }}
              </van-tag>
            </view>
            
            <view class="loan-info">
              <text class="info-item">贷款金额: ¥{{ loan.amount }}</text>
              <text class="info-item">贷款期限: {{ loan.period }}个月</text>
              <text class="info-item">申请时间: {{ loan.applyTime }}</text>
            </view>

            <view v-if="loan.status === 'pending'" class="loan-actions">
              <van-button size="small" type="primary" @click.stop="handleApprove(loan)">通过</van-button>
              <van-button size="small" type="danger" @click.stop="handleReject(loan)">拒绝</van-button>
            </view>
          </view>
        </view>
      </van-checkbox-group>

      <van-empty v-if="paginatedLoans.length === 0" description="暂无数据" />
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
const loans = ref<any[]>([])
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

const paginatedLoans = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return loans.value.slice(start, end)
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

const fetchLoans = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/finance/loan-applications',
      method: 'GET'
    })
    loans.value = (res.data as any[]).map((item: any) => ({
      ...item,
      applyTime: item.applyTime ? new Date(item.applyTime).toLocaleString('zh-CN') : ''
    }))
    total.value = loans.value.length
  } catch (error) {
    uni.showToast({ title: '获取贷款申请列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/finance/loan-detail?id=${id}` })
}

const handleApprove = async (loan: any) => {
  uni.showModal({
    title: '审核确认',
    content: '确认通过该贷款申请?',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/finance/loan-applications/${loan.id}/audit`,
            method: 'PUT',
            data: { status: 'approved' }
          })
          uni.showToast({ title: '审核通过', icon: 'success' })
          fetchLoans()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleReject = async (loan: any) => {
  uni.showModal({
    title: '拒绝原因',
    editable: true,
    placeholderText: '请输入拒绝原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          await uni.request({
            url: `/api/admin/finance/loan-applications/${loan.id}/audit`,
            method: 'PUT',
            data: { status: 'rejected', reason: res.content }
          })
          uni.showToast({ title: '已拒绝', icon: 'success' })
          fetchLoans()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchApprove = async () => {
  if (selectedIds.value.length === 0) {
    uni.showToast({ title: '请先选择要审核的申请', icon: 'none' })
    return
  }

  uni.showModal({
    title: '批量审核确认',
    content: `确认通过选中的 ${selectedIds.value.length} 个贷款申请?`,
    success: async (res) => {
      if (res.confirm) {
        try {
          for (const id of selectedIds.value) {
            await uni.request({
              url: `/api/admin/finance/loan-applications/${id}/audit`,
              method: 'PUT',
              data: { status: 'approved' }
            })
          }
          uni.showToast({ title: '批量审核成功', icon: 'success' })
          selectedIds.value = []
          fetchLoans()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleBatchReject = async () => {
  if (selectedIds.value.length === 0) {
    uni.showToast({ title: '请先选择要审核的申请', icon: 'none' })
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
              url: `/api/admin/finance/loan-applications/${id}/audit`,
              method: 'PUT',
              data: { status: 'rejected', reason: res.content }
            })
          }
          uni.showToast({ title: '批量拒绝成功', icon: 'success' })
          selectedIds.value = []
          fetchLoans()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchLoans()
})
</script>

<style lang="scss" scoped>
.loan-audit-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.batch-actions {
  display: flex;
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.loan-list {
  .loan-item {
    display: flex;
    gap: 20rpx;
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .loan-content {
      flex: 1;

      .loan-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        .loan-merchant {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }
      }

      .loan-info {
        display: flex;
        flex-direction: column;
        gap: 8rpx;
        margin-bottom: 16rpx;

        .info-item {
          font-size: 26rpx;
          color: #666;
        }
      }

      .loan-actions {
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
