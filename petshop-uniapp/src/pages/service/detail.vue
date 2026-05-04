<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="service">
      <view class="service-header">
        <view class="service-image">
          <text class="emoji">🐾</text>
        </view>
        <view class="service-info">
          <view class="service-title-row">
            <text class="service-name">{{ service.name }}</text>
            <van-tag v-if="service.serviceType" :type="getServiceTagType(service.serviceType)">
              {{ getServiceTypeLabel(service.serviceType) }}
            </van-tag>
          </view>
          <view class="service-rating">
            <van-icon v-for="i in 5" :key="i" name="star" :color="i <= Math.round(averageRating) ? '#ff976a' : '#eee'" />
            <text class="rating-text">{{ averageRating }} ({{ reviews.length }}条评价)</text>
          </view>
          <view class="service-price-row">
            <text class="service-price">¥{{ service.price }}</text>
            <text class="service-duration">{{ service.duration || 60 }}分钟</text>
          </view>
        </view>
      </view>

      <van-cell-group inset title="服务描述">
        <van-cell :title="service.description || '暂无描述'" />
      </van-cell-group>

      <van-cell-group v-if="service.requirements" inset title="服务要求">
        <van-cell :title="service.requirements" />
      </van-cell-group>

      <van-cell-group v-if="merchant" inset title="商家信息">
        <van-cell :title="merchant.name" :label="merchant.address" is-link @click="goToMerchant" />
      </van-cell-group>

      <van-cell-group inset title="用户评价">
        <view v-if="reviews.length > 0" class="reviews-list">
          <view v-for="review in reviews" :key="review.id" class="review-item">
            <view class="review-header">
              <view class="user-avatar">{{ review.userName?.charAt(0) || 'U' }}</view>
              <view class="user-info">
                <text class="user-name">{{ review.userName }}</text>
                <view class="review-rating">
                  <van-icon v-for="i in 5" :key="i" name="star" :color="i <= review.rating ? '#ff976a' : '#eee'" size="12" />
                </view>
              </view>
              <text class="review-time">{{ formatDate(review.createTime) }}</text>
            </view>
            <text class="review-content">{{ review.content }}</text>
          </view>
        </view>
        <van-empty v-else description="暂无评价" />
      </van-cell-group>

      <view class="bottom-bar">
        <van-button type="primary" block @click="handleBook">立即预约</van-button>
      </view>
    </template>

    <van-empty v-else description="服务不存在" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getServiceById, getMerchantInfo, getMerchantReviews, getUserPets } from '@/api/user'
import type { Service, MerchantInfo, MerchantReview, Pet } from '@/types'

const loading = ref(false)
const service = ref<Service | null>(null)
const merchant = ref<MerchantInfo | null>(null)
const reviews = ref<MerchantReview[]>([])
const pets = ref<Pet[]>([])

const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const getServiceTypeLabel = (type?: string) => serviceTypeLabels[type || 'other'] || '其他服务'

const getServiceTagType = (type?: string): 'primary' | 'success' | 'warning' | 'default' => {
  const types: Record<string, 'primary' | 'success' | 'warning' | 'default'> = {
    grooming: 'success',
    medical: 'primary',
    boarding: 'warning',
    training: 'default'
  }
  return types[type || 'other'] || 'default'
}

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 5.0
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return (sum / reviews.value.length).toFixed(1)
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const fetchService = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = Number((currentPage as any).options?.id)

  if (!id) {
    uni.showToast({ title: '无效的服务ID', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await getServiceById(id)
    service.value = res
    if (res?.merchantId) {
      await fetchMerchant(res.merchantId)
      await fetchReviews(res.merchantId)
    }
    await fetchPets()
  } catch (error) {
    console.error('获取服务详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const fetchMerchant = async (merchantId: number) => {
  try {
    merchant.value = await getMerchantInfo(merchantId)
  } catch (error) {
    console.error('获取商家信息失败:', error)
  }
}

const fetchReviews = async (merchantId: number) => {
  try {
    reviews.value = await getMerchantReviews(merchantId) || []
  } catch (error) {
    console.error('获取评价失败:', error)
  }
}

const fetchPets = async () => {
  try {
    pets.value = await getUserPets() || []
  } catch (error) {
    console.error('获取宠物列表失败:', error)
  }
}

const handleBook = () => {
  if (pets.value.length === 0) {
    uni.showToast({ title: '请先添加宠物信息', icon: 'none' })
    setTimeout(() => {
      uni.navigateTo({ url: '/pages/pet/edit' })
    }, 1000)
    return
  }
  uni.navigateTo({ url: `/pages/appointment/confirm?serviceId=${service.value?.id}` })
}

const goToMerchant = () => {
  if (merchant.value) {
    uni.navigateTo({ url: `/pages/merchant/detail?id=${merchant.value.id}` })
  }
}

onMounted(() => {
  fetchService()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 70px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.service-header {
  display: flex;
  background-color: #fff;
  padding: 15px;
  margin-bottom: 10px;
}

.service-image {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;

  .emoji {
    font-size: 50px;
  }
}

.service-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.service-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.service-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.service-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
}

.rating-text {
  font-size: 12px;
  color: #969799;
  margin-left: 4px;
}

.service-price-row {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 8px;
}

.service-price {
  font-size: 22px;
  color: #ee0a24;
  font-weight: bold;
}

.service-duration {
  font-size: 14px;
  color: #969799;
}

.reviews-list {
  padding: 10px 15px;
}

.review-item {
  padding: 12px 0;
  border-bottom: 1px solid #eee;

  &:last-child {
    border-bottom: none;
  }
}

.review-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #1989fa;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  margin-right: 10px;
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.review-rating {
  margin-top: 2px;
}

.review-time {
  font-size: 12px;
  color: #969799;
}

.review-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>
