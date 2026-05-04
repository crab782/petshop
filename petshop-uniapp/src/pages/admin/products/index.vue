<template>
  <view class="products-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索商品名称"
      show-action
      @search="handleSearch"
    >
      <template #action>
        <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
      </template>
    </van-search>

    <van-dropdown-menu>
      <van-dropdown-item v-model="categoryFilter" :options="categoryOptions" @change="handleSearch" />
      <van-dropdown-item v-model="statusFilter" :options="statusOptions" @change="handleSearch" />
    </van-dropdown-menu>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="product-list">
      <view
        v-for="product in paginatedProducts"
        :key="product.id"
        class="product-item"
        @click="goToDetail(product.id)"
      >
        <image class="product-image" :src="product.image || '/static/images/default-product.png'" mode="aspectFill" />
        
        <view class="product-content">
          <view class="product-header">
            <text class="product-name">{{ product.name }}</text>
            <van-tag :type="product.status === 'active' ? 'success' : 'default'">
              {{ product.status === 'active' ? '上架' : '下架' }}
            </van-tag>
          </view>
          
          <view class="product-info">
            <text class="price">¥{{ product.price }}</text>
            <text class="sales">销量: {{ product.salesCount || 0 }}</text>
            <text class="stock">库存: {{ product.stock || 0 }}</text>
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
const categoryFilter = ref('')
const statusFilter = ref('')
const products = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const categoryOptions = [
  { text: '全部分类', value: '' },
  { text: '宠物食品', value: 'food' },
  { text: '宠物用品', value: 'supplies' },
  { text: '宠物玩具', value: 'toys' },
  { text: '宠物服饰', value: 'clothing' }
]

const statusOptions = [
  { text: '全部状态', value: '' },
  { text: '上架', value: 'active' },
  { text: '下架', value: 'inactive' }
]

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return products.value.slice(start, end)
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/products',
      method: 'GET'
    })
    products.value = res.data as any[]
    total.value = products.value.length
  } catch (error) {
    uni.showToast({ title: '获取商品列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/products/detail?id=${id}` })
}

const handleEdit = (product: any) => {
  uni.navigateTo({ url: `/pages/admin/products/edit?id=${product.id}` })
}

const handleOffline = async (product: any) => {
  uni.showModal({
    title: '下架确认',
    content: '确定要下架该商品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/products/${product.id}/status`,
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
      url: `/api/admin/products/${product.id}/status`,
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
.products-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.product-list {
  .product-item {
    display: flex;
    gap: 20rpx;
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .product-image {
      width: 160rpx;
      height: 160rpx;
      border-radius: 12rpx;
      flex-shrink: 0;
    }

    .product-content {
      flex: 1;

      .product-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12rpx;

        .product-name {
          font-size: 28rpx;
          font-weight: bold;
          color: #333;
        }
      }

      .product-info {
        display: flex;
        gap: 16rpx;
        margin-bottom: 12rpx;

        .price {
          font-size: 28rpx;
          color: #ff4d4f;
          font-weight: bold;
        }

        .sales, .stock {
          font-size: 24rpx;
          color: #999;
        }
      }

      .product-actions {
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
