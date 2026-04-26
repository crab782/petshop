<template>
  <div class="reviews-container">
    <van-nav-bar
      title="我的评价"
      left-arrow
      @click-left="goBack"
    />

    <van-pull-refresh v-model="refreshing" @refresh="fetchReviews">
      <div class="review-list" v-if="reviews.length > 0">
        <van-card
          v-for="item in reviews"
          :key="item.id"
          class="review-card"
        >
          <template #title>
            <div class="review-header">
              <span class="service-name">{{ item.serviceName }}</span>
              <van-rate
                v-model="item.rating"
                readonly
                size="14"
                color="#ffd21e"
              />
            </div>
          </template>
          <template #desc>
            <div class="merchant-info">
              <van-icon name="shop-o" />
              <span>{{ item.merchantName }}</span>
            </div>
            <div class="comment" v-if="item.comment">
              {{ item.comment }}
            </div>
            <div class="review-time">
              {{ formatDate(item.createdAt) }}
            </div>
          </template>
          <template #tags>
            <div class="card-footer">
              <van-button
                size="small"
                type="primary"
                plain
                @click="goToService(item.serviceId)"
              >
                查看服务
              </van-button>
              <van-button
                size="small"
                type="danger"
                plain
                @click="confirmDelete(item.id)"
              >
                删除评价
              </van-button>
            </div>
          </template>
        </van-card>
      </div>
      <van-empty v-else description="暂无评价" />
    </van-pull-refresh>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { getUserReviewsList, deleteReview } from '@/api/user'
import type { UserReview } from '@/types'

const router = useRouter()
const refreshing = ref(false)
const reviews = ref<UserReview[]>([])

const fetchReviews = async () => {
  try {
    const result = await getUserReviewsList()
    reviews.value = result.data || []
  } catch (error: any) {
    showToast(error.message || '获取评价列表失败')
  } finally {
    refreshing.value = false
  }
}

const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const confirmDelete = (id: number) => {
  showConfirmDialog({
    title: '确认删除',
    message: '确定要删除这条评价吗？',
    confirmButtonColor: '#ee0a24'
  }).then(async () => {
    try {
      await deleteReview(id)
      showToast('删除成功')
      await fetchReviews()
    } catch (error: any) {
      showToast(error.message || '删除失败')
    }
  }).catch(() => {})
}

const goToService = (serviceId: number) => {
  router.push(`/service/detail/${serviceId}`)
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchReviews()
})
</script>

<style scoped>
.reviews-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.review-card {
  background: white;
  border-radius: 8px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.service-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.merchant-info {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
}

.merchant-info .van-icon {
  color: #999;
}

.comment {
  color: #333;
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 8px;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 4px;
}

.review-time {
  color: #999;
  font-size: 12px;
}

.card-footer {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
