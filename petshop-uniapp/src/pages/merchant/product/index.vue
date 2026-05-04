<template>
  <view class="product-list">
    <view class="search-bar">
      <van-search
        v-model="searchForm.keyword"
        placeholder="搜索商品名称"
        show-action
        @search="handleSearch"
        @clear="handleReset"
      >
        <template #action>
          <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
        </template>
      </van-search>
    </view>

    <view class="filter-bar">
      <van-dropdown-menu>
        <van-dropdown-item v-model="searchForm.type" :options="typeOptions" @change="handleSearch" />
        <van-dropdown-item v-model="searchForm.status" :options="statusOptions" @change="handleSearch" />
      </van-dropdown-menu>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="products.length === 0" class="empty-state">
      <van-empty description="暂无商品数据" />
    </view>

    <view v-else class="product-grid">
      <view v-for="item in products" :key="item.id" class="product-card" @click="handleEdit(item)">
        <image class="product-image" :src="item.image || '/static/default-product.png'" mode="aspectFill" />
        <view class="product-info">
          <text class="product-name">{{ item.name }}</text>
          <view class="product-tags">
            <van-tag v-if="item.type === 'live_pet'" type="danger" size="small">活体宠物</van-tag>
            <van-tag v-else type="default" size="small">宠物周边</van-tag>
            <van-tag v-if="item.isNearExpiry" type="warning" size="small">临期</van-tag>
            <van-tag v-if="item.prescriptionRequired" type="danger" size="small">处方</van-tag>
          </view>
          <view class="product-price">
            <text class="price">¥{{ item.price?.toFixed(2) }}</text>
            <text class="stock">库存: {{ item.stock }}</text>
          </view>
          <view class="product-status">
            <van-switch v-model="item.status" size="40rpx" active-value="enabled" inactive-value="disabled" @change="handleStatusChange(item)" />
            <text :class="['status-text', item.status === 'enabled' ? 'enabled' : 'disabled']">
              {{ item.status === 'enabled' ? '已启用' : '已禁用' }}
            </text>
          </view>
        </view>
        <view class="product-actions">
          <van-button size="small" type="primary" plain @click.stop="handleEdit(item)">编辑</van-button>
          <van-button size="small" type="danger" plain @click.stop="handleDelete(item)">删除</van-button>
        </view>
      </view>
    </view>

    <view v-if="total > 0" class="pagination">
      <text class="page-info">共 {{ total }} 条</text>
    </view>

    <view class="fab-btn" @click="handleAdd">
      <van-icon name="plus" size="48rpx" color="#fff" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Product {
  id: number
  name: string
  image?: string
  price: number
  stock: number
  category?: string
  status: string
  type?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
}

const loading = ref(false)
const products = ref<Product[]>([])
const total = ref(0)

const searchForm = ref({
  keyword: '',
  type: 'all',
  status: 'all'
})

const typeOptions = [
  { text: '全部类型', value: 'all' },
  { text: '活体宠物', value: 'live_pet' },
  { text: '宠物周边', value: 'pet_supplies' }
]

const statusOptions = [
  { text: '全部状态', value: 'all' },
  { text: '已启用', value: 'enabled' },
  { text: '已禁用', value: 'disabled' }
]

const fetchProducts = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    products.value = [
      { id: 1, name: '金毛犬', image: '', price: 2999, stock: 5, status: 'enabled', type: 'live_pet' },
      { id: 2, name: '猫粮10kg', image: '', price: 199, stock: 50, status: 'enabled', type: 'pet_supplies' },
      { id: 3, name: '宠物沐浴露', image: '', price: 59, stock: 100, status: 'enabled', type: 'pet_supplies', isNearExpiry: true },
      { id: 4, name: '柯基犬', image: '', price: 3599, stock: 3, status: 'disabled', type: 'live_pet' },
      { id: 5, name: '宠物驱虫药', image: '', price: 89, stock: 200, status: 'enabled', type: 'pet_supplies', prescriptionRequired: true }
    ]
    total.value = products.value.length
  } catch (error) {
    console.error('获取商品列表失败:', error)
    uni.showToast({ title: '获取商品列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchProducts()
}

const handleReset = () => {
  searchForm.value = { keyword: '', type: 'all', status: 'all' }
  fetchProducts()
}

const handleAdd = () => {
  uni.navigateTo({ url: '/pages/merchant/product/edit' })
}

const handleEdit = (item: Product) => {
  uni.navigateTo({ url: `/pages/merchant/product/edit?id=${item.id}` })
}

const handleDelete = (item: Product) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除商品"${item.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await new Promise(resolve => setTimeout(resolve, 500))
          products.value = products.value.filter(p => p.id !== item.id)
          uni.showToast({ title: '删除成功', icon: 'success' })
        } catch (error) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

const handleStatusChange = async (item: Product) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    uni.showToast({ title: item.status === 'enabled' ? '已启用' : '已禁用', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '状态更新失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped lang="scss">
.product-list {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.search-bar {
  background: #fff;
  padding: 20rpx;
}

.filter-bar {
  background: #fff;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.product-grid {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 20rpx;
}

.product-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  display: flex;
  gap: 20rpx;
}

.product-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-tags {
  display: flex;
  gap: 8rpx;
  flex-wrap: wrap;
}

.product-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 32rpx;
  font-weight: 600;
  color: #ee0a24;
}

.stock {
  font-size: 24rpx;
  color: #999;
}

.product-status {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.status-text {
  font-size: 24rpx;
  
  &.enabled { color: #07c160; }
  &.disabled { color: #999; }
}

.product-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  justify-content: center;
}

.pagination {
  display: flex;
  justify-content: center;
  padding: 20rpx;
}

.page-info {
  font-size: 26rpx;
  color: #999;
}

.fab-btn {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #1989fa, #1976d2);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(25, 137, 250, 0.4);
}
</style>
