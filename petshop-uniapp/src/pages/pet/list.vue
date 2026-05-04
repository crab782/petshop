<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else class="pet-list">
      <view v-if="petList.length === 0" class="empty-wrapper">
        <van-empty description="还没有添加宠物">
          <van-button type="primary" size="small" @click="goToAdd">添加宠物</van-button>
        </van-empty>
      </view>

      <view v-else>
        <view
          v-for="pet in petList"
          :key="pet.id"
          class="pet-item"
          @click="goToEdit(pet.id)"
        >
          <view class="pet-avatar">
            <text class="emoji">{{ getPetEmoji(pet.type) }}</text>
          </view>
          <view class="pet-info">
            <text class="pet-name">{{ pet.name }}</text>
            <text class="pet-type">{{ pet.type }} · {{ pet.breed || '未知品种' }}</text>
            <text class="pet-age">{{ pet.age ? `${pet.age}岁` : '年龄未知' }}</text>
          </view>
          <van-icon name="arrow" color="#969799" />
        </view>
      </view>
    </view>

    <view class="add-btn">
      <van-button type="primary" block @click="goToAdd">添加宠物</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUserPets } from '@/api/user'
import type { Pet } from '@/types'

const loading = ref(false)
const petList = ref<Pet[]>([])

const petEmojis: Record<string, string> = {
  dog: '🐕',
  cat: '🐱',
  bird: '🐦',
  fish: '🐟',
  rabbit: '🐰',
  hamster: '🐹',
  other: '🐾'
}

const getPetEmoji = (type: string) => petEmojis[type] || petEmojis.other

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await getUserPets()
    petList.value = res || []
  } catch (error) {
    console.error('获取宠物列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const goToAdd = () => {
  uni.navigateTo({ url: '/pages/pet/edit' })
}

const goToEdit = (id: number) => {
  uni.navigateTo({ url: `/pages/pet/edit?id=${id}` })
}

onMounted(() => {
  fetchPets()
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

.empty-wrapper {
  padding: 50px;
}

.pet-list {
  padding: 10px;
}

.pet-item {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.pet-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #f7f8fa;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;

  .emoji {
    font-size: 30px;
  }
}

.pet-info {
  flex: 1;
}

.pet-name {
  display: block;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.pet-type {
  display: block;
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.pet-age {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 4px;
}

.add-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>
