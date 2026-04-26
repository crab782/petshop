<template>
  <div class="breed-selector">
    <el-input
      v-model="searchKeyword"
      placeholder="搜索宠物品种"
      @input="handleSearch"
      clearable
      class="search-input"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>

    <div v-else-if="breeds.length > 0" class="breed-list">
      <div
        v-for="breed in breeds"
        :key="breed.id"
        class="breed-item"
        :class="{ selected: selectedBreed?.id === breed.id }"
        @click="selectBreed(breed)"
      >
        <img v-if="breed.image" :src="breed.image" :alt="breed.name" class="breed-image" />
        <div class="breed-info">
          <h4>{{ breed.name }}</h4>
          <p class="breed-description">{{ breed.description }}</p>
          <div class="breed-tags">
            <el-tag v-if="breed.size" size="small">{{ breed.size }}</el-tag>
            <el-tag v-if="breed.temperament" size="small" type="success">{{ breed.temperament }}</el-tag>
          </div>
        </div>
      </div>
    </div>

    <el-empty v-else description="暂无品种数据" />

    <el-dialog v-model="showDetail" title="品种详情" width="600px">
      <div v-if="selectedBreed" class="breed-detail">
        <img v-if="selectedBreed.image" :src="selectedBreed.image" :alt="selectedBreed.name" class="detail-image" />
        <h2>{{ selectedBreed.name }}</h2>
        <p class="detail-description">{{ selectedBreed.description }}</p>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="体型">{{ selectedBreed.size }}</el-descriptions-item>
          <el-descriptions-item label="寿命">{{ selectedBreed.lifeSpan }}</el-descriptions-item>
          <el-descriptions-item label="性格">{{ selectedBreed.temperament }}</el-descriptions-item>
          <el-descriptions-item label="原产地">{{ selectedBreed.origin }}</el-descriptions-item>
          <el-descriptions-item label="体重">{{ selectedBreed.weight }}</el-descriptions-item>
          <el-descriptions-item label="身高">{{ selectedBreed.height }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedBreed.characteristics" class="characteristics">
          <h4>品种特点</h4>
          <ul>
            <li v-for="(char, index) in selectedBreed.characteristics" :key="index">
              {{ char }}
            </li>
          </ul>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Loading } from '@element-plus/icons-vue'
import axios from 'axios'

interface Breed {
  id: string
  name: string
  description: string
  image?: string
  size?: string
  temperament?: string
  lifeSpan?: string
  origin?: string
  weight?: string
  height?: string
  characteristics?: string[]
}

const searchKeyword = ref('')
const breeds = ref<Breed[]>([])
const loading = ref(false)
const selectedBreed = ref<Breed | null>(null)
const showDetail = ref(false)

const loadBreeds = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds')
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    ElMessage.error('加载品种数据失败')
    console.error('Failed to load breeds:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value) {
    await loadBreeds()
    return
  }

  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds/search', {
      params: { keyword: searchKeyword.value }
    })
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    ElMessage.error('搜索失败')
    console.error('Search failed:', error)
  } finally {
    loading.value = false
  }
}

const selectBreed = (breed: Breed) => {
  selectedBreed.value = breed
  showDetail.value = true
}

onMounted(() => {
  loadBreeds()
})

defineExpose({
  selectedBreed,
  breeds
})
</script>

<style scoped>
.breed-selector {
  padding: 20px;
}

.search-input {
  margin-bottom: 20px;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #909399;
}

.loading-container .el-icon {
  margin-right: 10px;
  font-size: 20px;
}

.breed-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.breed-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  gap: 12px;
}

.breed-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.breed-item.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.breed-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.breed-info {
  flex: 1;
}

.breed-info h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #303133;
}

.breed-description {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.breed-tags {
  display: flex;
  gap: 8px;
}

.breed-detail {
  padding: 20px 0;
}

.detail-image {
  width: 100%;
  max-height: 300px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 20px;
}

.detail-description {
  font-size: 14px;
  line-height: 1.8;
  color: #606266;
  margin-bottom: 20px;
}

.characteristics {
  margin-top: 20px;
}

.characteristics h4 {
  margin-bottom: 12px;
  color: #303133;
}

.characteristics ul {
  list-style: none;
  padding: 0;
}

.characteristics li {
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  color: #606266;
}
</style>
