<template>
  <div class="merchant-detail-page">
    <van-nav-bar
      :title="merchantInfo?.name || '商家详情'"
      left-arrow
      @click-left="onBack"
    >
      <template #right>
        <van-icon
          :name="isFavorited ? 'star' : 'star-o'"
          :color="isFavorited ? '#ff9800' : '#666'"
          size="20"
          @click="toggleFavorite"
        />
      </template>
    </van-nav-bar>

    <van-loading v-if="loading" class="loading-center" />

    <template v-else-if="merchantInfo">
      <div class="merchant-header">
        <van-image
          v-if="merchantInfo.logo"
          :src="merchantInfo.logo"
          width="80"
          height="80"
          fit="cover"
          round
          class="merchant-logo"
        />
        <div v-else class="no-logo">
          <van-icon name="shop-o" size="40" />
        </div>
        <div class="merchant-basic">
          <div class="merchant-name">{{ merchantInfo.name }}</div>
          <div class="merchant-rating">
            <van-rate
              v-model="merchantInfo.rating"
              readonly
              :size="14"
              color="#ffd21e"
              void-icon="star"
              void-color="#eee"
            />
            <span class="rating-text">{{ merchantInfo.rating?.toFixed(1) || '0.0' }}</span>
            <span class="review-count">({{ merchantInfo.reviewCount || 0 }}条评价)</span>
          </div>
          <div class="merchant-contact">
            <van-icon name="phone-o" size="12" />
            <span>{{ merchantInfo.phone || '暂无电话' }}</span>
          </div>
          <div class="merchant-address">
            <van-icon name="location-o" size="12" />
            <span>{{ merchantInfo.address || '暂无地址' }}</span>
          </div>
        </div>
      </div>

      <van-cell-group v-if="merchantInfo.description" class="description-group">
        <van-cell title="商家简介" :label="merchantInfo.description" />
      </van-cell-group>

      <van-tabs v-model:active="activeTab" class="merchant-tabs">
        <van-tab title="服务" name="services">
          <div class="tab-content">
            <van-loading v-if="servicesLoading" class="loading-center" />
            <template v-else-if="services.length > 0">
              <div v-for="service in services" :key="service.id" class="service-card" @click="goToServiceBook(service.id)">
                <van-card :title="service.name" :desc="service.description">
                  <template #tags>
                    <van-tag type="success">¥{{ service.price }}</van-tag>
                    <van-tag v-if="service.duration" type="primary">{{ service.duration }}分钟</van-tag>
                  </template>
                </van-card>
              </div>
            </template>
            <van-empty v-else description="暂无服务" />
          </div>
        </van-tab>

        <van-tab title="商品" name="products">
          <div class="tab-content">
            <van-loading v-if="productsLoading" class="loading-center" />
            <template v-else-if="products.length > 0">
              <div v-for="product in products" :key="product.id" class="product-card" @click="goToProductDetail(product.id)">
                <van-card>
                  <template #thumb>
                    <van-image
                      v-if="product.image"
                      :src="product.image"
                      width="80"
                      height="80"
                      fit="cover"
                    />
                    <div v-else class="no-image">暂无图片</div>
                  </template>
                  <template #title>
                    <div class="product-name">{{ product.name }}</div>
                  </template>
                  <template #desc>
                    <div class="product-price">¥{{ product.price }}</div>
                    <div class="product-stock">库存: {{ product.stock }}</div>
                  </template>
                </van-card>
              </div>
            </template>
            <van-empty v-else description="暂无商品" />
          </div>
        </van-tab>

        <van-tab title="评价" name="reviews">
          <div class="tab-content">
            <van-loading v-if="reviewsLoading" class="loading-center" />
            <template v-else-if="reviews.length > 0">
              <div v-for="review in reviews" :key="review.id" class="review-item">
                <van-cell>
                  <template #title>
                    <div class="review-header">
                      <span class="user-name">{{ review.userName }}</span>
                      <van-rate
                        v-model="review.rating"
                        readonly
                        :size="12"
                        color="#ffd21e"
                        void-icon="star"
                        void-color="#eee"
                      />
                    </div>
                  </template>
                  <template #label>
                    <div class="review-content">{{ review.content }}</div>
                    <div class="review-time">{{ review.createTime }}</div>
                  </template>
                </van-cell>
              </div>
            </template>
            <van-empty v-else description="暂无评价" />
          </div>
        </van-tab>
      </van-tabs>
    </template>

    <van-empty v-else description="商家信息加载失败" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import {
  getMerchantInfo,
  getMerchantServices,
  getMerchantProducts,
  getMerchantReviews,
  addFavorite,
  removeFavorite
} from '@/api/user'
import type { MerchantInfo, Service, Product, MerchantReview } from '@/types'

