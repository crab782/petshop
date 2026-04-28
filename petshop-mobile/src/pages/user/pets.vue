<template>
  <view class="pets-container">
    <view class="pet-list">
      <view v-for="pet in pets" :key="pet.id" class="pet-item" @click="handleEditPet(pet)">
        <image class="pet-avatar" :src="pet.avatar || '/static/default-pet.png'" mode="aspectFill" />
        <view class="pet-info">
          <text class="pet-name">{{ pet.name }}</text>
          <text class="pet-breed">{{ pet.type }} · {{ pet.breed }}</text>
        </view>
        <u-icon name="arrow-right" color="#999" />
      </view>
    </view>

    <view class="empty" v-if="pets.length === 0">
      <u-empty text="还没有添加宠物" />
    </view>

    <view class="add-button">
      <u-button type="primary" text="添加宠物" @click="handleAddPet" icon="plus" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserdataStore } from '@/stores/userdata'
import { navigateTo } from '@/utils/index'
import type { Pet } from '@/types'

const userdataStore = useUserdataStore()

const pets = ref<Pet[]>([])

onMounted(async () => {
  await fetchPets()
})

async function fetchPets() {
  try {
    pets.value = await userdataStore.fetchPets()
  } catch (error) {
    console.error('fetchPets error:', error)
  }
}

function handleEditPet(pet: Pet) {
  navigateTo(`/pages/user/pet-edit?id=${pet.id}`)
}

function handleAddPet() {
  navigateTo('/pages/user/pet-edit')
}
</script>

<style lang="scss" scoped>
.pets-container {
  min-height: 100vh;
  background: #f8f8f8;
  padding-bottom: 120rpx;
}

.pet-list {
  .pet-item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    background: #fff;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .pet-avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
    }

    .pet-info {
      flex: 1;

      .pet-name {
        display: block;
        font-size: 30rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }

      .pet-breed {
        display: block;
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.empty {
  padding: 100rpx 0;
}

.add-button {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
</style>
