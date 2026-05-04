<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索服务、商品、商家"
      shape="round"
      @search="handleSearch"
    />

    <van-swiper class="banner" :autoplay="3000" indicator-color="white">
      <van-swiper-item v-for="(banner, index) in banners" :key="index">
        <image class="banner-image" :src="banner.image" mode="aspectFill" />
      </van-swiper-item>
    </van-swiper>

    <view class="quick-nav">
      <van-grid :column-num="4" :border="false">
        <van-grid-item
          v-for="(item, index) in quickNavItems"
          :key="index"
          :icon="item.icon"
          :text="item.text"
          @click="handleNavClick(item)"
        />
      </van-grid>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">推荐服务</text>
        <text class="section-more" @click="goToServiceList">查看更多</text>
      </view>
      <view v-if="loading" class="loading-wrapper">
        <van-loading />
      </view>
      <view v-else class="service-list">
        <view
          v-for="service in recommendedServices"
          :key="service.id"
          class="service-item"
          @click="goToServiceDetail(service.id)"
        >
          <view class="service-image">
            <text class="emoji">🐾</text>
          </view>
          <view class="service-info">
            <text class="service-name">{{ service.name }}</text>
            <view class="service-meta">
              <text class="service-price">¥{{ service.price }}</text>
              <text class="service-rating">
                <van-icon name="star" color="#ff976a" />
                {{ service.rating || 4.5 }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">推荐商家</text>
        <text class="section-more" @click="goToMerchantList">查看更多</text>
      </view>
      <view v-if="merchantsLoading" class="loading-wrapper">
        <van-loading />
      </view>
      <view v-else class="merchant-list">
        <view
          v-for="merchant in merchants"
          :key="merchant.id"
          class="merchant-item"
          @click="goToMerchantDetail(merchant.id)"
        >
          <view class="merchant-avatar">
            <text class="avatar-text">{{ merchant.name?.charAt(0) }}</text>
          </view>
          <view class="merchant-info">
            <text class="merchant-name">{{ merchant.name }}</text>
            <text class="merchant-address">{{ merchant.address }}</text>
            <view class="merchant-rating">
              <van-icon name="star" color="#ff976a" />
              <text>{{ merchant.rating || 5.0 }}</text>
            </view>
          </view>
          <view class="merchant-badge">
            {{ merchant.serviceCount || 0 }}项服务
          </view>
        </view>
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">精选商品</text>
        <text class="section-more" @click="goToProductList">查看更多</text>
      </view>
      <view v-if="productsLoading" class="loading-wrapper">
        <van-loading />
      </view>
      <view v-else class="product-list">
        <view
          v-for="product in products"
          :key="product.id"
          class="product-item"
          @click="goToProductDetail(product.id)"
        >
          <image class="product-image" :src="product.image || defaultImage" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <view class="product-meta">
              <text class="product-price">¥{{ product.price }}</text>
              <text class="product-sales">已售{{ product.sales || 0 }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getRecommendedServices, getMerchantList, getProducts } from '@/api/user'
import type { Service, MerchantInfo, Product } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const searchKeyword = ref('')
const loading = ref(false)
const merchantsLoading = ref(false)
const productsLoading = ref(false)

const banners = ref([
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' }
])

const quickNavItems = ref([
  { text: '宠物美容', icon: 'flower-o', path: '/pages/service/list?type=grooming' },
  { text: '医疗服务', icon: 'todo-list-o', path: '/pages/service/list?type=medical' },
  { text: '宠物寄养', icon: 'home-o', path: '/pages/service/list?type=boarding' },
  { text: '宠物训练', icon: 'edit', path: '/pages/service/list?type=training' },
  { text: '宠物用品', icon: 'shopping-cart-o', path: '/pages/product/list' },
  { text: '活体宠物', icon: 'like-o', path: '/pages/product/list?type=live_pet' },
  { text: '附近商家', icon: 'location-o', path: '/pages/merchant/list' },
  { text: '我的预约', icon: 'clock-o', path: '/pages/appointment/list' }
])

const recommendedServices = ref<Service[]>([])
const merchants = ref<MerchantInfo[]>([])
const products = ref<Product[]>([])

const loadHomeData = async () => {
  loading.value = true
  merchantsLoading.value = true
  productsLoading.value = true

  try {
    const servicesData = await getRecommendedServices(4)
    recommendedServices.value = servicesData || []
  } catch (error) {
    console.error('加载推荐服务失败:', error)
  } finally {
    loading.value = false
  }

  try {
    const merchantResult = await getMerchantList({ page: 1, pageSize: 4 })
    merchants.value = merchantResult?.data || []
  } catch (error) {
    console.error('加载商家列表失败:', error)
  } finally {
    merchantsLoading.value = false
  }

  try {
    const productResult = await getProducts({ page: 1, pageSize: 4 })
    products.value = productResult || []
  } catch (error) {
    console.error('加载商品列表失败:', error)
  } finally {
    productsLoading.value = false
  }
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    uni.navigateTo({
      url: `/pages/search/index?keyword=${encodeURIComponent(searchKeyword.value)}`
    })
  }
}

const handleNavClick = (item: any) => {
  uni.navigateTo({ url: item.path })
}

const goToServiceList = () => {
  uni.switchTab({ url: '/pages/service/list' })
}

const goToServiceDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/service/detail?id=${id}` })
}

const goToMerchantList = () => {
  uni.navigateTo({ url: '/pages/merchant/list' })
}

const goToMerchantDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}

const goToProductList = () => {
  uni.navigateTo({ url: '/pages/product/list' })
}

const goToProductDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` })
}

onMounted(() => {
  loadHomeData()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 60px;
}

.banner {
  height: 180px;
  margin: 10px;
  border-radius: 8px;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
}

.quick-nav {
  background-color: #fff;
  margin: 10px;
  border-radius: 8px;
  padding: 10px 0;
}

.section {
  background-color: #fff;
  margin: 10px;
  border-radius: 8px;
  padding: 15px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.section-more {
  font-size: 12px;
  color: #969799;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.service-list {
  display: flex;
  flex-wrap: wrap;
  margin: -5px;
}

.service-item {
  width: calc(50% - 10px);
  margin: 5px;
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.service-image {
  height: 100px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;

  .emoji {
    font-size: 40px;
  }
}

.service-info {
  padding: 10px;
}

.service-name {
  font-size: 14px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.service-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.service-price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}

.service-rating {
  font-size: 12px;
  color: #969799;
  display: flex;
  align-items: center;
  gap: 2px;
}

.merchant-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.merchant-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background-color: #f7f8fa;
  border-radius: 8px;
}

.merchant-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.avatar-text {
  color: #fff;
  font-size: 20px;
  font-weight: bold;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.merchant-address {
  font-size: 12px;
  color: #969799;
  margin-top: 4px;
  display: block;
}

.merchant-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 12px;
  color: #ff976a;
}

.merchant-badge {
  font-size: 10px;
  color: #1989fa;
  background-color: #e8f4ff;
  padding: 4px 8px;
  border-radius: 10px;
}

.product-list {
  display: flex;
  flex-wrap: wrap;
  margin: -5px;
}

.product-item {
  width: calc(50% - 10px);
  margin: 5px;
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.product-image {
  width: 100%;
  height: 120px;
}

.product-info {
  padding: 10px;
}

.product-name {
  font-size: 14px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 36px;
  line-height: 18px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.product-price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}

.product-sales {
  font-size: 12px;
  color: #969799;
}
</style>
