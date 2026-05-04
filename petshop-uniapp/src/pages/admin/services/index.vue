<template>
  <view class="services-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索服务名称"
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

    <view v-else class="service-list">
      <view
        v-for="service in paginatedServices"
        :key="service.id"
        class="service-item"
        @click="goToDetail(service.id)"
      >
        <view class="service-header">
          <text class="service-name">{{ service.name }}</text>
          <van-tag :type="service.status === 'active' ? 'success' : 'default'">
            {{ service.status === 'active' ? '上架' : '下架' }}
          </van-tag>
        </view>
        
        <view class="service-info">
          <text class="info-item">分类: {{ service.category || '-' }}</text>
          <text class="info-item">价格: ¥{{ service.price }}</text>
          <text class="info-item">商家: {{ service.merchantName || '-' }}</text>
          <text class="info-item">销量: {{ service.salesCount || 0 }}</text>
        </view>

        <view class="service-actions">
          <van-button size="small" type="primary" @click.stop="handleEdit(service)">编辑</van-button>
          <van-button
            v-if="service.status === 'active'"
            size="small"
            type="warning"
            @click.stop="handleOffline(service)"
          >
            下架
          </van-button>
          <van-button
            v-else
            size="small"
            type="primary"
            @click.stop="handleOnline(service)"
          >
            上架
          </van-button>
        </view>
      </view>

      <van-empty v-if="paginatedServices.length === 0" description="暂无数据" />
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
const services = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const paginatedServices = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return services.value.slice(start, end)
})

const fetchServices = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/services',
      method: 'GET'
    })
    services.value = res.data as any[]
    total.value = services.value.length
  } catch (error) {
    uni.showToast({ title: '获取服务列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/services/detail?id=${id}` })
}

const handleEdit = (service: any) => {
  uni.navigateTo({ url: `/pages/admin/services/edit?id=${service.id}` })
}

const handleOffline = async (service: any) => {
  uni.showModal({
    title: '下架确认',
    content: '确定要下架该服务吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/services/${service.id}/status`,
            method: 'PUT',
            data: { status: 'inactive' }
          })
          uni.showToast({ title: '下架成功', icon: 'success' })
          fetchServices()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleOnline = async (service: any) => {
  try {
    await uni.request({
      url: `/api/admin/services/${service.id}/status`,
      method: 'PUT',
      data: { status: 'active' }
    })
    uni.showToast({ title: '上架成功', icon: 'success' })
    fetchServices()
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchServices()
})
</script>

<style lang="scss" scoped>
.services-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.service-list {
  .service-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .service-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .service-name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .service-info {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      margin-bottom: 16rpx;

      .info-item {
        font-size: 26rpx;
        color: #666;
      }
    }

    .service-actions {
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
