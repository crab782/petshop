<template>
  <view class="page">
    <view class="header">
      <van-search 
        v-model="searchKeyword" 
        placeholder="搜索商品" 
        shape="round"
        @search="handleSearch"
      />
    </view>
    
    <van-swiper class="banner" :autoplay="3000" indicator-color="white">
      <van-swiper-item v-for="(banner, index) in banners" :key="index">
        <image class="banner-image" :src="banner.image" mode="aspectFill" />
      </van-swiper-item>
    </van-swiper>
    
    <view class="category-nav">
      <view 
        v-for="(item, index) in categories" 
        :key="index"
        class="category-item"
        @click="handleCategoryClick(item)"
      >
        <image class="category-icon" :src="item.icon" mode="aspectFit" />
        <text class="category-name">{{ item.name }}</text>
      </view>
    </view>
    
    <view class="section">
      <view class="section-header">
        <text class="section-title">热门推荐</text>
        <text class="section-more" @click="handleMoreClick">查看更多</text>
      </view>
      <view class="product-list">
        <view 
          v-for="product in hotProducts" 
          :key="product.id"
          class="product-item"
          @click="handleProductClick(product)"
        >
          <image class="product-image" :src="product.image" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <view class="product-price">
              <text class="price">¥{{ product.price }}</text>
              <text v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</text>
            </view>
            <text class="product-sales">已售{{ product.sales }}件</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Product, Category } from '@/types'

const searchKeyword = ref('')
const banners = ref([
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
  { image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' }
])

const categories = ref<Category[]>([
  { id: 1, name: '宠物食品', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
  { id: 2, name: '宠物用品', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
  { id: 3, name: '宠物医疗', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' },
  { id: 4, name: '宠物美容', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg' },
  { id: 5, name: '宠物寄养', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
  { id: 6, name: '宠物训练', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
  { id: 7, name: '宠物领养', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' },
  { id: 8, name: '更多', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg' }
])

const hotProducts = ref<Product[]>([])

onMounted(() => {
  loadHotProducts()
})

function loadHotProducts() {
  hotProducts.value = [
    { id: 1, name: '皇家猫粮 成猫通用型', price: 128, originalPrice: 168, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg', stock: 100, sales: 1234, categoryId: 1, merchantId: 1 },
    { id: 2, name: '宠物自动喂食器', price: 299, originalPrice: 399, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg', stock: 50, sales: 567, categoryId: 2, merchantId: 1 },
    { id: 3, name: '猫咪逗猫棒套装', price: 19.9, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg', stock: 200, sales: 890, categoryId: 2, merchantId: 1 },
    { id: 4, name: '宠物沐浴露', price: 45, originalPrice: 59, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg', stock: 80, sales: 456, categoryId: 4, merchantId: 1 }
  ]
}

function handleSearch() {
  if (searchKeyword.value.trim()) {
    uni.navigateTo({
      url: `/pages/search/index?keyword=${encodeURIComponent(searchKeyword.value)}`
    })
  }
}

function handleCategoryClick(item: Category) {
  uni.switchTab({
    url: '/pages/category/index'
  })
}

function handleProductClick(product: Product) {
  uni.navigateTo({
    url: `/pages/product/detail?id=${product.id}`
  })
}

function handleMoreClick() {
  uni.switchTab({
    url: '/pages/category/index'
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 50px;
}

.header {
  background-color: #fff;
  padding: 10px 0;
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

.category-nav {
  display: flex;
  flex-wrap: wrap;
  background-color: #fff;
  padding: 15px 10px;
  margin: 10px;
  border-radius: 8px;
}

.category-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 15px;
}

.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-bottom: 8px;
}

.category-name {
  font-size: 12px;
  color: #333;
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
  height: 150px;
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
  height: 40px;
  line-height: 20px;
}

.product-price {
  margin-top: 8px;
  display: flex;
  align-items: baseline;
}

.price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}

.original-price {
  font-size: 12px;
  color: #969799;
  text-decoration: line-through;
  margin-left: 5px;
}

.product-sales {
  font-size: 12px;
  color: #969799;
  margin-top: 5px;
}
</style>
