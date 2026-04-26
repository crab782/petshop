<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Sort, Van, Location, Star, Clock } from '@element-plus/icons-vue'
import { getServices, getServicesByKeyword, getProducts, type Service, type Product } from '@/api/user'
import { ElMessage } from 'element-plus'
import ProductTypeTag from '@/components/ProductTypeTag.vue'



const router = useRouter()

const searchKeyword = ref('')
const currentType = ref<'all' | 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'>('all')
const selectedCategory = ref('all')
const productType = ref<'all' | 'live_pet' | 'pet_supplies'>('all')
const priceRange = ref<[number, number]>([0, 1000])
const durationRange = ref<[number, number]>([0, 240])
const ratingFilter = ref(0)
const sortBy = ref('default')
const serviceList = ref<Service[]>([])
const productList = ref<Product[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const showFilterPanel = ref(false)
const activeView = ref<'services' | 'products'>('services')

const categories = ref<Array<{ label: string; value: string }>>([])

const sortOptions = ref<Array<{ label: string; value: string }>>([])

const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const serviceTypeColors: Record<string, string> = {
  grooming: '#67c23a',
  medical: '#409eff',
  boarding: '#e6a23c',
  training: '#909399',
  transportation: '#f56c6c',
  funeral: '#606266',
  other: '#dcdfe6'
}

const filteredAndSortedList = computed(() => {
  let list = activeView.value === 'services' ? [...serviceList.value] : [...productList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(s =>
      s.name.toLowerCase().includes(keyword) ||
      (s.description && s.description.toLowerCase().includes(keyword)) ||
      ((s as Service).merchantName && (s as Service).merchantName.toLowerCase().includes(keyword)) ||
      ((s as Product).merchantName && (s as Product).merchantName.toLowerCase().includes(keyword))
    )
  }

  if (activeView.value === 'products') {
    if (productType.value !== 'all') {
      list = list.filter(s => (s as Product).type === productType.value)
    }
  }

  if (selectedCategory.value !== 'all') {
    list = list.filter(s => s.category === selectedCategory.value)
  }

  list = list.filter(s => {
    const price = s.price || 0
    return price >= priceRange.value[0] && price <= priceRange.value[1]
  })

  if (activeView.value === 'services') {
    list = list.filter(s => {
      const duration = (s as Service).duration || 60
      return duration >= durationRange.value[0] && duration <= durationRange.value[1]
    })
  }

  if (ratingFilter.value > 0) {
    list = list.filter(s => {
      const rating = (s as Service & { rating?: number }).rating || 4.5
      return rating >= ratingFilter.value
    })
  }

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => (a.price || 0) - (b.price || 0))
      break
    case 'price_desc':
      list.sort((a, b) => (b.price || 0) - (a.price || 0))
      break
    case 'rating_desc':
      list.sort((a, b) => {
        const ratingA = (a as Service & { rating?: number }).rating || 4.5
        const ratingB = (b as Service & { rating?: number }).rating || 4.5
        return ratingB - ratingA
      })
      break
    case 'duration_asc':
      list.sort((a, b) => ((a as Service).duration || 60) - ((b as Service).duration || 60))
      break
    case 'duration_desc':
      list.sort((a, b) => ((b as Service).duration || 60) - ((a as Service).duration || 60))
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

const fetchServices = async () => {
  loading.value = true
  try {
    let res
    if (activeView.value === 'services') {
      if (searchKeyword.value) {
        res = await getServicesByKeyword(searchKeyword.value)
      } else {
        const serviceType = currentType.value !== 'all' ? currentType.value : undefined
        res = await getServices({ serviceType })
      }
      serviceList.value = res || []
    } else {
      res = await getProducts({ petType: productType.value !== 'all' ? productType.value : undefined })
      productList.value = res || []
    }

    categories.value = [
      { label: '全部', value: 'all' },
      { label: '宠物美容', value: 'beauty' },
      { label: '宠物寄养', value: 'boarding' },
      { label: '健康体检', value: 'health' },
      { label: '宠物饮食', value: 'food' },
      { label: '宠物训练', value: 'training' }
    ]

    sortOptions.value = [
      { label: '默认排序', value: 'default' },
      { label: '价格从低到高', value: 'price_asc' },
      { label: '价格从高到低', value: 'price_desc' },
      { label: '评分从高到低', value: 'rating_desc' },
      { label: '时长从短到长', value: 'duration_asc' },
      { label: '时长从长到短', value: 'duration_desc' }
    ]
  } catch {
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchServices()
}

const handleTabChange = () => {
  currentPage.value = 1
  fetchServices()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleBook = (service: Service) => {
  router.push(`/user/appointments/book?serviceId=${service.id}&serviceType=${service.serviceType || 'other'}`)
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/shop/${merchantId}`)
}

const resetFilters = () => {
  searchKeyword.value = ''
  selectedCategory.value = 'all'
  productType.value = 'all'
  priceRange.value = [0, 1000]
  durationRange.value = [0, 240]
  ratingFilter.value = 0
  sortBy.value = 'default'
  currentPage.value = 1
}

const handleViewChange = () => {
  currentPage.value = 1
  fetchServices()
}

const isProduct = (item: Service | Product): item is Product => {
  return 'stock' in item
}

const getServiceImage = (service: Service) => {
  return '🐾'
}

const formatDuration = (minutes: number) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const getServiceTypeLabel = (type?: string) => {
  if (!type) return '其他服务'
  return serviceTypeLabels[type] || '其他服务'
}

const getServiceTypeColor = (type?: string) => {
  if (!type) return serviceTypeColors.other
  return serviceTypeColors[type] || serviceTypeColors.other
}

const getServiceTypeTagType = (type?: string): 'success' | 'primary' | 'warning' | 'danger' | 'info' => {
  const typeMap: Record<string, 'success' | 'primary' | 'warning' | 'danger' | 'info'> = {
    grooming: 'success',
    medical: 'primary',
    boarding: 'warning',
    training: 'info',
    transportation: 'danger',
    funeral: 'info',
    other: 'info'
  }
  return typeMap[type || 'other'] || 'info'
}

const hasRequirements = (service: Service) => {
  return service.requirements && service.requirements.trim().length > 0
}

watch([selectedCategory, priceRange, durationRange, ratingFilter, sortBy], () => {
  currentPage.value = 1
})

onMounted(() => {
  fetchServices()
})
</script>

<template>
  <div class="service-list-page">
    <div class="page-header">
      <h1 class="page-title">服务项目</h1>
      <div class="header-actions">
        <el-radio-group v-model="activeView" @change="handleViewChange">
          <el-radio-button value="services">服务</el-radio-button>
          <el-radio-button value="products">商品</el-radio-button>
        </el-radio-group>
        <el-button
          :type="showFilterPanel ? 'primary' : 'default'"
          :icon="Search"
          @click="showFilterPanel = !showFilterPanel"
        >
          {{ showFilterPanel ? '收起筛选' : '高级筛选' }}
        </el-button>
      </div>
    </div>

    <el-tabs v-if="activeView === 'services'" v-model="currentType" @tab-change="handleTabChange" class="category-tabs">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="美容洗护" name="grooming" />
      <el-tab-pane label="医疗服务" name="medical" />
      <el-tab-pane label="寄养服务" name="boarding" />
      <el-tab-pane label="训练服务" name="training" />
      <el-tab-pane label="出行服务" name="transportation" />
      <el-tab-pane label="殡葬服务" name="funeral" />
      <el-tab-pane label="其他服务" name="other" />
    </el-tabs>

    <el-select v-if="activeView === 'products'" v-model="productType" @change="handleViewChange" class="product-type-filter">
      <el-option label="全部商品" value="all" />
      <el-option label="活体宠物" value="live_pet" />
      <el-option label="宠物用品" value="pet_supplies" />
    </el-select>

    <el-card v-if="showFilterPanel" class="filter-card">
      <el-form label-width="80px" class="filter-form">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="关键词">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索服务名称"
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
            <el-form-item label="价格区间">
              <el-slider
                v-model="priceRange"
                range
                :min="0"
                :max="1000"
                :step="10"
                :format-tooltip="(val: number) => `¥${val}`"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="时长区间">
              <el-slider
                v-model="durationRange"
                range
                :min="0"
                :max="240"
                :step="15"
                :format-tooltip="(val: number) => `${val}分钟`"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="最低评分">
              <el-rate
                v-model="ratingFilter"
                :allow-half="true"
                show-score
                :score-template="ratingFilter > 0 ? `${ratingFilter}分以上` : '不限'"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="排序方式">
              <el-select v-model="sortBy" placeholder="请选择排序方式" style="width: 100%">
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
      <span>共找到 <strong>{{ total }}</strong> 个{{ activeView === 'services' ? '服务' : '商品' }}</span>
      <el-select v-model="sortBy" placeholder="排序" style="width: 150px" size="small">
        <el-option
          v-for="opt in sortOptions"
          :key="opt.value"
          :label="opt.label"
          :value="opt.value"
        />
      </el-select>
    </div>

    <div v-loading="loading" class="services-content">
      <el-empty v-if="paginatedList.length === 0 && !loading" :description="activeView === 'services' ? '暂无服务数据' : '暂无商品数据'">
        <el-button type="primary" @click="resetFilters">重置筛选</el-button>
      </el-empty>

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
            <el-card class="service-card" shadow="hover">
              <div v-if="isProduct(item)" class="product-image-wrapper">
                <el-image
                  :src="(item as Product).image || 'https://placeholder.com/300x200'"
                  fit="cover"
                  class="card-image"
                />
                <ProductTypeTag v-if="(item as Product).type" :type="(item as Product).type" class="product-type-tag" />
              </div>
              <div v-else class="service-image">
                <div class="image-placeholder">{{ getServiceImage(item as Service) }}</div>
                <el-tag
                  v-if="(item as Service).serviceType"
                  class="service-type-tag"
                  :type="getServiceTypeTagType((item as Service).serviceType)"
                  size="small"
                  effect="dark"
                >
                  {{ getServiceTypeLabel((item as Service).serviceType) }}
                </el-tag>
                <el-tag
                  v-if="hasRequirements(item as Service)"
                  class="requirements-tag"
                  type="warning"
                  size="small"
                  effect="plain"
                >
                  有要求
                </el-tag>
              </div>

              <div class="service-info">
                <h3 class="service-name">{{ item.name }}</h3>
                <p
                  class="merchant-name"
                  @click.stop="handleViewMerchant((item as Service).merchantId)"
                >
                  {{ (item as Service).merchantName }}
                </p>

                <div v-if="!isProduct(item)" class="service-extended-info">
                  <div v-if="(item as Service).serviceType === 'boarding'" class="capacity-info">
                    <el-icon><Van /></el-icon>
                    <span>剩余床位：{{ (item as Service).availableCapacity }}/{{ (item as Service).maxCapacity }}</span>
                  </div>
                  <div v-if="(item as Service).serviceType === 'transportation'" class="distance-info">
                    <el-icon><Location /></el-icon>
                    <span>服务距离：{{ (item as Service).distance }}km</span>
                  </div>
                </div>

                <div class="service-meta">
                  <span class="service-price">¥{{ item.price }}</span>
                  <span v-if="!isProduct(item)" class="service-duration">
                    <el-icon><Clock /></el-icon>
                    {{ formatDuration((item as Service).duration || 60) }}
                  </span>
                  <span v-else class="product-stock-info" :class="{ 'low-stock': (item as Product).stock < 10 }">
                    库存：{{ (item as Product).stock }}
                  </span>
                </div>

                <div class="service-rating">
                  <el-icon v-if="(item as Service & { rating?: number }).rating"><Star /></el-icon>
                  <span class="rating-value">{{ (item as Service & { rating?: number }).rating?.toFixed(1) || '4.5' }}</span>
                  <span class="rating-count">({{ (item as Service).reviewCount || 0 }})</span>
                </div>

                <el-button
                  v-if="!isProduct(item)"
                  type="primary"
                  class="book-button"
                  @click="handleBook(item as Service)"
                >
                  立即预约
                </el-button>
                <el-button
                  v-else
                  type="primary"
                  class="book-button"
                  @click="router.push(`/user/product/${(item as Product).id}`)"
                >
                  查看详情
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
.service-list-page {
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
  gap: 16px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.category-tabs {
  margin-bottom: 20px;
}

.product-type-filter {
  width: 200px;
  margin-bottom: 20px;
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

.services-content {
  min-height: 400px;
}

.service-card {
  margin-bottom: 20px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.service-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.service-image {
  height: 140px;
  background-color: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
  position: relative;
}

.service-type-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
}

.requirements-tag {
  position: absolute;
  top: 8px;
  right: 80px;
  z-index: 1;
}

.product-image-wrapper {
  position: relative;
  height: 140px;
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 100%;
}

.product-type-tag {
  position: absolute;
  top: 8px;
  right: 8px;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
}

.service-info {
  padding: 0 4px;
}

.service-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.merchant-name {
  font-size: 13px;
  color: #409eff;
  margin: 0 0 12px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.merchant-name:hover {
  text-decoration: underline;
}

.service-extended-info {
  margin-bottom: 8px;
}

.capacity-info,
.distance-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #606266;
  padding: 4px 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 4px;
}

.capacity-info {
  color: #e6a23c;
}

.distance-info {
  color: #409eff;
}

.service-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.service-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.service-duration {
  font-size: 13px;
  color: #606266;
}

.product-stock-info {
  font-size: 13px;
  color: #606266;
}

.product-stock-info.low-stock {
  color: #e6a23c;
  font-weight: bold;
}

.service-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
  font-size: 13px;
}

.rating-value {
  color: #f56c6c;
  font-weight: bold;
}

.rating-count {
  color: #909399;
  font-size: 12px;
}

.book-button {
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
