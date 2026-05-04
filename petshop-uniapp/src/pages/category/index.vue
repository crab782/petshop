<template>
  <view class="page">
    <view class="category-container">
      <view class="category-sidebar">
        <view 
          v-for="(item, index) in categories" 
          :key="item.id"
          class="category-item"
          :class="{ active: activeIndex === index }"
          @click="handleCategoryClick(index)"
        >
          {{ item.name }}
        </view>
      </view>
      <view class="category-content">
        <view class="sub-category" v-if="currentCategory?.children?.length">
          <view 
            v-for="sub in currentCategory.children" 
            :key="sub.id"
            class="sub-item"
            @click="handleSubCategoryClick(sub)"
          >
            <image class="sub-icon" :src="sub.icon" mode="aspectFit" />
            <text class="sub-name">{{ sub.name }}</text>
          </view>
        </view>
        <view class="product-grid">
          <view 
            v-for="product in products" 
            :key="product.id"
            class="product-item"
            @click="handleProductClick(product)"
          >
            <image class="product-image" :src="product.image" mode="aspectFill" />
            <view class="product-info">
              <text class="product-name">{{ product.name }}</text>
              <view class="product-price">
                <text class="price">¥{{ product.price }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Product, Category } from '@/types'

const activeIndex = ref(0)
const categories = ref<Category[]>([])
const products = ref<Product[]>([])

const currentCategory = computed(() => categories.value[activeIndex.value])

onMounted(() => {
  loadCategories()
  loadProducts()
})

function loadCategories() {
  categories.value = [
    { 
      id: 1, 
      name: '宠物食品',
      children: [
        { id: 11, name: '猫粮', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
        { id: 12, name: '狗粮', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
        { id: 13, name: '零食', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' },
        { id: 14, name: '营养品', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg' }
      ]
    },
    { 
      id: 2, 
      name: '宠物用品',
      children: [
        { id: 21, name: '猫砂', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
        { id: 22, name: '玩具', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
        { id: 23, name: '窝垫', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' },
        { id: 24, name: '清洁用品', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg' }
      ]
    },
    { 
      id: 3, 
      name: '宠物医疗',
      children: [
        { id: 31, name: '体检', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
        { id: 32, name: '疫苗', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
        { id: 33, name: '驱虫', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' }
      ]
    },
    { 
      id: 4, 
      name: '宠物美容',
      children: [
        { id: 41, name: '洗澡', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg' },
        { id: 42, name: '造型', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg' },
        { id: 43, name: 'SPA', icon: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg' }
      ]
    }
  ]
}

function loadProducts() {
  products.value = [
    { id: 1, name: '皇家猫粮 成猫通用型', price: 128, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg', stock: 100, sales: 1234, categoryId: 1, merchantId: 1 },
    { id: 2, name: '宠物自动喂食器', price: 299, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg', stock: 50, sales: 567, categoryId: 2, merchantId: 1 },
    { id: 3, name: '猫咪逗猫棒套装', price: 19.9, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-3.jpeg', stock: 200, sales: 890, categoryId: 2, merchantId: 1 },
    { id: 4, name: '宠物沐浴露', price: 45, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-4.jpeg', stock: 80, sales: 456, categoryId: 4, merchantId: 1 },
    { id: 5, name: '猫砂盆封闭式', price: 89, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg', stock: 60, sales: 321, categoryId: 2, merchantId: 1 },
    { id: 6, name: '宠物饮水机', price: 159, image: 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-2.jpeg', stock: 40, sales: 234, categoryId: 2, merchantId: 1 }
  ]
}

function handleCategoryClick(index: number) {
  activeIndex.value = index
  loadProducts()
}

function handleSubCategoryClick(sub: Category) {
  uni.navigateTo({
    url: `/pages/product/list?categoryId=${sub.id}`
  })
}

function handleProductClick(product: Product) {
  uni.navigateTo({
    url: `/pages/product/detail?id=${product.id}`
  })
}
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  background-color: #f7f8fa;
}

.category-container {
  display: flex;
  height: 100%;
}

.category-sidebar {
  width: 90px;
  background-color: #f7f8fa;
  overflow-y: auto;
}

.category-item {
  padding: 15px 10px;
  text-align: center;
  font-size: 14px;
  color: #333;
  background-color: #f7f8fa;
  
  &.active {
    background-color: #fff;
    color: #1989fa;
    font-weight: 500;
    position: relative;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 3px;
      height: 20px;
      background-color: #1989fa;
      border-radius: 0 2px 2px 0;
    }
  }
}

.category-content {
  flex: 1;
  background-color: #fff;
  overflow-y: auto;
  padding-bottom: 50px;
}

.sub-category {
  display: flex;
  flex-wrap: wrap;
  padding: 15px;
  border-bottom: 1px solid #ebedf0;
}

.sub-item {
  width: 33.33%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 15px;
}

.sub-icon {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.sub-name {
  font-size: 12px;
  color: #333;
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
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
  padding: 8px;
}

.product-name {
  font-size: 13px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 36px;
  line-height: 18px;
}

.product-price {
  margin-top: 5px;
}

.price {
  font-size: 14px;
  color: #ee0a24;
  font-weight: 500;
}
</style>
