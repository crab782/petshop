<template>
  <PageContainer title="商家列表">
    <van-search
      v-model="searchQuery"
      placeholder="搜索商家名称"
      @search="onSearch"
    />

    <van-list
      v-model:loading="loading"
      :finished="finished"
      finished-text="没有更多了"
      @load="loadMore"
    >
      <div class="merchant-list">
        <van-card
          v-for="merchant in merchants"
          :key="merchant.id"
          class="merchant-card"
          @click="goToDetail(merchant.id)"
        >
          <template #thumb>
            <van-image
              v-if="merchant.logo"
              :src="merchant.logo"
              width="80"
              height="80"
              fit="cover"
              round
            />
            <div v-else class="no-logo">
              <van-icon name="shop-o" size="32" />
            </div>
          </template>
          <template #title>
            <div class="merchant-name">{{ merchant.name }}</div>
          </template>
          <template #desc>
            <div class="merchant-info">
              <span class="merchant-address">
                <van-icon name="location-o" size="12" />
                {{ merchant.address || '暂无地址' }}
              </span>
              <div class="merchant-rating">
                <van-rate
                  v-model="merchant.rating"
                  readonly
                  :size="12"
                  color="#ffd21e"
                  void-icon="star"
                  void-color="#eee"
                />
                <span class="rating-text">{{ merchant.rating?.toFixed(1) || '0.0' }}</span>
              </div>
              <div class="service-count">
                <span>服务 {{ merchant.serviceCount }} 个</span>
              </div>
            </div>
          </template>
        </van-card>
      </div>
    </van-list>

    <van-loading v-if="loading && merchants.length === 0" class="loading-center" />
    <van-empty v-if="!loading && merchants.length === 0" description="暂无商家" />
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getMerchantList } from '@/api/user'
import type { MerchantListItem } from '@/types'

const router = useRouter()
const searchQuery = ref('')
const merchants = ref<MerchantListItem[]>([])
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const pageSize = ref(10)

const fetchMerchants = async (reset = false) => {
  if (loading.value) return

  try {
    loading.value = true
    if (reset) {
      page.value = 1
      merchants.value = []
    }

    const result = await getMerchantList({
      name: searchQuery.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    })

    const newMerchants = result.data || []
    if (reset) {
      merchants.value = newMerchants
    } else {
      merchants.value.push(...newMerchants)
    }

    finished.value = newMerchants.length < pageSize.value
    page.value++
  } catch (error: any) {
    showToast(error.message || '获取商家列表失败')
    finished.value = true
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  if (!finished.value) {
    fetchMerchants()
  }
}

const onSearch = () => {
  fetchMerchants(true)
}

const goToDetail = (id: number) => {
  router.push(`/merchant/detail/${id}`)
}

const onRefresh = () => {
  finished.value = false
  fetchMerchants(true)
}

onMounted(() => {
  fetchMerchants(true)
})
</script>

<style scoped>
.merchant-list {
  padding: 12px;
}

.merchant-card {
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.merchant-card :deep(.van-card__content) {
  min-height: 80px;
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

.merchant-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.merchant-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.merchant-address {
  font-size: 12px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.merchant-rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-text {
  font-size: 12px;
  color: #ff9800;
}

.service-count {
  font-size: 12px;
  color: #999;
}

.loading-center {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}
</style>
