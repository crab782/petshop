<template>
  <view class="page">
    <van-tabs v-model:active="activeTab">
      <van-tab title="商家" name="merchants" />
      <van-tab title="服务" name="services" />
      <van-tab title="商品" name="products" />
    </van-tabs>

    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else-if="favoriteList.length === 0" class="empty-wrapper">
      <van-empty description="暂无收藏" />
    </view>

    <view v-else class="favorite-list">
      <view
        v-for="item in favoriteList"
        :key="item.id"
        class="favorite-item"
        @click="handleItemClick(item)"
      >
        <view class="item-image">
          <text class="emoji">🐾</text>
        </view>
        <view class="item-info">
          <text class="item-name">{{ item.name }}</text>
          <text class="item-desc">{{ item.description }}</text>
        </view>
        <van-icon name="star" color="#ff976a" @click.stop="handleRemoveFavorite(item)" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface FavoriteItem {
  id: number
  name: string
  description: string
  type: string
}

const activeTab = ref('merchants')
const loading = ref(false)
const favoriteList = ref<FavoriteItem[]>([])

const fetchFavorites = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    favoriteList.value = [
      { id: 1, name: '宠物乐园', description: '专业宠物美容服务', type: 'merchant' },
      { id: 2, name: '宠物医院', description: '24小时宠物医疗服务', type: 'merchant' }
    ]
  } finally {
    loading.value = false
  }
}

const handleItemClick = (item: FavoriteItem) => {
  if (item.type === 'merchant') {
    uni.navigateTo({ url: `/pages/merchant/detail?id=${item.id}` })
  }
}

const handleRemoveFavorite = async (item: FavoriteItem) => {
  uni.showModal({
    title: '提示',
    content: '确定要取消收藏吗？',
    success: async (res) => {
      if (res.confirm) {
        favoriteList.value = favoriteList.value.filter(i => i.id !== item.id)
        uni.showToast({ title: '已取消收藏', icon: 'success' })
      }
    }
  })
}

onMounted(() => {
  fetchFavorites()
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

.empty-wrapper {
  padding: 50px;
}

.favorite-list {
  padding: 10px;
}

.favorite-item {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;

  .emoji {
    font-size: 30px;
  }
}

.item-info {
  flex: 1;
}

.item-name {
  display: block;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.item-desc {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 6px;
}
</style>
