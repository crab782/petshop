<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索商品"
      shape="round"
      @search="handleSearch"
    />

    <van-tabs v-model:active="activeType" @change="handleTabChange">
      <van-tab title="全部" name="all" />
      <van-tab title="宠物用品" name="pet_supplies" />
      <van-tab title="活体宠物" name="live_pet" />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view class="product-list">
          <view
            v-for="product in productList"
            :key="product.id"
            class="product-item"
            @click="goToDetail(product.id)"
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
      </van-list>
    </van-pull-refresh>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getProducts, searchProducts } from '@/api/user'
import type { Product } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const searchKeyword = ref('')
const activeType = ref('all')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const currentPage = ref(1)

const productList = ref<Product[]>([])

const loadProducts = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 1
    productList.value = []
    finished.value = false
  }

  try {
    let res: Product[] = []
    if (searchKeyword.value) {
      res = await searchProducts(searchKeyword.value) || []
    } else {
      const params: any = { page: currentPage.value, pageSize: 10 }
      if (activeType.value !== 'all') {
        params.type = activeType.value
      }
      res = await getProducts(params) || []
    }

    if (isRefresh) {
      productList.value = res
    } else {
      productList.value = [...productList.value, ...res]
    }

    finished.value = res.length < 10
  } catch (error) {
    console.error('加载商品列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  currentPage.value++
  loadProducts()
}

const onRefresh = () => {
  loadProducts(true)
}

const handleSearch = () => {
  loadProducts(true)
}

const handleTabChange = () => {
  loadProducts(true)
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/product/detail?id=${id}` })
}

onMounted(() => {
  loadProducts(true)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.product-list {
  display: flex;
  flex-wrap: wrap;
  padding: 5px;
}

.product-item {
  width: calc(50% - 10px);
  margin: 5px;
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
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