const router = useRouter()
const route = useRoute()
const merchantId = ref(Number(route.params.id))

const loading = ref(false)
const servicesLoading = ref(false)
const productsLoading = ref(false)
const reviewsLoading = ref(false)

const merchantInfo = ref<MerchantInfo | null>(null)
const services = ref<Service[]>([])
const products = ref<Product[]>([])
const reviews = ref<MerchantReview[]>([])

const activeTab = ref('services')
const isFavorited = ref(false)

const fetchMerchantInfo = async () => {
  try {
    loading.value = true
    merchantInfo.value = await getMerchantInfo(merchantId.value)
    isFavorited.value = merchantInfo.value.isFavorited || false
  } catch (error: any) {
    showToast(error.message || '获取商家信息失败')
  } finally {
    loading.value = false
  }
}

const fetchServices = async () => {
  try {
    servicesLoading.value = true
    services.value = await getMerchantServices(merchantId.value)
  } catch (error: any) {
    showToast(error.message || '获取服务列表失败')
  } finally {
    servicesLoading.value = false
  }
}

const fetchProducts = async () => {
  try {
    productsLoading.value = true
    products.value = await getMerchantProducts(merchantId.value)
  } catch (error: any) {
    showToast(error.message || '获取商品列表失败')
  } finally {
    productsLoading.value = false
  }
}

const fetchReviews = async () => {
  try {
    reviewsLoading.value = true
    reviews.value = await getMerchantReviews(merchantId.value)
  } catch (error: any) {
    showToast(error.message || '获取评价列表失败')
  } finally {
    reviewsLoading.value = false
  }
}

const toggleFavorite = async () => {
  try {
    if (isFavorited.value) {
      await removeFavorite(merchantId.value)
      isFavorited.value = false
      showToast('已取消收藏')
    } else {
      await addFavorite(merchantId.value)
      isFavorited.value = true
      showToast('收藏成功')
    }
  } catch (error: any) {
    showToast(error.message || '操作失败')
  }
}

const goToServiceBook = (serviceId: number) => {
  router.push(`/appointment/confirm/${serviceId}`)
}

const goToProductDetail = (productId: number) => {
  router.push(`/product/${productId}`)
}

const onBack = () => {
  router.back()
}

onMounted(() => {
  fetchMerchantInfo()
  fetchServices()
})
</script>

<style scoped>
.merchant-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 60px;
}

.loading-center {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.merchant-header {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: white;
  margin-bottom: 12px;
}

.merchant-logo {
  flex-shrink: 0;
}

.no-logo {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  border-radius: 50%;
}

.merchant-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.merchant-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.merchant-rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-text {
  font-size: 14px;
  color: #ff9800;
}

.review-count {
  font-size: 12px;
  color: #999;
}

.merchant-contact,
.merchant-address {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.description-group {
  margin-bottom: 12px;
}

.merchant-tabs {
  background: white;
}

.tab-content {
  padding: 12px;
  min-height: 200px;
}

.service-card {
  margin-bottom: 12px;
}

.service-card :deep(.van-card) {
  background: white;
  border-radius: 8px;
}

.product-card {
  margin-bottom: 12px;
}

.product-card :deep(.van-card) {
  background: white;
  border-radius: 8px;
}

.no-image {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.product-price {
  font-size: 16px;
  color: #ff5500;
  font-weight: bold;
}

.product-stock {
  font-size: 12px;
  color: #999;
}

.review-item {
  margin-bottom: 8px;
}

.review-item :deep(.van-cell) {
  background: white;
  border-radius: 8px;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.review-content {
  font-size: 14px;
  color: #666;
  margin: 8px 0;
}

.review-time {
  font-size: 12px;
  color: #999;
}
</style>
