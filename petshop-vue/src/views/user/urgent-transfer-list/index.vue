<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, WarningFilled, Clock, Warning } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
}

const router = useRouter()
const transferList = ref<UrgentTransfer[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const typeFilter = ref<'all' | 'cat' | 'dog' | 'supplies' | 'other'>('all')
const urgencyFilter = ref<'all' | 'normal' | 'urgent' | 'very_urgent'>('all')
const priceRange = ref<[number, number]>([0, 10000])
const sortBy = ref('default')

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...transferList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.userName.toLowerCase().includes(keyword) ||
      (item.breed && item.breed.toLowerCase().includes(keyword))
    )
  }

  if (typeFilter.value !== 'all') {
    list = list.filter(item => item.type === typeFilter.value)
  }

  if (urgencyFilter.value !== 'all') {
    list = list.filter(item => item.urgency === urgencyFilter.value)
  }

  list = list.filter(item => {
    return item.transferPrice >= priceRange.value[0] && item.transferPrice <= priceRange.value[1]
  })

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => a.transferPrice - b.transferPrice)
      break
    case 'price_desc':
      list.sort((a, b) => b.transferPrice - a.transferPrice)
      break
    case 'urgency':
      const urgencyOrder = { very_urgent: 3, urgent: 2, normal: 1 }
      list.sort((a, b) => urgencyOrder[b.urgency] - urgencyOrder[a.urgency])
      break
    case 'latest':
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      break
    default:
      break
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchTransfers = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/urgent-transfers')
    const data = await res.json()
    transferList.value = data.data || data || []
  } catch {
    ElMessage.error('获取转让列表失败')
    transferList.value = []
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
  typeFilter.value = 'all'
  urgencyFilter.value = 'all'
  priceRange.value = [0, 10000]
  sortBy.value = 'default'
  currentPage.value = 1
}

const handleViewDetail = (id: number) => {
  router.push(`/user/urgent-transfer/${id}`)
}

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    cat: '🐱 猫',
    dog: '🐶 狗',
    supplies: '🛍️ 用品',
    other: '📦 其他'
  }
  return labels[type] || type
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    supplies: '🛍️',
    other: '📦'
  }
  return icons[type] || '🐾'
}

const getUrgencyType = (urgency: string) => {
  const types: Record<string, string> = {
    very_urgent: 'danger',
    urgent: 'warning',
    normal: 'info'
  }
  return types[urgency] || 'info'
}

const getUrgencyLabel = (urgency: string) => {
  const labels: Record<string, string> = {
    very_urgent: '🔥 非常紧急',
    urgent: '⚠️ 紧急',
    normal: '📝 普通'
  }
  return labels[urgency] || urgency
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    available: 'success',
    sold: 'info',
    reserved: 'warning'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    available: '可转让',
    sold: '已转让',
    reserved: '已预留'
  }
  return labels[status] || status
}

const getDiscountRate = (item: UrgentTransfer) => {
  if (!item.originalPrice || !item.transferPrice) return 0
  const discount = ((item.originalPrice - item.transferPrice) / item.originalPrice) * 100
  return Math.round(discount)
}

const sortOptions = ref<Array<{ label: string; value: string }>>([
  { label: '默认排序', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '紧急优先', value: 'urgency' },
  { label: '最新发布', value: 'latest' }
])

const typeOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部类型', value: 'all' },
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '宠物用品', value: 'supplies' },
  { label: '其他', value: 'other' }
])

const urgencyOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部紧急度', value: 'all' },
  { label: '非常紧急', value: 'very_urgent' },
  { label: '紧急', value: 'urgent' },
  { label: '普通', value: 'normal' }
])

onMounted(() => {
  fetchTransfers()
})
</script>

