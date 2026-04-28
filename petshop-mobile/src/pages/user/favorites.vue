<template>
  <view class="favorites-container">
    <view class="favorites-list">
      <view
        v-for="item in favorites"
        :key="item.id"
        class="favorite-item"
        @click="handleServiceClick(item.serviceId)"
      >
        <image class="service-image" :src="item.serviceImage" mode="aspectFill" />
        <view class="service-info">
          <text class="service-name">{{ item.serviceName }}</text>
        </view>
        <u-icon name="heart-fill" color="#ff4d4f" size="40" @click.stop="handleRemoveFavorite(item)" />
      </view>
    </view>

    <view class="empty" v-if="favorites.length === 0">
      <u-empty text="还没有收藏的服务" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { userApi } from '@/api/user'
import { showConfirm, showToast, navigateTo } from '@/utils/index'

const favorites = ref<{ id: number; serviceId: number; serviceName: string; serviceImage: string }[]>([])

onMounted(async () => {
  await fetchFavorites()
})

async function fetchFavorites() {
  try {
    favorites.value = await userApi.getFavorites()
  } catch (error) {
    console.error('fetchFavorites error:', error)
  }
}

function handleServiceClick(serviceId: number) {
  navigateTo(`/pages/service/detail?id=${serviceId}`)
}

async function handleRemoveFavorite(item: any) {
  const confirmed = await showConfirm('确定要取消收藏吗？')
  if (!confirmed) return

  try {
    await userApi.removeFavorite(item.serviceId)
    favorites.value = favorites.value.filter((f) => f.id !== item.id)
    showToast('已取消收藏', 'success')
  } catch (error) {
    console.error('handleRemoveFavorite error:', error)
  }
}
</script>

<style lang="scss" scoped>
.favorites-container {
  min-height: 100vh;
  background: #f8f8f8;
}

.favorites-list {
  .favorite-item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    background: #fff;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .service-image {
      width: 120rpx;
      height: 120rpx;
      border-radius: 8rpx;
    }

    .service-info {
      flex: 1;

      .service-name {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
}

.empty {
  padding: 100rpx 0;
}
</style>
