<template>
  <view class="page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索服务"
      shape="round"
      @search="handleSearch"
    />

    <van-tabs v-model:active="activeType" @change="handleTabChange">
      <van-tab title="全部" name="all" />
      <van-tab title="美容洗护" name="grooming" />
      <van-tab title="医疗服务" name="medical" />
      <van-tab title="寄养服务" name="boarding" />
      <van-tab title="训练服务" name="training" />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view class="service-list">
          <view
            v-for="service in serviceList"
            :key="service.id"
            class="service-item"
            @click="goToDetail(service.id)"
          >
            <view class="service-image">
              <text class="emoji">🐾</text>
              <van-tag v-if="service.serviceType" :type="getServiceTagType(service.serviceType)">
                {{ getServiceTypeLabel(service.serviceType) }}
              </van-tag>
            </view>
            <view class="service-info">
              <text class="service-name">{{ service.name }}</text>
              <text class="merchant-name">{{ service.merchantName }}</text>
              <view class="service-meta">
                <text class="service-price">¥{{ service.price }}</text>
                <text class="service-duration">{{ service.duration || 60 }}分钟</text>
              </view>
              <view class="service-rating">
                <van-icon name="star" color="#ff976a" />
                <text>{{ service.rating || 4.5 }}</text>
                <text class="review-count">({{ service.reviewCount || 0 }})</text>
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
import { getServices, getServicesByKeyword } from '@/api/user'
import type { Service } from '@/types'

const searchKeyword = ref('')
const activeType = ref('all')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const currentPage = ref(1)
const pageSize = 10

const serviceList = ref<Service[]>([])

const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const getServiceTypeLabel = (type?: string) => {
  return serviceTypeLabels[type || 'other'] || '其他服务'
}

const getServiceTagType = (type?: string): 'primary' | 'success' | 'warning' | 'default' => {
  const types: Record<string, 'primary' | 'success' | 'warning' | 'default'> = {
    grooming: 'success',
    medical: 'primary',
    boarding: 'warning',
    training: 'default'
  }
  return types[type || 'other'] || 'default'
}

const loadServices = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 1
    serviceList.value = []
    finished.value = false
  }

  try {
    let res: Service[] = []
    if (searchKeyword.value) {
      res = await getServicesByKeyword(searchKeyword.value) || []
    } else {
      const params = activeType.value !== 'all' ? { serviceType: activeType.value } : {}
      res = await getServices(params) || []
    }

    if (isRefresh) {
      serviceList.value = res
    } else {
      serviceList.value = [...serviceList.value, ...res]
    }

    finished.value = res.length < pageSize
  } catch (error) {
    console.error('加载服务列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  currentPage.value++
  loadServices()
}

const onRefresh = () => {
  loadServices(true)
}

const handleSearch = () => {
  loadServices(true)
}

const handleTabChange = () => {
  loadServices(true)
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/service/detail?id=${id}` })
}

onMounted(() => {
  loadServices(true)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 60px;
}

.service-list {
  padding: 10px;
}

.service-item {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 10px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.service-image {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  .emoji {
    font-size: 40px;
  }
}

.service-info {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.service-name {
  font-size: 15px;
  color: #333;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.merchant-name {
  font-size: 12px;
  color: #1989fa;
  margin-top: 4px;
}

.service-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.service-price {
  font-size: 18px;
  color: #ee0a24;
  font-weight: 500;
}

.service-duration {
  font-size: 12px;
  color: #969799;
}

.service-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #ff976a;
}

.review-count {
  color: #969799;
}
</style>
