<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索商家"
      shape="round"
      @search="handleSearch"
    />

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view class="merchant-list">
          <view
            v-for="merchant in merchantList"
            :key="merchant.id"
            class="merchant-item"
            @click="goToDetail(merchant.id)"
          >
            <view class="merchant-avatar">
              <text class="avatar-text">{{ merchant.name?.charAt(0) }}</text>
            </view>
            <view class="merchant-info">
              <text class="merchant-name">{{ merchant.name }}</text>
              <text class="merchant-address">{{ merchant.address }}</text>
              <view class="merchant-meta">
                <view class="merchant-rating">
                  <van-icon name="star" color="#ff976a" />
                  <text>{{ merchant.rating || 5.0 }}</text>
                </view>
                <text class="service-count">{{ merchant.serviceCount || 0 }}项服务</text>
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
import { getMerchantList } from '@/api/user'
import type { MerchantInfo } from '@/types'

const searchKeyword = ref('')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const currentPage = ref(1)

const merchantList = ref<MerchantInfo[]>([])

const loadMerchants = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 1
    merchantList.value = []
    finished.value = false
  }

  try {
    const params: any = { page: currentPage.value, pageSize: 10 }
    if (searchKeyword.value) {
      params.name = searchKeyword.value
    }

    const res = await getMerchantList(params)
    if (res?.data) {
      if (isRefresh) {
        merchantList.value = res.data
      } else {
        merchantList.value = [...merchantList.value, ...res.data]
      }
      finished.value = res.data.length < 10
    }
  } catch (error) {
    console.error('加载商家列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  currentPage.value++
  loadMerchants()
}

const onRefresh = () => {
  loadMerchants(true)
}

const handleSearch = () => {
  loadMerchants(true)
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}

onMounted(() => {
  loadMerchants(true)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.merchant-list {
  padding: 10px;
}

.merchant-item {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.merchant-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.avatar-text {
  color: #fff;
  font-size: 24px;
  font-weight: bold;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  display: block;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.merchant-address {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 6px;
}

.merchant-meta {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 8px;
}

.merchant-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #ff976a;
}

.service-count {
  font-size: 12px;
  color: #969799;
}
</style>
