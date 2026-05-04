<template>
  <view class="page">
    <van-checkbox-group v-model="selectedItems">
      <view v-if="loading" class="loading-wrapper">
        <van-loading />
      </view>

      <view v-else-if="cartItems.length === 0" class="empty-wrapper">
        <van-empty description="购物车是空的">
          <van-button type="primary" size="small" @click="goToShop">去逛逛</van-button>
        </van-empty>
      </view>

      <view v-else class="cart-list">
        <view v-for="item in cartItems" :key="item.id" class="cart-item">
          <van-checkbox :name="item.id" />
          <image class="product-image" :src="item.productImage || defaultImage" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ item.productName }}</text>
            <text class="merchant-name">{{ item.merchantName }}</text>
            <view class="product-meta">
              <text class="product-price">¥{{ item.price }}</text>
              <van-stepper v-model="item.quantity" :min="1" :max="99" @change="handleQuantityChange(item, $event)" />
            </view>
          </view>
          <van-icon name="delete" color="#ee0a24" @click="handleRemove(item)" />
        </view>
      </view>
    </van-checkbox-group>

    <van-submit-bar
      v-if="cartItems.length > 0"
      :price="totalAmount * 100"
      button-text="结算"
      @submit="handleSettle"
    >
      <van-checkbox v-model="allSelected" @change="handleSelectAll">全选</van-checkbox>
    </van-submit-bar>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getCart, updateCartItem, removeFromCart } from '@/api/user'
import type { CartItem } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const loading = ref(false)
const cartItems = ref<CartItem[]>([])
const selectedItems = ref<number[]>([])

const allSelected = computed({
  get: () => cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length,
  set: () => {}
})

const totalAmount = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const fetchCart = async () => {
  loading.value = true
  try {
    const res = await getCart()
    cartItems.value = res || []
    selectedItems.value = []
  } catch (error) {
    console.error('获取购物车失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleQuantityChange = async (item: CartItem, value: number) => {
  try {
    await updateCartItem(item.id, value)
    item.quantity = value
  } catch (error) {
    console.error('更新数量失败:', error)
    uni.showToast({ title: '更新失败', icon: 'none' })
    fetchCart()
  }
}

const handleRemove = async (item: CartItem) => {
  uni.showModal({
    title: '提示',
    content: '确定要从购物车中移除该商品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await removeFromCart(item.id)
          uni.showToast({ title: '已移除', icon: 'success' })
          fetchCart()
        } catch (error) {
          console.error('移除商品失败:', error)
          uni.showToast({ title: '移除失败', icon: 'none' })
        }
      }
    }
  })
}

const handleSelectAll = (val: boolean) => {
  selectedItems.value = val ? cartItems.value.map(item => item.id) : []
}

const handleSettle = () => {
  if (selectedItems.value.length === 0) {
    uni.showToast({ title: '请选择要结算的商品', icon: 'none' })
    return
  }

  const selectedCartItems = cartItems.value.filter(item => selectedItems.value.includes(item.id))
  uni.navigateTo({
    url: `/pages/checkout/index?items=${encodeURIComponent(JSON.stringify(selectedCartItems))}`
  })
}

const goToShop = () => {
  uni.switchTab({ url: '/pages/index/index' })
}

onMounted(() => {
  fetchCart()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 60px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.empty-wrapper {
  padding: 50px;
}

.cart-list {
  padding: 10px;
}

.cart-item {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
  gap: 12px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.product-name {
  font-size: 14px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.merchant-name {
  font-size: 12px;
  color: #969799;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}
</style>
