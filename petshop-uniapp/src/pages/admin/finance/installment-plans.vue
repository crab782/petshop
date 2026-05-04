<template>
  <view class="installment-plans-page">
    <view class="header-actions">
      <van-button type="primary" size="small" @click="goToCreate">添加方案</van-button>
    </view>

    <van-search
      v-model="searchKeyword"
      placeholder="搜索方案名称"
      @search="handleSearch"
    />

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="plan-list">
      <view
        v-for="plan in paginatedPlans"
        :key="plan.id"
        class="plan-item"
      >
        <view class="plan-header">
          <text class="plan-name">{{ plan.name }}</text>
          <van-tag :type="plan.status === 'active' ? 'success' : 'default'">
            {{ plan.status === 'active' ? '启用' : '停用' }}
          </van-tag>
        </view>

        <view class="plan-info">
          <text class="info-item">期数: {{ plan.periods }}期</text>
          <text class="info-item">手续费率: {{ plan.feeRate }}%</text>
          <text class="info-item">最低金额: ¥{{ plan.minAmount }}</text>
          <text class="info-item">最高金额: ¥{{ plan.maxAmount }}</text>
        </view>

        <view class="plan-actions">
          <van-button size="small" type="primary" @click.stop="handleEdit(plan)">编辑</van-button>
          <van-button
            v-if="plan.status === 'active'"
            size="small"
            type="warning"
            @click.stop="handleDisable(plan)"
          >
            停用
          </van-button>
          <van-button
            v-else
            size="small"
            type="primary"
            @click.stop="handleEnable(plan)"
          >
            启用
          </van-button>
        </view>
      </view>

      <van-empty v-if="paginatedPlans.length === 0" description="暂无数据" />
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
const plans = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const paginatedPlans = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return plans.value.slice(start, end)
})

const fetchPlans = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/finance/installment-plans',
      method: 'GET'
    })
    plans.value = res.data as any[]
    total.value = plans.value.length
  } catch (error) {
    uni.showToast({ title: '获取方案列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/admin/finance/installment-edit' })
}

const handleEdit = (plan: any) => {
  uni.navigateTo({ url: `/pages/admin/finance/installment-edit?id=${plan.id}` })
}

const handleDisable = async (plan: any) => {
  uni.showModal({
    title: '停用确认',
    content: '确定要停用该方案吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/finance/installment-plans/${plan.id}/status`,
            method: 'PUT',
            data: { status: 'inactive' }
          })
          uni.showToast({ title: '停用成功', icon: 'success' })
          fetchPlans()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleEnable = async (plan: any) => {
  try {
    await uni.request({
      url: `/api/admin/finance/installment-plans/${plan.id}/status`,
      method: 'PUT',
      data: { status: 'active' }
    })
    uni.showToast({ title: '启用成功', icon: 'success' })
    fetchPlans()
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchPlans()
})
</script>

<style lang="scss" scoped>
.installment-plans-page {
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

.plan-list {
  .plan-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .plan-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .plan-name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .plan-info {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      margin-bottom: 16rpx;

      .info-item {
        font-size: 26rpx;
        color: #666;
      }
    }

    .plan-actions {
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
