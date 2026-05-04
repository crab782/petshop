<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="product">
      <van-swiper class="product-images" :autoplay="3000" indicator-color="white">
        <van-swiper-item>
          <image class="product-image" :src="product.image || defaultImage" mode="aspectFill" />
        </van-swiper-item>
      </van-swiper>

      <view class="product-info">
        <text class="product-name">{{ product.name }}</text>
        <text class="product-price">¥{{ product.price }}</text>
        <text class="product-sales">已售 {{ product.sales || 0 }} 件</text>
      </view>

      <van-cell-group inset>
        <van-cell title="商品描述" :label="product.description || '暂无描述'" />
      </van-cell-group>

      <van-cell-group v-if="product.merchantName" inset>
        <van-cell title="商家" :value="product.merchantName" is-link @click="goToMerchant" />
      </van-cell-group>

      <view class="bottom-bar">
        <van-goods-action>
          <van-goods-action-icon icon="chat-o" text="客服" />
          <van-goods-action-icon icon="cart-o" text="购物车" @click="goToCart" />
          <van-goods-action-button type="warning" text="加入购物车" @click="handleAddToCart" />
          <van-goods-action-button type="danger" text="立即购买" @click="handleBuyNow" />
        </van-goods-action>
      </view>
    </template>

    <van-empty v-else description="商品不存在" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getProductById, addToCart } from '@/api/user'
import type { Product } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const loading = ref(false)
const product = ref<Product | null>(null)

const fetchProduct = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id

  if (!id) {
    uni.showToast({ title: '无效的商品', icon: 'none' })
    return
  }

  loading.value = true
  try {
    product.value = await getProductById(Number(id))
  } catch (error) {
    console.error('获取商品详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleAddToCart = async () => {
  if (!product.value) return

  try {
    await addToCart({ productId: product.value.id, quantity: 1 })
    uni.showToast({ title: '已加入购物车', icon: 'success' })
  } catch (error) {
    console.error('加入购物车失败:', error)
    uni.showToast({ title: '添加失败', icon: 'none' })
  }
}

const handleBuyNow = () => {
  if (!product.value) return
  uni.navigateTo({
    url: `/pages/checkout/index?items=${encodeURIComponent(JSON.stringify([{
      productId: product.value.id,
      productName: product.value.name,
      productImage: product.value.image,
      price: product.value.price,
      quantity: 1,
      merchantId: product.value.merchantId,
      merchantName: product.value.merchantName
    }]))}`
  })
}

const goToCart = () => {
  uni.switchTab({ url: '/pages/cart/index' })
}

const goToMerchant = () => {
  if (product.value?.merchantId) {
    uni.navigateTo({ url: `/pages/merchant/detail?id=${product.value.merchantId}` })
  }
}

onMounted(() => {
  fetchProduct()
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

.product-images {
  height: 300px;
}

.product-image {
  width: 100%;
  height: 100%;
}

.product-info {
  background-color: #fff;
  padding: 15px;
  margin-bottom: 10px;
}

.product-name {
  display: block;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.product-price {
  display: block;
  font-size: 24px;
  color: #ee0a24;
  font-weight: bold;
  margin-top: 10px;
}

.product-sales {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 8px;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
