<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="merchant">
      <view class="merchant-header">
        <view class="merchant-avatar">
          <text class="avatar-text">{{ merchant.name?.charAt(0) }}</text>
        </view>
        <view class="merchant-info">
          <text class="merchant-name">{{ merchant.name }}</text>
          <view class="merchant-rating">
            <van-icon name="star" color="#ff976a" />
            <text>{{ merchant.rating || 5.0 }}</text>
            <text class="review-count">({{ merchant.reviewCount || 0 }}条评价)</text>
          </view>
          <text class="merchant-address">{{ merchant.address }}</text>
        </view>
      </view>

      <van-cell-group inset>
        <van-cell title="联系电话" :value="merchant.phone" />
        <van-cell title="商家描述" :label="merchant.description || '暂无描述'" />
      </van-cell-group>

      <van-tabs v-model:active="activeTab">
        <van-tab title="服务" name="services">
          <view class="service-list">
            <view
              v-for="service in services"
              :key="service.id"
              class="service-item"
              @click="goToService(service.id)"
            >
              <view class="service-image">
                <text class="emoji">🐾</text>
              </view>
              <view class="service-info">
                <text class="service-name">{{ service.name }}</text>
                <text class="service-price">¥{{ service.price }}</text>
              </view>
            </view>
          </view>
        </van-tab>

        <van-tab title="商品" name="products">
          <view class="product-list">
            <view
              v-for="product in products"
              :key="product.id"
              class="product-item"
              @click="goToProduct(product.id)"
            >
              <image class="product-image" :src="product.image || defaultImage" mode="aspectFill" />
              <view class="product-info">
                <text class="product-name">{{ product.name }}</text>
                <text class="product-price">¥{{ product.price }}</text>
              </view>
            </view>
          </view>
        </van-tab>

        <van-tab title="评价" name="reviews">
          <view class="reviews-list">
            <view v-for="review in reviews" :key="review.id" class="review-item">
              <view class="review-header">
                <view class="user-avatar">{{ review.userName?.charAt(0) || 'U' }}</view>
                <view class="user-info">
                  <text class="user-name">{{ review.userName }}</text>
                  <view class="review-rating">
                    <van-icon v-for="i in 5" :key="i" name="star" :color="i <= review.rating ? '#ff976a' : '#eee'" size="12" />
                  </view>
                </view>
              </view>
              <text class="review-content">{{ review.content }}</text>
            </view>
          </view>
        </van-tab>
      </van-tabs>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getMerchantInfo, getMerchantServices, getMerchantProducts, getMerchantReviews } from '@/api/user'
import type { MerchantInfo, Service, Product, MerchantReview } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const loading = ref(false)
const merchant = ref<MerchantInfo | null>(null)
const services = ref<Service[]>([])
const products = ref<Product[]>([])
const reviews = ref<MerchantReview[]>([])
const activeTab = ref('services')

const fetchMerchant = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id

  if (!id) {
    uni.showToast({ title: '无效的商家', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const [merchantRes, servicesRes, productsRes, reviewsRes] = await Promise.all([
      getMerchantInfo(Number(id)),
      getMerchantServices(Number(id)),
      getMerchantProducts(Number(id)),
      getMerchantReviews(Number(id))
    ])
    merchant.value = merchantRes
    services.value = servicesRes || []
    products.value = productsRes || []
    reviews.value = reviewsRes || []
  } catch (error) {
    console.error('获取商家详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const goToService = (id: number) => {
  uni.navigateTo({ url: `/pages/service/detail?id=${id}` })
}

const goToProduct = (id: number) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` })
}

onMounted(() => {
  fetchMerchant()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.merchant-header {
  display: flex;
  background-color: #fff;
  padding: 20px;
  margin-bottom: 10px;
}

.merchant-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.avatar-text {
  color: #fff;
  font-size: 28px;
  font-weight: bold;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  display: block;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.merchant-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 14px;
  color: #ff976a;
}

.review-count {
  font-size: 12px;
  color: #969799;
}

.merchant-address {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 6px;
}

.service-list, .product-list, .reviews-list {
  padding: 10px;
}

.service-item, .product-item {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
}

.service-image, .product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;

  .emoji {
    font-size: 30px;
  }
}

.service-info, .product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.service-name, .product-name {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.service-price, .product-price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
  margin-top: 8px;
}

.review-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
}

.review-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #1989fa;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  margin-right: 10px;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.review-rating {
  margin-top: 2px;
}

.review-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}
</style>
