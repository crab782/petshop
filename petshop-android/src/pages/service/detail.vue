<template>
  <div class="service-detail-page">
    <van-nav-bar
      :title="serviceInfo?.name || '服务详情'"
      left-arrow
      @click-left="onBack"
    />

    <van-loading v-if="loading" class="loading-center" />

    <template v-else-if="serviceInfo">
      <div class="service-content">
        <van-image
          v-if="serviceInfo.image"
          :src="serviceInfo.image"
          width="100%"
          height="200"
          fit="cover"
        />
        <div v-else class="no-image-header">
          <van-icon name="photo-o" size="48" color="#999" />
        </div>

        <van-card class="service-info-card">
          <template #title>
            <div class="service-title">{{ serviceInfo.name }}</div>
          </template>
          <template #desc>
            <div class="service-price">¥{{ serviceInfo.price }}</div>
            <div class="service-meta">
              <van-tag v-if="serviceInfo.duration" type="primary">
                <van-icon name="clock-o" size="12" />
                {{ serviceInfo.duration }}分钟
              </van-tag>
              <van-tag v-if="serviceInfo.category" type="success">
                {{ serviceInfo.category }}
              </van-tag>
            </div>
          </template>
        </van-card>

        <van-cell-group class="description-group">
          <van-cell title="服务描述">
            <template #value>
              <span class="description-text">
                {{ serviceInfo.description || '暂无描述' }}
              </span>
            </template>
          </van-cell>
        </van-cell-group>

        <van-cell-group v-if="merchantInfo" class="merchant-group">
          <van-cell title="商家信息" />
          <van-cell>
            <template #title>
              <div class="merchant-info">
                <div class="merchant-name">{{ merchantInfo.name }}</div>
                <div class="merchant-rating">
                  <van-rate
                    v-model="merchantInfo.rating"
                    readonly
                    :size="12"
                    color="#ffd21e"
                    void-icon="star"
                    void-color="#eee"
                  />
                  <span class="rating-text">{{ merchantInfo.rating?.toFixed(1) || '0.0' }}</span>
                </div>
                <div class="merchant-contact">
                  <van-icon name="phone-o" size="12" />
                  {{ merchantInfo.phone || '暂无电话' }}
                </div>
                <div class="merchant-address">
                  <van-icon name="location-o" size="12" />
                  {{ merchantInfo.address || '暂无地址' }}
                </div>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
      </div>

      <div class="bottom-action">
        <van-button
          type="primary"
          block
          round
          @click="goToBook"
        >
          立即预约
        </van-button>
      </div>
    </template>

    <van-empty v-else description="服务信息加载失败" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { getServiceById, getMerchantInfo } from '@/api/user'
import type { Service, MerchantInfo } from '@/types'

const router = useRouter()
const route = useRoute()
const serviceId = ref(Number(route.params.id))

const loading = ref(false)
const serviceInfo = ref<Service | null>(null)
const merchantInfo = ref<MerchantInfo | null>(null)

const fetchServiceInfo = async () => {
  try {
    loading.value = true
    serviceInfo.value = await getServiceById(serviceId.value)

    if (serviceInfo.value?.merchantId) {
      merchantInfo.value = await getMerchantInfo(serviceInfo.value.merchantId)
    }
  } catch (error: any) {
    showToast(error.message || '获取服务信息失败')
  } finally {
    loading.value = false
  }
}

const goToBook = () => {
  router.push(`/appointment/confirm/${serviceId.value}`)
}

const onBack = () => {
  router.back()
}

onMounted(() => {
  fetchServiceInfo()
})
</script>

<style scoped>
.service-detail-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 70px;
}

.loading-center {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.service-content {
  padding-bottom: 20px;
}

.no-image-header {
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.service-info-card {
  margin: 12px;
  border-radius: 8px;
}

.service-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.service-price {
  font-size: 24px;
  color: #ff5500;
  font-weight: bold;
  margin-bottom: 8px;
}

.service-meta {
  display: flex;
  gap: 8px;
}

.description-group {
  margin: 12px;
  border-radius: 8px;
}

.description-text {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.merchant-group {
  margin: 12px;
  border-radius: 8px;
}

.merchant-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.merchant-name {
  font-size: 16px;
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

.merchant-contact,
.merchant-address {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.bottom-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: white;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}
</style>
