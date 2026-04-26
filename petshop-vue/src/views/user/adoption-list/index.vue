<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Filter } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface AdoptionPet {
  id: number
  name: string
  type: 'cat' | 'dog' | 'other'
  breed: string
  age: number
  gender: 'male' | 'female'
  image: string
  description: string
  adoptionRequirements: string
  healthStatus: string
  vaccinationStatus: string
  sterilized: boolean
  location: string
  contactPhone: string
  status: 'available' | 'adopted' | 'pending'
  createdAt: string
}

const router = useRouter()
const petList = ref<AdoptionPet[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const petTypeFilter = ref<'all' | 'cat' | 'dog' | 'other'>('all')
const genderFilter = ref<'all' | 'male' | 'female'>('all')
const ageRange = ref<[number, number]>([0, 15])
const statusFilter = ref<'all' | 'available' | 'adopted'>('available')

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...petList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(pet =>
      pet.name.toLowerCase().includes(keyword) ||
      pet.breed.toLowerCase().includes(keyword) ||
      pet.description.toLowerCase().includes(keyword)
    )
  }

  if (petTypeFilter.value !== 'all') {
    list = list.filter(pet => pet.type === petTypeFilter.value)
  }

  if (genderFilter.value !== 'all') {
    list = list.filter(pet => pet.gender === genderFilter.value)
  }

  list = list.filter(pet => {
    return pet.age >= ageRange.value[0] && pet.age <= ageRange.value[1]
  })

  if (statusFilter.value !== 'all') {
    list = list.filter(pet => pet.status === statusFilter.value)
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/adoptions/pets')
    const data = await res.json()
    petList.value = data.data || data || []
  } catch {
    ElMessage.error('获取领养列表失败')
    petList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const resetFilters = () => {
  searchKeyword.value = ''
  petTypeFilter.value = 'all'
  genderFilter.value = 'all'
  ageRange.value = [0, 15]
  statusFilter.value = 'available'
  currentPage.value = 1
}

const handleViewDetail = (id: number) => {
  router.push(`/user/adoption/${id}`)
}

const getPetTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    cat: '🐱 猫',
    dog: '🐶 狗',
    other: '🐹 其他'
  }
  return labels[type] || type
}

const getGenderLabel = (gender: string) => {
  return gender === 'male' ? '公' : '母'
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    other: '🐹'
  }
  return icons[type] || '🐾'
}

onMounted(() => {
  fetchPets()
})
</script>

<template>
  <div class="adoption-list-page">
    <div class="page-header">
      <h1 class="page-title">宠物领养</h1>
      <div class="header-actions">
        <el-button
          :type="showFilterPanel ? 'primary' : 'default'"
          :icon="Search"
          @click="showFilterPanel = !showFilterPanel"
        >
          {{ showFilterPanel ? '收起筛选' : '高级筛选' }}
        </el-button>
      </div>
    </div>

    <el-card v-if="showFilterPanel" class="filter-card">
      <el-form label-width="80px" class="filter-form">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="关键词">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索宠物名称、品种"
                clearable
                @keyup.enter="handleSearch"
              >
                <template #append>
                  <el-button :icon="Search" @click="handleSearch" />
                </template>
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="宠物类型">
              <el-select v-model="petTypeFilter" placeholder="请选择类型" style="width: 100%">
                <el-option label="全部" value="all" />
                <el-option label="猫" value="cat" />
                <el-option label="狗" value="dog" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="性别">
              <el-select v-model="genderFilter" placeholder="请选择性别" style="width: 100%">
                <el-option label="全部" value="all" />
                <el-option label="公" value="male" />
                <el-option label="母" value="female" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="年龄范围">
              <el-slider
                v-model="ageRange"
                range
                :min="0"
                :max="15"
                :step="1"
                :format-tooltip="(val: number) => `${val}岁`"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="状态">
              <el-select v-model="statusFilter" placeholder="请选择状态" style="width: 100%">
                <el-option label="可领养" value="available" />
                <el-option label="已领养" value="adopted" />
                <el-option label="全部" value="all" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label=" ">
              <el-button @click="resetFilters">重置筛选</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <div class="result-info">
      <span>共找到 <strong>{{ total }}</strong> 只待领养宠物</span>
    </div>

    <div v-loading="loading" class="pets-content">
      <el-empty v-if="paginatedList.length === 0 && !loading" description="暂无领养宠物" />

      <template v-else>
        <el-row :gutter="20">
          <el-col
            v-for="pet in paginatedList"
            :key="pet.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card class="pet-card" shadow="hover">
              <div class="pet-image-wrapper">
                <el-image
                  :src="pet.image || 'https://placeholder.com/300x300'"
                  fit="cover"
                  class="card-image"
                />
                <div class="type-badge">
                  {{ getTypeIcon(pet.type) }}
                </div>
                <el-tag
                  v-if="pet.status === 'available'"
                  type="success"
                  size="small"
                  class="status-tag"
                >
                  可领养
                </el-tag>
                <el-tag
                  v-else-if="pet.status === 'pending'"
                  type="warning"
                  size="small"
                  class="status-tag"
                >
                  审核中
                </el-tag>
                <el-tag
                  v-else
                  type="info"
                  size="small"
                  class="status-tag"
                >
                  已领养
                </el-tag>
              </div>

              <div class="pet-info">
                <h3 class="pet-name">
                  {{ pet.name }}
                  <span class="gender-badge">{{ getGenderLabel(pet.gender) }}</span>
                </h3>
                <p class="pet-breed">{{ pet.breed }}</p>

                <div class="pet-meta">
                  <div class="meta-item">
                    <span class="meta-label">年龄</span>
                    <span class="meta-value">{{ pet.age }}岁</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">位置</span>
                    <span class="meta-value">{{ pet.location }}</span>
                  </div>
                </div>

                <div class="pet-tags">
                  <el-tag size="small" :type="pet.sterilized ? 'success' : 'info'">
                    {{ pet.sterilized ? '已绝育' : '未绝育' }}
                  </el-tag>
                  <el-tag size="small" type="success">已疫苗</el-tag>
                </div>

                <p class="pet-description">{{ pet.description }}</p>

                <el-button
                  type="primary"
                  class="adopt-button"
                  :disabled="pet.status !== 'available'"
                  @click="handleViewDetail(pet.id)"
                >
                  {{ pet.status === 'available' ? '申请领养' : '查看详情' }}
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[8, 16, 24, 32]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="handlePageChange"
            @size-change="currentPage = 1"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.adoption-list-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  align-items: center;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  padding: 10px 0;
}

.result-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
}

.result-info strong {
  color: #409eff;
}

.pets-content {
  min-height: 400px;
}

.pet-card {
  margin-bottom: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.pet-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.pet-image-wrapper {
  position: relative;
  height: 220px;
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
}

.type-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 24px;
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 8px;
  border-radius: 4px;
}

.status-tag {
  position: absolute;
  top: 8px;
  right: 8px;
}

.pet-info {
  padding: 0 4px;
}

.pet-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.gender-badge {
  font-size: 12px;
  padding: 2px 6px;
  background: #f0f0f0;
  border-radius: 4px;
  color: #606266;
}

.pet-breed {
  font-size: 14px;
  color: #909399;
  margin: 0 0 12px 0;
}

.pet-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: 12px;
  color: #909399;
}

.meta-value {
  font-size: 14px;
  color: #303133;
}

.pet-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.pet-description {
  font-size: 13px;
  color: #606266;
  margin: 0 0 16px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.adopt-button {
  width: 100%;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .result-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
