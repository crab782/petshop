<template>
  <view class="page">
    <view class="cart-header">
      <van-checkbox v-model="allSelected" @change="handleSelectAll">全选</van-checkbox>
      <text class="edit-btn" @click="isEdit = !isEdit">{{ isEdit ? '完成' : '编辑' }}</text>
    </view>
    
    <view class="cart-list" v-if="cartItems.length > 0">
      <view 
        v-for="item in cartItems" 
        :key="item.id"
        class="cart-item"
      >
        <van-checkbox v-model="item.selected" @change="handleItemSelect(item)" />
        <image class="product-image" :src="item.product.image" mode="aspectFill" @click="handleProductClick(item)" />
        <view class="product-info">
          <text class="product-name">{{ item.product.name }}</text>
          <view class="product-price">
            <text class="price">¥{{ item.product.price }}</text>
          </view>
          <view class="product-actions">
            <van-stepper 
              v-model="item.quantity" 
              min="1" 
              :max="item.product.stock"
              @change="handleQuantityChange(item)"
            />
          </view>
        </view>
        <van-icon v-if="isEdit" name="delete" size="20" color="#ee0a24" @click="handleDelete(item)" />
      </view>
    </view>
    
    <view class="empty-cart" v-else>
      <van-empty description="购物车是空的">
        <van-button type="primary" size="small" @click="handleGoShopping">去购物</van-button>
      </van-empty>
    </view>
    
    <view class="cart-footer" v-if="cartItems.length > 0">
      <view class="total-info">
        <text class="total-label">合计：</text>
        <text class="total-price">¥{{ totalPrice.toFixed(2) }}</text>
      </view>
      <van-button type="primary" :disabled="selectedCount === 0" @click="handleCheckout">
        结算({{ selectedCount }})
      </van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { CartItem } from '@/types'

const isEdit = ref(false)
const cartItems = ref<CartItem[]>([])
const allSelected = computed(() => cartItems.value.length > 0 && cartItems.value.every(item => item.selected))
const selectedItems = computed(() => cartItems.value.filter(item => item.selected))
const selectedCount = computed(() => selectedItems.value.reduce((sum, item) => sum + item.quantity, 0))
const totalPrice = computed(() => selectedItems.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0))

onMounted(() => {
  loadCartItems()
})

function loadCartItems() {
  cartItems.value = [
    { id: 1, productId: 1, product: { id: 1, name: '皇家猫粮 成猫通用型', price: 128, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg', stock: 100, sales: 1234, categoryId: 1, merchantId: 1 }, quantity: 2, selected: true },
    { id: 2, productId: 2, product: { id: 2, name: '宠物自动喂食器', price: 299, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg', stock: 50, sales: 567, categoryId: 2, merchantId: 1 }, quantity: 1, selected: true }
  ]
}

function handleSelectAll(checked: boolean) {
  cartItems.value.forEach(item => {
    item.selected = checked
  })
}

function handleItemSelect(item: CartItem) {
  console.log('Item selected:', item.id, item.selected)
}

function handleQuantityChange(item: CartItem) {
  console.log('Quantity changed:', item.id, item.quantity)
}

function handleDelete(item: CartItem) {
  uni.showModal({
    title: '提示',
    content: '确定要删除这个商品吗？',
    success: (res) => {
      if (res.confirm) {
        const index = cartItems.value.findIndex(i => i.id === item.id)
        if (index > -1) {
          cartItems.value.splice(index, 1)
        }
      }
    }
  })
}

function handleProductClick(item: CartItem) {
  uni.navigateTo({
    url: `/pages/product/detail?id=${item.productId}`
  })
}

function handleGoShopping() {
  uni.switchTab({
    url: '/pages/index/index'
  })
}

function handleCheckout() {
  if (selectedCount.value === 0) {
    uni.showToast({
      title: '请选择商品',
      icon: 'none'
    })
    return
  }
  
  const selectedIds = selectedItems.value.map(item => item.id).join(',')
  uni.navigateTo({
    url: `/pages/order/checkout?cartItemIds=${selectedIds}`
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 100px;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: #fff;
  border-bottom: 1px solid #ebedf0;
}

.edit-btn {
  font-size: 14px;
  color: #1989fa;
}

.cart-list {
  background-color: #fff;
  margin-top: 10px;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #ebedf0;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  margin: 0 10px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  margin-top: 8px;
}

.price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}

.product-actions {
  margin-top: 10px;
}

.empty-cart {
  padding: 100px 0;
}

.cart-footer {
  position: fixed;
  bottom: 50px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background-color: #fff;
  border-top: 1px solid #ebedf0;
  padding-bottom: calc(10px + constant(safe-area-inset-bottom));
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
}

.total-info {
  display: flex;
  align-items: baseline;
}

.total-label {
  font-size: 14px;
  color: #333;
}

.total-price {
  font-size: 18px;
  color: #ee0a24;
  font-weight: 500;
}
</style>
