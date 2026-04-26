<template>
  <div class="favorites-container">
    <van-nav-bar
      title="我的收藏"
      left-arrow
      @click-left="goBack"
    />

    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="收藏商家">
        <van-pull-refresh v-model="merchantRefreshing" @refresh="fetchMerchants">
          <div class="favorite-list" v-if="merchants.length > 0">
            <van-card
              v-for="item in merchants"
              :key="item.id"
              class="favorite-card"
              @click="goToMerchant(item.merchantId)"
            >
              <template #thumb>
                <van-image
                  v-if="item.merchantLogo"
                  :src="item.merchantLogo"
                  width="80"
                  height="80"
                  fit="cover"
                />
                <div v-else class="no-image">
                  <van-icon name="shop-o" size="32" />
                </div>
              </template>
              <template #title>
                <div class="merchant-name">{{ item.merchantName }}</div>
              </template>
              <template #desc>
                <div class="merchant-info">
                  <van-icon name="location-o" />
                  <span class="address">{{ item.merchantAddress }}</span>
                </div>
                <div class="merchant-phone">
                  <van-icon name="phone-o" />
                  <span>{{ item.merchantPhone }}</span>
                </div>
              </template>
              <template #tags>
                <div class="card-footer">
                  <van-button
                    size="small"
                    type="danger"
                    @click.stop="removeMerchantFavorite(item.merchantId)"
                  >
                    取消收藏
                  </van-button>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无收藏商家" />
        </van-pull-refresh>
      </van-tab>

      <van-tab title="收藏服务">
        <van-pull-refresh v-model="serviceRefreshing" @refresh="fetchServices">
          <div class="favorite-list" v-if="services.length > 0">
            <van-card
              v-for="item in services"
              :key="item.id"
              class="favorite-card"
              @click="goToService(item.serviceId)"
            >
              <template #thumb>
                <van-image
                  v-if="item.serviceImage"
                  :src="item.serviceImage"
                  width="80"
                  height="80"
                  fit="cover"
                />
                <div v-else class="no-image">
                  <van-icon name="service-o" size="32" />
                </div>
              </template>
              <template #title>
                <div class="service-name">{{ item.serviceName }}</div>
              </template>
              <template #desc>
                <div class="service-info">
                  <span class="merchant-name">{{ item.merchantName }}</span>
                </div>
                <div class="service-price">
                  <span class="price">¥{{ item.servicePrice?.toFixed(2) }}</span>
                  <span class="duration">{{ item.serviceDuration }}分钟</span>
                </div>
              </template>
              <template #tags>
                <div class="card-footer">
                  <van-button
                    size="small"
                    type="danger"
                    @click.stop="removeServiceFavorite(item.serviceId)"
                  >
                    取消收藏
                  </van-button>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无收藏服务" />
        </van-pull-refresh>
      </van-tab>
    </van-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import {
  getFavorites,
  removeFavorite,
  getServiceFavorites,
  removeServiceFavorite
} from '@/api/user'
import type { FavoriteMerchant, FavoriteService } from '@/types'

const router = useRouter()
const activeTab = ref(0)
const merchantRefreshing = ref(false)
const serviceRefreshing = ref(false)

const merchants = ref<FavoriteMerchant[]>([])
const services = ref<FavoriteService[]>([])

const fetchMerchants = async () => {
  try {
    const data = await getFavorites()
    merchants.value = data || []
  } catch (error: any) {
    showToast(error.message || '获取收藏商家失败')
  } finally {
    merchantRefreshing.value = false
  }
}

const fetchServices = async () => {
  try {
    const data = await getServiceFavorites()
    services.value = data || []
  } catch (error: any) {
    showToast(error.message || '获取收藏服务失败')
  } finally {
    serviceRefreshing.value = false
  }
}

const removeMerchantFavorite = async (merchantId: number) => {
  try {
    await removeFavorite(merchantId)
    showToast('已取消收藏')
    await fetchMerchants()
  } catch (error: any) {
    showToast(error.message || '取消收藏失败')
  }
}

const removeServiceFavorite = async (serviceId: number) => {
  try {
    await removeServiceFavorite(serviceId)
    showToast('已取消收藏')
    await fetchServices()
  } catch (error: any) {
    showToast(error.message || '取消收藏失败')
  }
}

const goToMerchant = (merchantId: number) => {
  router.push(`/merchant/detail/${merchantId}`)
}

const goToService = (serviceId: number) => {
  router.push(`/service/detail/${serviceId}`)
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchMerchants()
  fetchServices()
})
</script>

<style scoped>
.favorites-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.favorite-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.favorite-card {
  background: white;
  border-radius: 8px;
}

.merchant-name,
.service-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.merchant-info,
.service-info {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
  font-size: 14px;
  margin-bottom: 4px;
}

.merchant-info .van-icon,
.service-info .van-icon {
  color: #999;
}

.address {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180px;
}

.merchant-phone {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
  font-size: 14px;
}

.merchant-phone .van-icon {
  color: #999;
}

.service-price {
  display: flex;
  align-items: center;
  gap: 12px;
}

.price {
  color: #ee0a24;
  font-weight: bold;
  font-size: 16px;
}

.duration {
  color: #999;
  font-size: 12px;
}

.card-footer {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}

.no-image {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}
</style>
