<template>
  <PageContainer title="服务列表">
    <van-search
      v-model="searchQuery"
      placeholder="搜索服务名称"
      @search="onSearch"
    />

    <div class="filter-chips">
      <van-chip
        v-for="category in categories"
        :key="category.value"
        :type="activeCategory === category.value ? 'primary' : 'default'"
        size="medium"
        @click="onCategoryChange(category.value)"
      >
        {{ category.label }}
      </van-chip>
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="loadMore"
      >
        <div class="service-list">
          <div
            v-for="service in services"
            :key="service.id"
            class="service-card"
            @click="goToDetail(service.id)"
          >
            <van-card :title="service.name" :desc="service.description">
              <template #thumb>
                <van-image
                  v-if="service.image"
                  :src="service.image"
                  width="80"
                  height="80"
                  fit="cover"
                />
                <div v-else class="no-image">暂无图片</div>
              </template>
              <template #tags>
                <van-tag type="primary">{{ service.merchantName }}</van-tag>
              </template>
              <template #price>
                <div class="service-price">¥{{ service.price }}</div>
              </template>
              <template #num>
                <div class="service-info">
                  <van-rate
                    v-if="service.rating"
                    v-model="service.rating"
                    readonly
                    :size="12"
                    color="#ffd21e"
                    void-icon="star"
                    void-color="#eee"
                  />
                  <span v-if="service.duration" class="service-duration">
                    <van-icon name="clock-o" size="12" />
                    {{ service.duration }}分钟
                  </span>
                </div>
              </template>
            </van-card>
          </div>
        </div>
      </van-list>

      <van-loading v-if="loading && services.length === 0" class="loading-center" />
      <van-empty v-if="!loading && services.length === 0 && !loading" description="暂无服务" />
    </van-pull-refresh>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getServices } from '@/api/user'
import type { Service } from '@/types'

const router = useRouter()
const searchQuery = ref('')
const activeCategory = ref('all')
const services = ref<Service[]>([])
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const page = ref(1)
const pageSize = ref(10)

const categories = [
  { label: '全部', value: 'all' },
  { label: '洗护', value: 'wash' },
  { label: '医疗', value: 'medical' },
  { label: '美容', value: 'beauty' },
  { label: '寄养', value: 'boarding' }
]

const fetchServices = async (reset = false) => {
  if (loading.value) return

  try {
    loading.value = true
    if (reset) {
      page.value = 1
      services.value = []
    }

    const params: { name?: string; type?: string; page?: number; pageSize?: number } = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (searchQuery.value) {
      params.name = searchQuery.value
    }

    if (activeCategory.value !== 'all') {
      params.type = activeCategory.value
    }

    const result = await getServices(params)

    const newServices = result || []
    if (reset) {
      services.value = newServices
    } else {
      services.value.push(...newServices)
    }

    finished.value = newServices.length < pageSize.value
    page.value++
  } catch (error: any) {
    showToast(error.message || '获取服务列表失败')
    finished.value = true
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const loadMore = () => {
  if (!finished.value) {
    fetchServices()
  }
}

const onRefresh = () => {
  finished.value = false
  fetchServices(true)
}

const onSearch = () => {
  finished.value = false
  fetchServices(true)
}

const onCategoryChange = (category: string) => {
  activeCategory.value = category
  onSearch()
}

const goToDetail = (id: number) => {
  router.push(`/service/detail/${id}`)
}

onMounted(() => {
  fetchServices(true)
})
</script>

<style scoped>
.filter-chips {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: white;
  overflow-x: auto;
  margin-bottom: 12px;
}

.filter-chips::-webkit-scrollbar {
  display: none;
}

.service-list {
  padding: 0 12px;
}

.service-card {
  margin-bottom: 12px;
}

.service-card :deep(.van-card) {
  background: white;
  border-radius: 8px;
}

.no-image {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.service-price {
  font-size: 18px;
  color: #ff5500;
  font-weight: bold;
}

.service-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.service-duration {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  color: #999;
}

.loading-center {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}
</style>