<template>
  <div class="urgent-transfer-list-page">
    <div class="page-header">
      <h1 class="page-title">
        <el-icon class="title-icon"><Fire /></el-icon>
        紧急转让
      </h1>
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
                placeholder="搜索转让标题、描述"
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
            <el-form-item label="类型">
              <el-select v-model="typeFilter" placeholder="请选择类型" style="width: 100%">
                <el-option
                  v-for="opt in typeOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="紧急度">
              <el-select v-model="urgencyFilter" placeholder="请选择紧急度" style="width: 100%">
                <el-option
                  v-for="opt in urgencyOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="价格区间">
              <el-slider
                v-model="priceRange"
                range
                :min="0"
                :max="10000"
                :step="100"
                :format-tooltip="(val: number) => `¥${val}`"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="排序">
              <el-select v-model="sortBy" placeholder="请选择排序" style="width: 100%">
                <el-option
                  v-for="opt in sortOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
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
      <span>共找到 <strong>{{ total }}</strong> 个转让信息</span>
      <el-select v-model="sortBy" placeholder="排序" style="width: 150px" size="small">
        <el-option
          v-for="opt in sortOptions"
          :key="opt.value"
          :label="opt.label"
          :value="opt.value"
        />
      </el-select>
    </div>

    <div v-loading="loading" class="transfers-content">
      <el-empty v-if="paginatedList.length === 0 && !loading" description="暂无转让信息" />

      <template v-else>
        <el-row :gutter="20">
          <el-col
            v-for="item in paginatedList"
            :key="item.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card class="transfer-card" shadow="hover">
              <div class="transfer-image-wrapper">
                <el-image
                  :src="item.image || 'https://placeholder.com/300x300'"
                  fit="cover"
                  class="card-image"
                />
                <div class="type-badge">
                  {{ getTypeIcon(item.type) }}
                </div>
                <el-tag
                  :type="getUrgencyType(item.urgency)"
                  size="small"
                  class="urgency-tag"
                >
                  {{ getUrgencyLabel(item.urgency) }}
                </el-tag>
                <el-tag
                  v-if="item.urgency === 'very_urgent'"
                  type="danger"
                  size="small"
                  class="fire-tag"
                >
                  <el-icon><Fire /></el-icon>
                  急售
                </el-tag>
              </div>

              <div class="transfer-info">
                <h3 class="transfer-title">{{ item.title }}</h3>
                <p class="user-name">
                  <el-icon><User /></el-icon>
                  {{ item.userName }}
                </p>

                <div class="transfer-meta">
                  <div class="meta-item" v-if="item.breed">
                    <span class="meta-label">品种</span>
                    <span class="meta-value">{{ item.breed }}</span>
                  </div>
                  <div class="meta-item" v-if="item.age">
                    <span class="meta-label">年龄</span>
                    <span class="meta-value">{{ item.age }}岁</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-label">位置</span>
                    <span class="meta-value">{{ item.location }}</span>
                  </div>
                </div>

                <p class="transfer-reason">{{ item.reason }}</p>

                <div class="price-section">
                  <div class="price-row">
                    <span class="original-price">原价：¥{{ item.originalPrice }}</span>
                    <el-tag v-if="getDiscountRate(item) > 0" type="danger" size="small">
                      省{{ getDiscountRate(item) }}%
                    </el-tag>
                  </div>
                  <div class="transfer-price-row">
                    <span class="transfer-price-label">转让价</span>
                    <span class="transfer-price">¥{{ item.transferPrice }}</span>
                  </div>
                </div>

                <el-button
                  type="primary"
                  class="contact-button"
                  :disabled="item.status !== 'available'"
                  @click="handleViewDetail(item.id)"
                >
                  {{ item.status === 'available' ? '立即联系' : '查看详情' }}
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
.urgent-transfer-list-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.title-icon {
  color: #f56c6c;
  font-size: 28px;
  margin-right: 8px;
  vertical-align: middle;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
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

.transfers-content {
  min-height: 400px;
}

.transfer-card {
  margin-bottom: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.transfer-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.transfer-image-wrapper {
  position: relative;
  height: 200px;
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

.urgency-tag {
  position: absolute;
  top: 8px;
  right: 8px;
}

.fire-tag {
  position: absolute;
  top: 40px;
  right: 8px;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.transfer-info {
  padding: 0 4px;
}

.transfer-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-name {
  font-size: 13px;
  color: #909399;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.transfer-meta {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: 11px;
  color: #909399;
}

.meta-value {
  font-size: 13px;
  color: #303133;
}

.transfer-reason {
  font-size: 13px;
  color: #606266;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-section {
  margin-bottom: 12px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.original-price {
  font-size: 13px;
  color: #909399;
  text-decoration: line-through;
}

.transfer-price-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.transfer-price-label {
  font-size: 13px;
  color: #909399;
}

.transfer-price {
  font-size: 22px;
  font-weight: bold;
  color: #f56c6c;
}

.contact-button {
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
