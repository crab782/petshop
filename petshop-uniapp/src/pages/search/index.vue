<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索服务、商品、商家"
      shape="round"
      @search="handleSearch"
    />

    <van-tabs v-model:active="searchType">
      <van-tab title="服务" name="service" />
      <van-tab title="商品" name="product" />
      <van-tab title="商家" name="merchant" />
    </van-tabs>

    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else class="result-list">
      <template v-if="searchType === 'service'">
        <view
          v-for="item in serviceResults"
          :key="item.id"
          class="result-item"
          @click="goToService(item.id)"
        >
          <view class="item-image">
            <text class="emoji">🐾</text>
          </view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-merchant">{{ item.merchantName }}</text>
            <text class="item-price">¥{{ item.price }}</text>
          </view>
        </view>
      </template>

      <template v-else-if="searchType === 'product'">
        <view
          v-for="item in productResults"
          :key="item.id"
          class="result-item"
          @click="goToProduct(item.id)"
        >
          <image class="item-image" :src="item.image || defaultImage" mode="aspectFill" />
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-price">¥{{ item.price }}</text>
          </view>
        </view>
      </template>

      <template v-else>
        <view
          v-for="item in merchantResults"
          :key="item.id"
          class="result-item"
          @click="goToMerchant(item.id)"
        >
          <view class="item-avatar">
            <text>{{ item.name?.charAt(0) }}</text>
          </view>
          <view class="item-info">
            <text class="item-name">{{ item.name }}</text>
            <text class="item-address">{{ item.address }}</text>
          </view>
        </view>
      </template>

      <van-empty v-if="currentResults.length === 0" description="暂无搜索结果" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { searchServices, searchProducts, getMerchantList } from '@/api/user'
import type { Service, Product, MerchantInfo } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const searchKeyword = ref('')
const searchType = ref('service')
const loading = ref(false)

const serviceResults = ref<Service[]>([])
const productResults = ref<Product[]>([])
const merchantResults = ref<MerchantInfo[]>([])

const currentResults = computed(() => {
  if (searchType.value === 'service') return serviceResults.value
  if (searchType.value === 'product') return productResults.value
  return merchantResults.value
})

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) return

  loading.value = true
  try {
    if (searchType.value === 'service') {
      serviceResults.value = await searchServices(searchKeyword.value) || []
    } else if (searchType.value === 'product') {
      productResults.value = await searchProducts(searchKeyword.value) || []
    } else {
      const res = await getMerchantList({ name: searchKeyword.value })
      merchantResults.value = res?.data || []
    }
  } catch (error) {
    console.error('搜索失败:', error)
    uni.showToast({ title: '搜索失败', icon: 'none' })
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

const goToMerchant = (id: number) => {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const keyword = (currentPage as any).options?.keyword

  if (keyword) {
    searchKeyword.value = decodeURIComponent(keyword)
    handleSearch()
  }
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

.result-list {
  padding: 10px;
}

.result-item {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
}

.item-image {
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

.item-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
  font-weight: bold;
  margin-right: 12px;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-name {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.item-merchant {
  font-size: 12px;
  color: #1989fa;
}

.item-address {
  font-size: 12px;
  color: #969799;
}

.item-price {
  font-size: 16px;
  color: #ee0a24;
  font-weight: 500;
}
</style>
