<template>
  <PageContainer title="我的宠物">
    <van-pull-refresh v-model="refreshing" @refresh="fetchPets">
      <div class="pet-list" v-if="pets.length > 0">
        <van-swipe-cell v-for="pet in pets" :key="pet.id">
          <van-card
            class="pet-card"
            @click="goToEdit(pet.id)"
          >
            <template #thumb>
              <van-image
                v-if="pet.avatar"
                :src="pet.avatar"
                width="80"
                height="80"
                fit="cover"
                round
              />
              <div v-else class="no-avatar">
                <van-icon name="friends-o" size="32" />
              </div>
            </template>
            <template #title>
              <div class="pet-name">{{ pet.name }}</div>
            </template>
            <template #desc>
              <div class="pet-info">
                <van-tag type="success" size="medium">{{ pet.type }}</van-tag>
                <span v-if="pet.breed" class="breed">{{ pet.breed }}</span>
              </div>
              <div class="pet-details">
                <span v-if="pet.age">{{ pet.age }}岁</span>
                <span v-if="pet.gender" :class="['gender', pet.gender]">
                  {{ pet.gender === 'male' ? '公' : '母' }}
                </span>
              </div>
            </template>
            <template #tags>
              <div class="card-actions">
                <van-button size="small" type="primary" @click.stop="goToEdit(pet.id)">
                  编辑
                </van-button>
                <van-button size="small" type="danger" @click.stop="confirmDelete(pet.id, pet.name)">
                  删除
                </van-button>
              </div>
            </template>
          </van-card>
          <template #right>
            <van-button
              square
              type="danger"
              text="删除"
              class="delete-btn"
              @click="confirmDelete(pet.id, pet.name)"
            />
          </template>
        </van-swipe-cell>
      </div>
      <van-empty v-else description="暂无宠物，去添加一只吧" />
    </van-pull-refresh>

    <van-floating-button
      type="primary"
      icon="plus"
      class="add-btn"
      @click="goToEdit(0)"
    />
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showDialog } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getUserPets, deletePet } from '@/api/user'
import type { Pet } from '@/types'

const router = useRouter()
const pets = ref<Pet[]>([])
const refreshing = ref(false)

const fetchPets = async () => {
  try {
    const data = await getUserPets()
    pets.value = data || []
  } catch (error: any) {
    showToast(error.message || '获取宠物列表失败')
  } finally {
    refreshing.value = false
  }
}

const goToEdit = (petId: number) => {
  if (petId === 0) {
    router.push('/pet/edit')
  } else {
    router.push(`/pet/edit?id=${petId}`)
  }
}

const confirmDelete = (petId: number, petName: string) => {
  showDialog({
    title: '确认删除',
    message: `确定要删除宠物"${petName}"吗？删除后无法恢复。`,
    confirmButtonColor: '#ee0a24',
    showCancelButton: true
  }).then(async (result) => {
    if (result === 'confirm') {
      await handleDelete(petId)
    }
  }).catch(() => {})
}

const handleDelete = async (petId: number) => {
  try {
    await deletePet(petId)
    showToast('删除成功')
    await fetchPets()
  } catch (error: any) {
    showToast(error.message || '删除失败')
  }
}

onMounted(() => {
  fetchPets()
})
</script>

<style scoped>
.pet-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pet-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.pet-card :deep(.van-card__thumb) {
  width: 80px;
  height: 80px;
  margin-right: 12px;
}

.pet-card :deep(.van-card__content) {
  min-height: 80px;
}

.no-avatar {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  border-radius: 50%;
}

.pet-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 6px;
}

.pet-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.breed {
  color: #666;
  font-size: 14px;
}

.pet-details {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #999;
  font-size: 14px;
}

.gender {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.gender.male {
  background: #e3f2fd;
  color: #1976d2;
}

.gender.female {
  background: #fce4ec;
  color: #c2185b;
}

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.delete-btn {
  height: 100%;
}

.add-btn {
  position: fixed;
  right: 16px;
  bottom: 80px;
  z-index: 100;
}
</style>
