<template>
  <view class="insurance-products-page">
    <view class="header-actions">
      <van-button type="primary" size="small" @click="goToCreate">添加产品</van-button>
    </view>

    <van-search
      v-model="searchKeyword"
      placeholder="搜索产品名称"
      @search="handleSearch"
    />

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="product-list">
      <view
        v-for="product in paginatedProducts"
        :key="product.id"
        class="product-item"
      >
        <view class="product-header">
          <text class="product-name">{{ product.name }}</text>
          <van-tag :type="product.status === 'active' ? 'success' : 'default'">
            {{ product.status === 'active' ? '上架' : '下架' }}
          </van-tag>
        </view>

        <view class="product-info">
          <text class="info-item">保费: ¥{{ product.premium }}/{{ product.unit }}</text>
          <text class="info-item">保额: ¥{{ product.coverage }}</text>
          <text class="info-item">销量: {{ product.salesCount || 0 }}</text>
        </view>

        <view class="product-desc">
          <text>{{ product.description }}</text>
        </view>

        <view class="product-actions">
          <van-button size="small" type="primary" @click.stop="handleEdit(product)">编辑</van-button>
          <van-button
            v-if="product.status === 'active'"
            size="small"
            type="warning"
            @click.stop="handleOffline(product)"
          >
            下架
          </van-button>
          <van-button
            v-else
            size="small"
            type="primary"
            @click.stop="handleOnline(product)"
          >
            上架
          </van-button>
        </view>
      </view>

      <van-empty v-if="paginatedProducts.length === 0" description="暂无数据" />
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
const products = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return products.value.slice(start, end)
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/finance/insurance-products',
      method: 'GET'
    })
    products.value = res.data as any[]
    total.value = products.value.length
  } catch (error) {
    uni.showToast({ title: '获取产品列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToCreate = () => {
  uni.navigateTo({ url: '/pages/admin/finance/insurance-edit' })
}

const handleEdit = (product: any) => {
  uni.navigateTo({ url: `/pages/admin/finance/insurance-edit?id=${product.id}` })
}

const handleOffline = async (product: any) => {
  uni.showModal({
    title: '下架确认',
    content: '确定要下架该产品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/finance/insurance-products/${product.id}/status`,
            method: 'PUT',
            data: { status: 'inactive' }
          })
          uni.showToast({ title: '下架成功', icon: 'success' })
          fetchProducts()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const handleOnline = async (product: any) => {
  try {
    await uni.request({
      url: `/api/admin/finance/insurance-products/${product.id}/status`,
      method: 'PUT',
      data: { status: 'active' }
    })
    uni.showToast({ title: '上架成功', icon: 'success' })
    fetchProducts()
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<style lang="scss" scoped>
.insurance-products-page {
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

.product-list {
  .product-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .product-name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .product-info {
      display: flex;
      gap: 24rpx;
      margin-bottom: 12rpx;

      .info-item {
        font-size: 26rpx;
        color: #666;
      }
    }

    .product-desc {
      font-size: 26rpx;
      color: #999;
      margin-bottom: 16rpx;
    }

    .product-actions {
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
